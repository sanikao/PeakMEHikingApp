// PeakME AI assistant: answers hiking questions with the mountain, a live forecast
// (Open-Meteo) and the user's plan as context. The model key lives only in Supabase secrets:
//   GEMINI_API_KEY (free tier available)  or  ANTHROPIC_API_KEY
// Optional: GEMINI_MODEL (tried first, then the fallbacks below), ANTHROPIC_MODEL (default claude-haiku-5-5),
//           AI_DAILY_LIMIT (default 30 questions per user per day).
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

// Approximate summit coordinates (weather grid is a few km, so this is enough)
const COORDS: Record<string, [number, number]> = {
  aksai: [42.52, 74.5],
  uchitel: [42.49, 74.52],
  korea: [42.48, 74.51],
  alakul: [42.36, 78.52],
  lenin: [39.34, 72.88],
  khan: [42.21, 80.17],
  pobeda: [42.04, 80.13],
}

const WEATHER_CODES: Record<number, string> = {
  0: 'ясно', 1: 'преимущественно ясно', 2: 'переменная облачность', 3: 'пасмурно', 45: 'туман', 48: 'изморозь, туман',
  51: 'морось', 53: 'морось', 55: 'сильная морось', 61: 'небольшой дождь', 63: 'дождь', 65: 'сильный дождь',
  66: 'ледяной дождь', 67: 'сильный ледяной дождь', 71: 'небольшой снег', 73: 'снег', 75: 'сильный снег', 77: 'снежная крупа',
  80: 'ливни', 81: 'ливни', 82: 'сильные ливни', 85: 'снегопад', 86: 'сильный снегопад', 95: 'гроза', 96: 'гроза с градом', 99: 'сильная гроза с градом',
}

type Daily = {
  time: string[]
  weather_code: number[]
  temperature_2m_max: number[]
  temperature_2m_min: number[]
  precipitation_sum: number[]
  precipitation_probability_max: (number | null)[]
  wind_speed_10m_max: number[]
  wind_gusts_10m_max: number[]
  sunrise: string[]
  sunset: string[]
}

// Forecasts change slowly: keep them for 30 minutes while the function instance is warm
const forecastCache = new Map<string, { at: number; data: Daily }>()

async function forecast(lat: number, lon: number, elevation: number): Promise<Daily | null> {
  const key = `${lat},${lon},${elevation}`
  const hit = forecastCache.get(key)
  if (hit && Date.now() - hit.at < 30 * 60 * 1000) return hit.data
  const p = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    elevation: String(elevation),
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset',
    timezone: 'Asia/Bishkek',
    forecast_days: '10',
    wind_speed_unit: 'ms',
  })
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?${p}`, { signal: AbortSignal.timeout(6000) })
    if (!r.ok) return null
    const data = ((await r.json()) as { daily: Daily }).daily
    forecastCache.set(key, { at: Date.now(), data })
    return data
  } catch {
    return null
  }
}

function weatherText(label: string, d: Daily | null) {
  if (!d) return `${label}: прогноз недоступен.`
  const rows = d.time.map((t, i) => {
    const prob = d.precipitation_probability_max[i]
    return `${t}: ${WEATHER_CODES[d.weather_code[i]] ?? 'код ' + d.weather_code[i]}, ${Math.round(d.temperature_2m_min[i])}…${Math.round(d.temperature_2m_max[i])}°C, осадки ${d.precipitation_sum[i]} мм${prob != null ? ` (вероятность ${prob}%)` : ''}, ветер до ${Math.round(d.wind_speed_10m_max[i])} м/с, порывы до ${Math.round(d.wind_gusts_10m_max[i])} м/с, рассвет ${d.sunrise[i].slice(11)}, закат ${d.sunset[i].slice(11)}`
  })
  return `${label}:\n${rows.join('\n')}`
}

const LEVELS: Record<string, string> = { beginner: 'новичок', intermediate: 'любитель', advanced: 'опытный', expert: 'альпинист' }
const DIFF: Record<string, string> = { easy: 'лёгкий', medium: 'средний', hard: 'сложный', expert: 'экспертный' }
const RISK: Record<string, string> = { low: 'низкий', moderate: 'умеренный', high: 'высокий', danger: 'опасный' }

type ChatMsg = { role: 'user' | 'assistant'; content: string }

// When a model is overloaded (503), rate-limited (429) or missing (404), try the next one
const GEMINI_FALLBACKS = ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-2.5-flash', 'gemini-2.5-flash-lite']

async function askGemini(key: string, system: string, messages: ChatMsg[]) {
  const models = [...new Set([Deno.env.get('GEMINI_MODEL'), ...GEMINI_FALLBACKS].filter(Boolean) as string[])]
  let last = ''
  for (const model of models) {
    try {
      return await askGeminiModel(model, key, system, messages)
    } catch (e) {
      last = e instanceof Error ? e.message : String(e)
      console.error('[ai-assistant]', last)
      if (!/gemini (503|429|404|500)|timeout|aborted/i.test(last)) break
    }
  }
  throw new Error(last || 'gemini failed')
}

async function askGeminiModel(model: string, key: string, system: string, messages: ChatMsg[]) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    signal: AbortSignal.timeout(25000),
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 1200, temperature: 0.4 },
    }),
  })
  if (!r.ok) throw new Error(`gemini ${r.status} (${model}): ${(await r.text()).slice(0, 200)}`)
  const data = await r.json()
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('').trim()
  if (!text) throw new Error('gemini empty answer')
  return text
}

async function askClaude(key: string, system: string, messages: ChatMsg[]) {
  const model = Deno.env.get('ANTHROPIC_MODEL') || 'claude-haiku-5-5'
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    signal: AbortSignal.timeout(25000),
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model, max_tokens: 1200, temperature: 0.4, system, messages }),
  })
  if (!r.ok) throw new Error(`anthropic ${r.status}: ${(await r.text()).slice(0, 300)}`)
  const data = await r.json()
  const text = (data.content ?? []).filter((c: { type: string }) => c.type === 'text').map((c: { text: string }) => c.text).join('').trim()
  if (!text) throw new Error('anthropic empty answer')
  return text
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  const geminiKey = Deno.env.get('GEMINI_API_KEY')
  const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY')
  if (!geminiKey && !anthropicKey) return json({ error: 'not_configured' }, 503)

  const url = Deno.env.get('SUPABASE_URL')!
  const authHeader = req.headers.get('Authorization') ?? ''
  // Client with the user's token: reads go through RLS as that user
  const userDb = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } })
  const { data: auth } = await userDb.auth.getUser()
  const user = auth?.user
  if (!user) return json({ error: 'not_authenticated' }, 401)

  let body: { messages?: ChatMsg[]; mountainId?: string; date?: string }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const messages = (body.messages ?? [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
  // the conversation must start and end with the user
  while (messages.length && messages[0].role !== 'user') messages.shift()
  if (!messages.length || messages[messages.length - 1].role !== 'user') return json({ error: 'bad_request' }, 400)

  // Daily limit per user (service role: the usage table is closed to clients)
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const limit = Number(Deno.env.get('AI_DAILY_LIMIT') || 30)
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  // Context: mountain, routes, user's level and plan, live forecast (queries run together)
  const mountainId = typeof body.mountainId === 'string' ? body.mountainId : 'uchitel'
  const [{ count }, { data: m }, { data: routes }, { data: profile }, { data: plans }] = await Promise.all([
    admin.from('ai_usage').select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', since),
    userDb.from('mountains').select('*').eq('id', mountainId).maybeSingle(),
    userDb.from('mountain_routes').select('name, distance_km, duration_label, elevation_gain_m, difficulty').eq('mountain_id', mountainId).order('sort_order'),
    userDb.from('profiles').select('full_name, experience_level').eq('id', user.id).maybeSingle(),
    userDb.from('hiking_plans').select('mountain_id, start_date, expected_return_at').eq('user_id', user.id).in('status', ['planned', 'active']).order('start_date').limit(3),
  ])
  if ((count ?? 0) >= limit) return json({ error: 'limit_reached', limit }, 429)

  let context = 'Данных о горе нет.'
  if (m) {
    const coords = COORDS[m.id]
    const baseElev = Number(String(m.base_camp ?? '').match(/(\d{3,4})\s*м/)?.[1]) || Math.max(1500, m.height_m - 2000)
    const [base, summit] = coords ? await Promise.all([forecast(coords[0], coords[1], baseElev), forecast(coords[0], coords[1], m.height_m)]) : [null, null]
    context = [
      `Гора: ${m.name}, ${m.height_m} м, ${m.region} обл., ${m.area}. Сложность: ${DIFF[m.difficulty] ?? m.difficulty}. Уровень риска по каталогу: ${RISK[m.risk_level] ?? m.risk_level}.`,
      `Длительность: ${m.duration_label}. Набор высоты: ${m.elevation_gain_m} м. Базовый лагерь: ${m.base_camp}. Связь: ${m.signal_info}. Пропуск в погранзону: ${m.permit_required ? 'нужен' : 'не нужен'}.`,
      m.safety_warning ? `Предупреждение: ${m.safety_warning}` : '',
      m.description ? `Описание: ${m.description}` : '',
      routes?.length
        ? `Маршруты: ${routes.map((r) => `${r.name} — ${r.distance_km} км, ${r.duration_label}, набор ${r.elevation_gain_m} м, ${DIFF[r.difficulty] ?? r.difficulty}`).join('; ')}.`
        : '',
      coords ? weatherText(`Прогноз Open-Meteo у базового лагеря (~${baseElev} м)`, base) : 'Прогноз для этой горы недоступен.',
      coords ? weatherText(`Прогноз Open-Meteo на высоте вершины (~${m.height_m} м)`, summit) : '',
    ]
      .filter(Boolean)
      .join('\n')
  }
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Bishkek' })
  const userInfo = [
    profile?.full_name ? `Имя пользователя: ${profile.full_name}.` : '',
    `Уровень опыта: ${LEVELS[profile?.experience_level ?? 'beginner'] ?? 'новичок'}.`,
    plans?.length ? `Запланированные походы: ${plans.map((p) => `${p.mountain_id} ${p.start_date}`).join(', ')}.` : 'Запланированных походов нет.',
    typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? `Пользователь смотрит дату: ${body.date}.` : '',
  ]
    .filter(Boolean)
    .join(' ')

  const system = `Ты — ИИ-помощник приложения PeakME для походов и восхождений в горах Кыргызстана. Сегодня ${today} (Бишкек).
Отвечай по-русски, коротко и по делу (обычно до 8–10 предложений), простым языком, можно короткие списки. Не используй markdown-заголовки.
Опирайся на данные ниже. Прогноз — модельный от Open-Meteo: говори, что это прогноз и он может меняться; если нужной даты нет в прогнозе — скажи об этом, не придумывай погоду.
Безопасность важнее всего: честно называй риски (погода, высота и горная болезнь, лавины, трещины, связь, световой день), учитывай уровень пользователя и при сомнениях советуй идти с гидом или отложить выход. Не выдумывай факты, цены, телефоны и названия, которых нет в данных; если не знаешь — так и скажи.
При угрозе жизни советуй сразу звонить 112 и использовать кнопку SOS в приложении. Ты не заменяешь гида и спасателей.
Если вопрос не про горы, походы, снаряжение, погоду или безопасность — вежливо верни разговор к походу.

ДАННЫЕ О ГОРЕ:
${context}

О ПОЛЬЗОВАТЕЛЕ:
${userInfo}`

  try {
    const answer = geminiKey ? await askGemini(geminiKey, system, messages) : await askClaude(anthropicKey!, system, messages)
    // count the question without making the user wait for it
    const usage = admin.from('ai_usage').insert({ user_id: user.id }).then(() => {})
    ;(globalThis as { EdgeRuntime?: { waitUntil: (p: Promise<unknown>) => void } }).EdgeRuntime?.waitUntil(usage)
    return json({ answer, left: Math.max(0, limit - (count ?? 0) - 1) })
  } catch (e) {
    console.error('[ai-assistant]', e instanceof Error ? e.message : e)
    return json({ error: 'model_error' }, 502)
  }
})
