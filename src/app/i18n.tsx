import { createContext, useContext, useState, type ReactNode } from 'react'

export type Lang = 'ru' | 'en' | 'ky'

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'ru', label: 'Русский' },
  { id: 'en', label: 'English' },
  { id: 'ky', label: 'Кыргызча' },
]

const dict = {
  // navigation
  'nav.home': ['Главная', 'Home', 'Башкы бет'],
  'nav.peaks': ['Горы', 'Peaks', 'Тоолор'],
  'nav.map': ['Карта', 'Map', 'Карта'],
  'nav.groups': ['Группы', 'Groups', 'Топтор'],
  'nav.profile': ['Профиль', 'Profile', 'Профиль'],
  // onboarding
  'ob.1.title': ['Исследуй горы', 'Explore the mountains', 'Тоолорду изилде'],
  'ob.1.text': [
    'Каталог вершин, ущелий и озёр Кыргызстана — с маршрутами, высотами и отзывами.',
    'A catalog of Kyrgyzstan’s peaks, gorges and lakes — with routes, elevations and reviews.',
    'Кыргызстандын чокулары, капчыгайлары жана көлдөрү — маршруттар жана пикирлер менен.',
  ],
  'ob.2.title': ['Оценивай риски', 'Assess the risks', 'Тобокелдикти баала'],
  'ob.2.text': [
    'ИИ анализирует погоду, высоту и сложность маршрута — и подсказывает, когда лучше выйти.',
    'AI analyses weather, altitude and route difficulty — and tells you the best time to go.',
    'ЖИ аба ырайын, бийиктикти жана маршруттун татаалдыгын талдайт.',
  ],
  'ob.3.title': ['Находи свою команду', 'Find your team', 'Командаңды тап'],
  'ob.3.text': [
    'Групповые походы с опытными гидами и попутчиками. Договаривайтесь в общем чате.',
    'Group hikes with experienced guides and partners. Coordinate in a shared chat.',
    'Тажрыйбалуу гиддер менен топтук жортуулдар. Жалпы чатта сүйлөшүңүз.',
  ],
  'ob.lang': ['Язык приложения', 'App language', 'Тиркеменин тили'],
  'btn.start': ['Начать', 'Get started', 'Баштоо'],
  'btn.next': ['Далее', 'Next', 'Кийинки'],
  'btn.signIn': ['Войти', 'Sign in', 'Кирүү'],
  'btn.skip': ['Пропустить', 'Skip', 'Өткөрүү'],
  // auth
  'auth.title': ['Вход в PeakME', 'Sign in to PeakME', 'PeakME’ге кирүү'],
  'auth.sub': [
    'Отправим SMS с кодом подтверждения. Это займёт меньше минуты.',
    'We’ll text you a confirmation code. It takes less than a minute.',
    'Ырастоо коду менен SMS жөнөтөбүз. Бир мүнөткө жетпейт.',
  ],
  'auth.phone': ['Номер телефона', 'Phone number', 'Телефон номери'],
  'btn.getCode': ['Получить код', 'Get code', 'Код алуу'],
  'btn.google': ['Продолжить с Google', 'Continue with Google', 'Google менен улантуу'],
  'auth.or': ['или', 'or', 'же'],
  'code.title': ['Введите код', 'Enter the code', 'Кодду киргизиңиз'],
  'code.sub': ['Мы отправили SMS на номер', 'We sent an SMS to', 'SMS жөнөтүлдү:'],
  'btn.confirm': ['Подтвердить', 'Confirm', 'Ырастоо'],
  'code.resend': ['Отправить код повторно через', 'Resend code in', 'Кодду кайра жөнөтүү'],
  // home
  'home.greeting': ['Салам, Айбек!', 'Salam, Aibek!', 'Салам, Айбек!'],
  'home.sub': ['Хороший день для гор', 'A good day for the mountains', 'Тоого чыкканга жакшы күн'],
  'home.upcoming': ['Ближайший поход', 'Upcoming hike', 'Жакынкы жортуул'],
  'home.popular': ['Популярные вершины', 'Popular peaks', 'Популярдуу чокулар'],
  'home.groups': ['Группы рядом', 'Groups nearby', 'Жакын топтор'],
  'home.tip': ['Совет дня по безопасности', 'Safety tip of the day', 'Күндүн коопсуздук кеңеши'],
  'qa.find': ['Найти гору', 'Find a peak', 'Тоо табуу'],
  'qa.ai': ['Спросить ИИ', 'Ask AI', 'ЖИден суроо'],
  'qa.create': ['Создать поход', 'Create hike', 'Жортуул түзүү'],
  'qa.offline': ['Офлайн-карты', 'Offline maps', 'Оффлайн карталар'],
  'btn.all': ['Все', 'All', 'Баары'],
  'btn.join': ['Присоединиться', 'Join', 'Кошулуу'],
  'btn.openPlan': ['Открыть план', 'Open plan', 'Планды ачуу'],
  // catalog
  'cat.search': ['Поиск вершины или ущелья', 'Search a peak or gorge', 'Чоку же капчыгай издөө'],
  'cat.list': ['Список', 'List', 'Тизме'],
  'cat.map': ['Карта', 'Map', 'Карта'],
  'f.difficulty': ['Сложность', 'Difficulty', 'Татаалдык'],
  'f.height': ['Высота', 'Elevation', 'Бийиктик'],
  'f.region': ['Регион', 'Region', 'Аймак'],
  'f.duration': ['Длительность', 'Duration', 'Узактыгы'],
  'f.gain': ['Набор высоты', 'Elevation gain', 'Бийиктик топтоо'],
  'btn.apply': ['Показать', 'Show', 'Көрсөтүү'],
  'btn.reset': ['Сбросить', 'Reset', 'Тазалоо'],
  // detail
  'tab.overview': ['Обзор', 'Overview', 'Сереп'],
  'tab.routes': ['Маршруты', 'Routes', 'Маршруттар'],
  'tab.weather': ['Погода', 'Weather', 'Аба ырайы'],
  'tab.reviews': ['Отзывы', 'Reviews', 'Пикирлер'],
  'btn.plan': ['Запланировать поход', 'Plan a hike', 'Жортуулду пландоо'],
  'btn.findGroup': ['Найти группу', 'Find a group', 'Топ табуу'],
  'btn.assess': ['Оценить риски с ИИ', 'Assess risks with AI', 'ЖИ менен тобокелдикти баалоо'],
  'ai.helper': ['ИИ-помощник', 'AI guide', 'ЖИ-жардамчы'],
  // difficulty
  'd.easy': ['Лёгкая', 'Easy', 'Жеңил'],
  'd.medium': ['Средняя', 'Moderate', 'Орточо'],
  'd.hard': ['Сложная', 'Hard', 'Татаал'],
  'd.expert': ['Экспертная', 'Expert', 'Эксперттик'],
  // risk
  'r.low': ['Низкий', 'Low', 'Төмөн'],
  'r.moderate': ['Умеренный', 'Moderate', 'Орточо'],
  'r.high': ['Высокий', 'High', 'Жогору'],
  'r.danger': ['Опасный', 'Dangerous', 'Коркунучтуу'],
  'r.prefix': ['Риск', 'Risk', 'Тобокелдик'],
  // misc
  'ph.soon': ['Скоро в PeakME', 'Coming soon to PeakME', 'Жакында PeakME’де'],
  'ph.text': [
    'Этот раздел появится в следующем обновлении прототипа.',
    'This section arrives in the next prototype update.',
    'Бул бөлүм кийинки жаңыртууда пайда болот.',
  ],
  'btn.back': ['Назад', 'Back', 'Артка'],
} satisfies Record<string, [string, string, string]>

export type TKey = keyof typeof dict
const idx: Record<Lang, number> = { ru: 0, en: 1, ky: 2 }

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string }
const LangContext = createContext<Ctx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('ru')
  const t = (k: TKey) => dict[k][idx[lang]]
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>
}

export function useLang() {
  const c = useContext(LangContext)
  if (!c) throw new Error('useLang outside LangProvider')
  return c
}
