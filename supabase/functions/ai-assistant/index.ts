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

// Word stems that point at a mountain in a question (any case ending, Russian or Latin spelling)
const MENTIONS: Record<string, string[]> = {
  aksai: ['ак-сай', 'ак сай', 'аксай', 'ak-sai', 'ak sai', 'aksai', 'ak-say'],
  uchitel: ['учител', 'uchitel'],
  korea: ['корея', 'корею', 'кореи', 'корее', 'корей', 'korea'],
  alakul: ['ала-кул', 'ала кул', 'алакул', 'ala-kul', 'ala kul', 'alakul'],
  lenin: ['ленин', 'lenin'],
  khan: ['хан-тенгри', 'хан тенгри', 'хантенгри', 'khan'],
  pobeda: ['побед', 'pobed', 'pobeda', 'jengish', 'жеңиш'],
}
// A stem counts only at the start of a word, so "коре" in "скорее" is not a mountain
const mentioned = (text: string) => {
  const s = ' ' + text.toLowerCase().replace(/ё/g, 'е')
  return Object.keys(MENTIONS).filter((id) => MENTIONS[id].some((w) => new RegExp(`[^a-zа-яңөү]${w.replace(/[-\s]/g, '[-\\s]?')}`).test(s)))
}

const LANG_NAMES: Record<string, string> = { ru: 'русском', en: 'английском', ky: 'кыргызском' }
// The instruction is repeated in the answer language itself: small models follow that more reliably
const LANG_RULE: Record<string, string> = {
  ru: 'Отвечай только на русском языке.',
  en: 'Reply only in English, even though the data above is in Russian. Translate names and facts you use.',
  ky: 'Жоопту кыргыз тилинде гана жаз. Маалыматтар орусча болсо да, кыргызча которуп жаз.',
}
/** Language of a question by its letters: Kyrgyz-only letters, other Cyrillic, or Latin only. */
function detectLang(text: string): 'ru' | 'en' | 'ky' | null {
  const s = text.toLowerCase()
  if (/[ңөү]/.test(s)) return 'ky'
  const cyr = (s.match(/[а-яё]/g) ?? []).length
  const lat = (s.match(/[a-z]/g) ?? []).length
  if (cyr > lat) return 'ru'
  if (lat > 0 && lat >= cyr) return 'en'
  return null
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
// Fast lite model first (Google's suggested replacement for the retired 2.5 models), then the others.
// A retired name answers 404 in a few ms and is skipped.
const GEMINI_FALLBACKS = ['gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-3.5-flash']

// The whole answer must fit in this time; each model gets what is left, up to PER_MODEL_MS
const TOTAL_MS = 50000
const PER_MODEL_MS = 20000
// Keeps hidden reasoning short so the answer comes in time: Gemini 2.x takes a token budget,
// newer models a thinking level
const thinkingFor = (model: string) => (/gemini-2\./.test(model) ? { thinkingBudget: 1024 } : { thinkingLevel: 'low' })

async function askGemini(key: string, system: string, messages: ChatMsg[]) {
  const models = [...new Set([Deno.env.get('GEMINI_MODEL'), ...GEMINI_FALLBACKS].filter(Boolean) as string[])]
  const deadline = Date.now() + TOTAL_MS
  let last = ''
  for (const model of models) {
    const left = deadline - Date.now()
    if (left < 3000) break
    const started = Date.now()
    try {
      const text = await askGeminiModel(model, key, system, messages, Math.min(PER_MODEL_MS, left))
      console.log('[ai-assistant] answered by', model, 'in', Date.now() - started, 'ms')
      return text
    } catch (e) {
      last = e instanceof Error ? e.message : String(e)
      console.error('[ai-assistant]', model, 'after', Date.now() - started, 'ms:', last)
      // overloaded, rate-limited, missing, slow, cut off or empty: try the next model
      if (!/gemini (503|429|404|500|502|504)|gemini empty|timed? ?out|abort|network|connection/i.test(last)) break
    }
  }
  throw new Error(last || 'gemini failed')
}

async function askGeminiModel(model: string, key: string, system: string, messages: ChatMsg[], timeoutMs: number, thinking = true): Promise<string> {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    signal: AbortSignal.timeout(timeoutMs),
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      // thinking counts against maxOutputTokens: the budget leaves room for the short visible answer
      generationConfig: {
        maxOutputTokens: 3000,
        temperature: 0.4,
        ...(thinking ? { thinkingConfig: thinkingFor(model) } : {}),
      },
    }),
  })
  if (!r.ok) {
    const detail = (await r.text()).slice(0, 200)
    // a model that does not accept the thinking setting: ask it again without one
    if (r.status === 400 && thinking && /thinking|level|budget/i.test(detail)) return askGeminiModel(model, key, system, messages, timeoutMs, false)
    throw new Error(`gemini ${r.status} (${model}): ${detail}`)
  }
  const data = await r.json()
  const cand = data.candidates?.[0]
  const text = (cand?.content?.parts ?? [])
    .filter((p: { thought?: boolean }) => !p.thought)
    .map((p: { text?: string }) => p.text ?? '')
    .join('')
    .trim()
  if (!text) throw new Error(`gemini empty answer (${model}, ${cand?.finishReason ?? data.promptFeedback?.blockReason ?? 'no candidates'})`)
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

  let body: { messages?: ChatMsg[]; mountainId?: string; date?: string; lang?: string }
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
  // Mountains to describe in detail: the screen's mountain plus any named in the latest questions
  const openedId = typeof body.mountainId === 'string' && body.mountainId in MENTIONS ? body.mountainId : null
  const recentQuestions = messages.filter((x) => x.role === 'user').slice(-2).map((x) => x.content).join(' ')
  const focusIds = [...new Set([...mentioned(recentQuestions), ...(openedId ? [openedId] : [])])].slice(0, 3)

  // Context: catalog, focus mountains with routes, user's level and plans, live forecast (queries run together)
  const [{ count }, { data: catalog }, { data: routes }, { data: profile }, { data: plans }] = await Promise.all([
    admin.from('ai_usage').select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', since),
    userDb.from('mountains').select('*').order('height_m'),
    focusIds.length
      ? userDb.from('mountain_routes').select('mountain_id, name, distance_km, duration_label, elevation_gain_m, difficulty').in('mountain_id', focusIds).order('sort_order')
      : Promise.resolve({ data: [] as { mountain_id: string; name: string; distance_km: number; duration_label: string; elevation_gain_m: number; difficulty: string }[] }),
    userDb.from('profiles').select('full_name, experience_level').eq('id', user.id).maybeSingle(),
    userDb.from('hiking_plans').select('mountain_id, start_date, expected_return_at').eq('user_id', user.id).in('status', ['planned', 'active']).order('start_date').limit(3),
  ])
  if ((count ?? 0) >= limit) return json({ error: 'limit_reached', limit }, 429)

  const mountains = catalog ?? []
  const nameOf = (id: string) => mountains.find((x) => x.id === id)?.name ?? id
  const catalogText = mountains.length
    ? mountains
        .map((x) => `• ${x.name} (${x.height_m} м, ${x.region} обл., ${x.area}): сложность ${DIFF[x.difficulty] ?? x.difficulty}, риск ${RISK[x.risk_level] ?? x.risk_level}, ${x.duration_label}${x.permit_required ? ', нужен пропуск в погранзону' : ''}`)
        .join('\n')
    : 'Каталог недоступен.'

  const details = await Promise.all(
    focusIds.map(async (id) => {
      const m = mountains.find((x) => x.id === id)
      if (!m) return ''
      const coords = COORDS[m.id]
      const baseElev = Number(String(m.base_camp ?? '').match(/(\d{3,4})\s*м/)?.[1]) || Math.max(1500, m.height_m - 2000)
      const [base, summit] = coords ? await Promise.all([forecast(coords[0], coords[1], baseElev), forecast(coords[0], coords[1], m.height_m)]) : [null, null]
      const own = (routes ?? []).filter((r) => r.mountain_id === id)
      return [
        `== ${m.name}${id === openedId ? ' (пользователь открыл эту гору в приложении)' : ''} ==`,
        `${m.height_m} м, ${m.region} обл., ${m.area}. Сложность: ${DIFF[m.difficulty] ?? m.difficulty}. Уровень риска по каталогу: ${RISK[m.risk_level] ?? m.risk_level}.`,
        `Длительность: ${m.duration_label}. Набор высоты: ${m.elevation_gain_m} м. Базовый лагерь: ${m.base_camp}. Связь: ${m.signal_info}. Пропуск в погранзону: ${m.permit_required ? 'нужен' : 'не нужен'}.`,
        m.safety_warning ? `Предупреждение: ${m.safety_warning}` : '',
        m.description ? `Описание: ${m.description}` : '',
        own.length
          ? `Маршруты: ${own.map((r) => `${r.name} — ${r.distance_km} км, ${r.duration_label}, набор ${r.elevation_gain_m} м, ${DIFF[r.difficulty] ?? r.difficulty}`).join('; ')}.`
          : '',
        coords ? weatherText(`Прогноз Open-Meteo у базового лагеря (~${baseElev} м)`, base) : 'Прогноз для этой горы недоступен.',
        coords ? weatherText(`Прогноз Open-Meteo на высоте вершины (~${m.height_m} м)`, summit) : '',
      ]
        .filter(Boolean)
        .join('\n')
    }),
  )
  const context = details.filter(Boolean).join('\n\n') ||
    'Конкретная гора не выбрана. Если для ответа нужен прогноз, попроси назвать гору из каталога: тогда в следующем ответе будут её данные и прогноз.'
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Bishkek' })
  const userInfo = [
    profile?.full_name ? `Имя пользователя: ${profile.full_name}.` : '',
    `Уровень опыта: ${LEVELS[profile?.experience_level ?? 'beginner'] ?? 'новичок'}.`,
    plans?.length ? `Запланированные походы: ${plans.map((p) => `${nameOf(p.mountain_id)} ${p.start_date}`).join(', ')}.` : 'Запланированных походов нет.',
    typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? `Пользователь смотрит дату: ${body.date}.` : '',
  ]
    .filter(Boolean)
    .join(' ')

  // the latest question decides; the app language is used when the letters do not tell
  const appLang = body.lang === 'en' || body.lang === 'ky' ? body.lang : 'ru'
  const detected = detectLang(messages[messages.length - 1].content)
  // Kyrgyz written without ң/ө/ү looks like Russian: trust the app language then
  const answerLang = detected === 'ru' && appLang === 'ky' ? 'ky' : detected ?? appLang
  const lang = LANG_NAMES[answerLang]
  const system = `Ты — ИИ-помощник приложения PeakME для походов и восхождений в горах Кыргызстана. Сегодня ${today} (Бишкек).
Язык ответа: ${lang}. Отвечай на языке последнего вопроса пользователя, даже если данные ниже и прошлые ответы на другом языке.
Стиль: коротко и по делу (обычно до 8–10 предложений), простым языком, можно короткие списки. Не используй markdown-заголовки. Если вопрос неясен — задай один уточняющий вопрос.

О чём помогаешь: выбор горы и маршрута под уровень и время, сравнение гор, погода и лучшее время для выхода, снаряжение и одежда, еда и вода, физическая подготовка и акклиматизация, горная болезнь и первая помощь, как добраться (транспорт из Бишкека, Оша, Каракола), ночёвки и лагеря, пропуска в погранзону, связь, походы с детьми и новичками, групповые походы, природа, культура и правила поведения в горах Кыргызстана, как пользоваться приложением PeakME (планирование похода, группы и чат, SOS, отметка о возвращении).
На общие вопросы, не связанные с горами, отвечай коротко и по существу, если это безопасно, и предлагай помощь с походом. Не отказывайся отвечать только потому, что вопрос не про конкретную гору.

Факты: для гор из каталога опирайся на данные ниже. Об остальных местах Кыргызстана можешь говорить из общих знаний, но отмечай, что информацию стоит проверить на месте. Не выдумывай цены, телефоны, расписания и названия; если не знаешь — так и скажи.
Погода: прогноз модельный от Open-Meteo, есть только для гор с подробными данными ниже. Говори, что это прогноз и он может меняться; если нужной даты или горы нет в прогнозе — скажи об этом, не придумывай погоду.
Безопасность важнее всего: честно называй риски (погода, высота и горная болезнь, лавины, трещины, связь, световой день), учитывай уровень пользователя и при сомнениях советуй идти с гидом или отложить выход.
При угрозе жизни советуй сразу звонить 112 и использовать кнопку SOS в приложении. Ты не заменяешь гида, врача и спасателей.

КАТАЛОГ ГОР В ПРИЛОЖЕНИИ:
${catalogText}

ПОДРОБНО:
${context}

О ПОЛЬЗОВАТЕЛЕ:
${userInfo}

${LANG_RULE[answerLang]}`

  try {
    let answer: string
    if (geminiKey) {
      try {
        answer = await askGemini(geminiKey, system, messages)
      } catch (e) {
        // every Gemini model failed: Claude answers instead when its key is set too
        if (!anthropicKey) throw e
        console.error('[ai-assistant] gemini failed, trying claude')
        answer = await askClaude(anthropicKey, system, messages)
      }
    } else answer = await askClaude(anthropicKey!, system, messages)
    // count the question without making the user wait for it
    const usage = admin.from('ai_usage').insert({ user_id: user.id }).then(() => {})
    ;(globalThis as { EdgeRuntime?: { waitUntil: (p: Promise<unknown>) => void } }).EdgeRuntime?.waitUntil(usage)
    return json({ answer, left: Math.max(0, limit - (count ?? 0) - 1) })
  } catch (e) {
    console.error('[ai-assistant]', e instanceof Error ? e.message : e)
    return json({ error: 'model_error' }, 502)
  }
})
