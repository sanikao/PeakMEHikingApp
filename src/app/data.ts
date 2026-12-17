import lenin from '@/assets/lenin.jpg'
import pobeda from '@/assets/pobeda.jpg'
import khan from '@/assets/khan.jpg'
import korea from '@/assets/korea.jpg'
import alaarcha from '@/assets/alaarcha.jpg'
import aksai from '@/assets/aksai.jpg'
import alakul from '@/assets/alakul.jpg'
import hikers from '@/assets/hikers.jpg'
import ob1 from '@/assets/ob1.jpg'
import ob2 from '@/assets/ob2.jpg'
import ob3 from '@/assets/ob3.jpg'
import sunrise from '@/assets/sunrise.jpg'
import ridge from '@/assets/ridge.jpg'

export const photos = { lenin, pobeda, khan, korea, alaarcha, aksai, alakul, hikers, ob1, ob2, ob3, sunrise, ridge }

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert'
export type Risk = 'low' | 'moderate' | 'high' | 'danger'
export type Region = 'Чуйская' | 'Иссык-Кульская' | 'Нарынская' | 'Ошская' | 'Таласская'

export const REGIONS: Region[] = ['Чуйская', 'Иссык-Кульская', 'Нарынская', 'Ошская', 'Таласская']

export type RouteInfo = {
  name: string
  distanceKm: number
  time: string
  gain: number
  difficulty: Difficulty
  profile: number[]
}

export type DayWeather = {
  day: string
  date: string
  icon: 'sun' | 'cloud-sun' | 'cloud' | 'rain' | 'snow' | 'storm'
  baseT: number
  summitT: number
  wind: number
  precip: number
  freezing: number
  risk: Risk
  window: string
}

export type Mountain = {
  id: string
  name: string
  region: Region
  area: string
  height: number
  difficulty: Difficulty
  duration: string
  durationDays: number
  gain: number
  rating: number
  reviews: number
  photo: string
  risk: Risk
  warning?: string
  about: string
  permit: boolean
  camp: string
  signal: string
  coords: [number, number] // x, y on stylized map (0–100)
  routes: RouteInfo[]
}

export const mountains: Mountain[] = [
  {
    id: 'uchitel',
    name: 'Пик Учитель',
    region: 'Чуйская',
    area: 'Ала-Арча',
    height: 4527,
    difficulty: 'hard',
    duration: '2 дня',
    durationDays: 2,
    gain: 2380,
    rating: 4.7,
    reviews: 214,
    photo: alaarcha,
    risk: 'moderate',
    warning: 'Возможен камнепад на кулуаре после 11:00 — выходите с хижины Рацека до 4:00.',
    about:
      'Классическая «первая четырёхтысячница» Ала-Арчи. Маршрут проходит через хижину Рацека и ледник Ак-Сай, финальный гребень — простые скалы. Прекрасный вид на пик Корона и Свободную Корею.',
    permit: false,
    camp: 'Альплагерь Ала-Арча, 2150 м — 40 мин от Бишкека',
    signal: 'Устойчивая до хижины Рацека (3370 м)',
    coords: [40, 46],
    routes: [
      { name: 'Через хижину Рацека', distanceKm: 14.2, time: '2 дня', gain: 2380, difficulty: 'hard', profile: [2150, 2500, 2900, 3370, 3400, 3700, 4100, 4527] },
      { name: 'Северный гребень, 2Б', distanceKm: 12.6, time: '2 дня', gain: 2380, difficulty: 'expert', profile: [2150, 2700, 3370, 3600, 3900, 4300, 4527] },
    ],
  },
  {
    id: 'korea',
    name: 'Пик Свободная Корея',
    region: 'Чуйская',
    area: 'Ала-Арча',
    height: 4740,
    difficulty: 'hard',
    duration: '2–3 дня',
    durationDays: 3,
    gain: 2590,
    rating: 4.8,
    reviews: 176,
    photo: korea,
    risk: 'moderate',
    warning: 'Лавиноопасность на подходе под северную стену после снегопада.',
    about:
      'Символ Ала-Арчи — гранитная северная стена над ледником Ак-Сай. Маршруты от 3А до 6А, классика — по Северо-западному ребру. Подход к стоянке через хижину Рацека.',
    permit: false,
    camp: 'Альплагерь Ала-Арча, 2150 м',
    signal: 'Есть до хижины Рацека, выше — нестабильная',
    coords: [44, 50],
    routes: [
      { name: 'Северо-западное ребро, 3Б', distanceKm: 15.4, time: '3 дня', gain: 2590, difficulty: 'hard', profile: [2150, 2600, 3000, 3370, 3550, 3900, 4300, 4740] },
      { name: 'Северная стена, 5Б', distanceKm: 13.8, time: '3 дня', gain: 2590, difficulty: 'expert', profile: [2150, 2700, 3370, 3500, 4000, 4500, 4740] },
    ],
  },
  {
    id: 'aksai',
    name: 'Водопад Ак-Сай',
    region: 'Чуйская',
    area: 'Ала-Арча',
    height: 3000,
    difficulty: 'easy',
    duration: '5–6 ч',
    durationDays: 1,
    gain: 850,
    rating: 4.8,
    reviews: 932,
    photo: aksai,
    risk: 'low',
    about:
      'Самая популярная однодневная тропа Ала-Арчи. Широкая тропа вдоль реки, затем серпантин к 30-метровому водопаду. Подходит для первого похода и семей с детьми от 10 лет.',
    permit: false,
    camp: 'Альплагерь Ала-Арча, 2150 м',
    signal: 'Устойчивая на всём маршруте',
    coords: [38, 52],
    routes: [
      { name: 'Классическая тропа', distanceKm: 8.4, time: '5–6 ч', gain: 850, difficulty: 'easy', profile: [2150, 2300, 2500, 2650, 2800, 3000] },
      { name: 'Через смотровую площадку', distanceKm: 10.1, time: '6–7 ч', gain: 980, difficulty: 'medium', profile: [2150, 2450, 2700, 2900, 2850, 3000] },
    ],
  },
  {
    id: 'alakul',
    name: 'Озеро Ала-Куль',
    region: 'Иссык-Кульская',
    area: 'Каракол',
    height: 3532,
    difficulty: 'medium',
    duration: '3 дня',
    durationDays: 3,
    gain: 1800,
    rating: 4.9,
    reviews: 1240,
    photo: alakul,
    risk: 'low',
    about:
      'Бирюзовое ледниковое озеро над Караколом. Кольцевой маршрут через перевал Ала-Куль (3860 м) и горячие источники Алтын-Арашан. Один из самых красивых треков Тянь-Шаня.',
    permit: false,
    camp: 'Юрточный лагерь Сирота, 2900 м',
    signal: 'Есть в Караколе и Алтын-Арашане, на перевале нет',
    coords: [78, 52],
    routes: [
      { name: 'Каракол — Ала-Куль — Алтын-Арашан', distanceKm: 38, time: '3 дня', gain: 1800, difficulty: 'medium', profile: [2100, 2600, 2900, 3532, 3860, 3200, 2600] },
      { name: 'Радиально из ущелья Каракол', distanceKm: 26, time: '2 дня', gain: 1500, difficulty: 'medium', profile: [2100, 2500, 2900, 3300, 3532] },
    ],
  },
  {
    id: 'lenin',
    name: 'Пик Ленина',
    region: 'Ошская',
    area: 'Памир, Заалайский хребет',
    height: 7134,
    difficulty: 'expert',
    duration: '18–21 день',
    durationDays: 20,
    gain: 3534,
    rating: 4.9,
    reviews: 318,
    photo: lenin,
    risk: 'high',
    warning: 'Высотная болезнь: обязательна акклиматизация с ночёвками в лагерях 2 и 3.',
    about:
      'Самая доступная семитысячница мира и цель для первого высотного опыта. Восхождение с базового лагеря Ачик-Таш через ледник Ленина и «Сковородку».',
    permit: true,
    camp: 'Базовый лагерь Ачик-Таш, 3600 м',
    signal: 'Только спутниковая связь выше 4400 м',
    coords: [26, 86],
    routes: [
      { name: 'Классика через Раздельную', distanceKm: 42, time: '18 дней', gain: 3534, difficulty: 'expert', profile: [3600, 4400, 5300, 6100, 6400, 7134] },
    ],
  },
  {
    id: 'khan',
    name: 'Хан-Тенгри',
    region: 'Иссык-Кульская',
    area: 'Центральный Тянь-Шань',
    height: 7010,
    difficulty: 'expert',
    duration: '20–24 дня',
    durationDays: 22,
    gain: 3010,
    rating: 4.9,
    reviews: 142,
    photo: khan,
    risk: 'danger',
    warning: 'Высокая лавиноопасность на седловине. Только для опытных высотников с гидом.',
    about:
      'Мраморная пирамида «Повелителя неба» — одна из самых красивых вершин планеты. Классический маршрут с ледника Южный Иныльчек через седловину Хан-Тенгри.',
    permit: true,
    camp: 'Базовый лагерь Южный Иныльчек, 4000 м',
    signal: 'Нет. Спутниковый телефон в лагере',
    coords: [90, 44],
    routes: [
      { name: 'С Южного Иныльчека', distanceKm: 36, time: '20 дней', gain: 3010, difficulty: 'expert', profile: [4000, 4200, 5300, 5800, 6400, 7010] },
    ],
  },
  {
    id: 'pobeda',
    name: 'Пик Победы',
    region: 'Иссык-Кульская',
    area: 'Центральный Тянь-Шань',
    height: 7439,
    difficulty: 'expert',
    duration: '25–30 дней',
    durationDays: 28,
    gain: 3439,
    rating: 4.8,
    reviews: 64,
    photo: pobeda,
    risk: 'danger',
    warning: 'Высшая точка Тянь-Шаня. Сильный ветер и низкие температуры даже летом.',
    about:
      'Самая северная семитысячница и самая сложная из «Снежного барса». Длинный гребень на высоте выше 7000 м, сложная ориентировка в непогоду.',
    permit: true,
    camp: 'Базовый лагерь Южный Иныльчек, 4000 м',
    signal: 'Нет. Спутниковый телефон в лагере',
    coords: [88, 50],
    routes: [
      { name: 'Классика через пик Важа Пшавела', distanceKm: 40, time: '25 дней', gain: 3439, difficulty: 'expert', profile: [4000, 4600, 5800, 6900, 7000, 7439] },
    ],
  },
]

export const getMountain = (id: string): Mountain => mountains.find((m) => m.id === id) ?? mountains[0]

export const weekWeather: DayWeather[] = [
  { day: 'Сб', date: '21', icon: 'sun', baseT: 18, summitT: -4, wind: 5, precip: 10, freezing: 4200, risk: 'low', window: '04:00–12:00' },
  { day: 'Вс', date: '22', icon: 'cloud-sun', baseT: 16, summitT: -6, wind: 8, precip: 20, freezing: 4000, risk: 'moderate', window: '04:00–10:30' },
  { day: 'Пн', date: '23', icon: 'storm', baseT: 12, summitT: -9, wind: 14, precip: 70, freezing: 3600, risk: 'high', window: 'Не рекомендуется' },
  { day: 'Вт', date: '24', icon: 'snow', baseT: 9, summitT: -12, wind: 18, precip: 80, freezing: 3300, risk: 'danger', window: 'Не рекомендуется' },
  { day: 'Ср', date: '25', icon: 'cloud', baseT: 13, summitT: -7, wind: 9, precip: 30, freezing: 3800, risk: 'moderate', window: '05:00–10:00' },
  { day: 'Чт', date: '26', icon: 'sun', baseT: 17, summitT: -5, wind: 6, precip: 5, freezing: 4100, risk: 'low', window: '04:00–12:00' },
  { day: 'Пт', date: '27', icon: 'cloud-sun', baseT: 18, summitT: -4, wind: 7, precip: 15, freezing: 4200, risk: 'low', window: '04:00–11:30' },
]

export type Group = {
  id: string
  title: string
  mountainId: string
  date: string
  /** ISO date of departure, used for sorting and filters. */
  dateISO: string
  organizer: string
  guide: boolean
  seatsLeft: number
  seatsTotal: number
  price: number
  members: string[]
  photo: string
  meet: string
  /** True for groups the user created in the app. */
  mine?: boolean
  /** Organizer's description of the hike. */
  description?: string
  /** Meeting place and time separately (groups loaded from Supabase). */
  meetPlace?: string
  meetTime?: string
  /** True when the signed-in user is a member (groups loaded from Supabase). */
  joined?: boolean
  /** Participants with names (groups loaded from Supabase); organizer first. */
  people?: GroupPerson[]
}

export type GroupPerson = { key: string; name: string; initials: string; self?: boolean; organizer?: boolean }

export const groups: Group[] = [
  { id: 'g1', title: 'Ала-Куль за выходные + 1 день', mountainId: 'alakul', date: '27–29 июня', dateISO: '2025-06-27', organizer: 'Нурлан Токтогулов', guide: true, seatsLeft: 2, seatsTotal: 10, price: 6500, members: ['НТ', 'АС', 'ЭК', 'ДМ'], photo: hikers, meet: 'Бишкек, Филармония, 06:00' },
  { id: 'g2', title: 'Водопад Ак-Сай с рассветом', mountainId: 'aksai', date: 'Вс, 22 июня', dateISO: '2025-06-22', organizer: 'Айпери Садыкова', guide: false, seatsLeft: 4, seatsTotal: 8, price: 0, members: ['АС', 'БЖ', 'КО'], photo: sunrise, meet: 'Бишкек, ЦУМ, 04:30' },
  { id: 'g3', title: 'Пик Учитель — первая 4000', mountainId: 'uchitel', date: '5–6 июля', dateISO: '2025-07-05', organizer: 'Эрмек Касымов', guide: true, seatsLeft: 1, seatsTotal: 6, price: 9000, members: ['ЭК', 'ТА', 'МР', 'ЧБ', 'НТ'], photo: ridge, meet: 'Бишкек, Филармония, 06:00' },
  { id: 'g4', title: 'Свободная Корея с гидом', mountainId: 'korea', date: 'Сб, 21 июня', dateISO: '2025-06-21', organizer: 'Тимур Алиев', guide: true, seatsLeft: 3, seatsTotal: 8, price: 12000, members: ['ТА', 'КО', 'МР', 'БЖ', 'ДМ'], photo: korea, meet: 'Бишкек, Филармония, 06:00' },
  { id: 'g5', title: 'Пик Ленина: экспедиция', mountainId: 'lenin', date: '12–30 июля', dateISO: '2025-07-12', organizer: 'Чолпон Бекова', guide: true, seatsLeft: 0, seatsTotal: 6, price: 145000, members: ['ЧБ', 'НТ', 'ЭК', 'АС', 'ТА', 'МР'], photo: ob1, meet: 'Ош, аэропорт, 09:00' },
]

/** Participant initials → display names. */
export const PEOPLE: Record<string, string> = {
  НТ: 'Нурлан Токтогулов',
  АС: 'Айпери Садыкова',
  ЭК: 'Эрмек Касымов',
  ДМ: 'Дана Мамбетова',
  БЖ: 'Бакыт Жумабаев',
  КО: 'Канат Осмонов',
  ТА: 'Тимур Алиев',
  МР: 'Мээрим Раимова',
  ЧБ: 'Чолпон Бекова',
}
/** Marks the signed-in user in member lists; render their name and initials from useAuth(). */
export const ME = '@me'

/* ---------- Calendar: "today" is the real date on this device ---------- */

/** Today's date on this device (local midnight). */
export const TODAY = (() => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
})()
const WD = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']

export const parseISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const toISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const weekday = (d: Date) => WD[d.getDay()]
/** "Сб, 21 июня" */
export const fmtDate = (iso: string) => {
  const d = parseISO(iso)
  return `${WD[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
}
export const daysUntil = (iso: string) => Math.round((parseISO(iso).getTime() - TODAY.getTime()) / 86400000)
export const plural = (n: number, one: string, few: string, many: string) =>
  n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many
/** "сегодня", "завтра", "через 3 дня" */
/** "Сб, 21 июня" for one day, "27–29 июня" or "30 июня – 2 июля" for a range. */
export const fmtRange = (startISO: string, endISO?: string | null) => {
  if (!endISO || endISO === startISO) return fmtDate(startISO)
  const a = parseISO(startISO)
  const b = parseISO(endISO)
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
    ? `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}`
    : `${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${MONTHS[b.getMonth()]}`
}

export const countdown = (iso: string) => {
  const n = daysUntil(iso)
  return n <= 0 ? 'сегодня' : n === 1 ? 'завтра' : `через ${n} ${plural(n, 'день', 'дня', 'дней')}`
}
/** Weather forecast (if any) for a date; the 7-day forecast starts on 21 June. */
export const weatherFor = (iso: string) => weekWeather[daysUntil(iso) - 3]

export type PlanStep = { time: string; title: string; note?: string }
export type PlanDay = { day: string; steps: PlanStep[] }

/** Day-by-day plan derived from the mountain and meeting point. */
export function buildPlan(g: Pick<Group, 'mountainId' | 'meet'>): PlanDay[] {
  const m = getMountain(g.mountainId)
  const [place, time = '06:00'] = (() => {
    const i = g.meet.lastIndexOf(',')
    return i > 0 ? [g.meet.slice(0, i), g.meet.slice(i + 1).trim()] : [g.meet, '06:00']
  })()
  if (m.durationDays <= 1)
    return [
      {
        day: 'День 1',
        steps: [
          { time, title: 'Сбор группы', note: place },
          { time: '06:00', title: 'Старт от альплагеря Ала-Арча', note: '2150 м' },
          { time: '09:30', title: m.name, note: `${m.height} м · отдых и фото` },
          { time: '13:00', title: 'Возвращение в Бишкек' },
        ],
      },
    ]
  if (m.durationDays <= 3)
    return [
      {
        day: 'День 1',
        steps: [
          { time, title: 'Сбор группы', note: place },
          { time: '07:30', title: 'Старт маршрута', note: m.camp.split(',')[0] },
          { time: '13:00', title: 'Стоянка и акклиматизация', note: 'Ужин, брифинг по безопасности' },
        ],
      },
      {
        day: 'День 2',
        steps: [
          { time: '03:30', title: 'Выход на вершину', note: 'Налобные фонари, кошки' },
          { time: '09:00', title: m.name, note: `${m.height} м` },
          { time: '12:00', title: 'Контрольное время разворота', note: 'Спуск при любой погоде' },
          { time: '19:00', title: 'Возвращение в Бишкек' },
        ],
      },
    ]
  return [
    { day: 'День 1', steps: [{ time, title: 'Сбор группы', note: place }, { time: '15:00', title: 'Заезд в базовый лагерь', note: m.camp }] },
    { day: 'Дни 2–8', steps: [{ time: '—', title: 'Акклиматизационные выходы', note: 'Ночёвки в лагерях 1 и 2' }] },
    { day: 'Дни 9–15', steps: [{ time: '—', title: 'Штурм вершины', note: `${m.name}, ${m.height} м · окно по погоде` }] },
    { day: 'Последний день', steps: [{ time: '12:00', title: 'Возвращение', note: place }] },
  ]
}

export const reviews = [
  { name: 'Бакыт Жумабаев', date: '12 июня', rating: 5, text: 'Тропа отлично промаркирована, хижина Рацека открыта. Вышли в 3:30 — на вершине были к 9 утра, погода идеальная.' },
  { name: 'Анна Ким', date: '3 июня', rating: 4, text: 'Красиво, но на леднике ещё много снега — берите кошки и треккинговые палки. После обеда начался ветер.' },
  { name: 'Тимур Алиев', date: '28 мая', rating: 5, text: 'Ходили с гидом из альплагеря. Очень спокойно и безопасно, рекомендую для первой четырёхтысячи.' },
]
