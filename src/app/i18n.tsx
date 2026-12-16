import { createContext, useContext, type ReactNode } from 'react'
import { usePersisted } from './theme'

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
  'ob.1.text': ['Каталог вершин Кыргызстана', 'Kyrgyzstan’s peaks in one catalog', 'Кыргызстандын чокулары бир жерде'],
  'ob.2.title': ['Оценивай риски', 'Assess the risks', 'Тобокелдикти баала'],
  'ob.2.text': ['ИИ анализирует погоду, высоту и сложность маршрута', 'AI reads weather, altitude and route difficulty', 'ЖИ аба ырайын, бийиктикти жана татаалдыкты талдайт'],
  'ob.3.title': ['Находи свою команду', 'Find your team', 'Командаңды тап'],
  'ob.3.text': ['Групповые походы и чат', 'Group hikes and chat', 'Топтук жортуулдар жана чат'],
  'ob.haveAccount': ['Уже есть аккаунт?', 'Already have an account?', 'Аккаунтуңуз барбы?'],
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
  'home.greeting': ['Салам', 'Salam', 'Салам'],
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
  'settings.title': ['Настройки', 'Settings', 'Жөндөөлөр'],
  // email auth
  'ea.signinTitle': ['Вход в PeakME', 'Sign in to PeakME', 'PeakME’ге кирүү'],
  'ea.signupTitle': ['Регистрация', 'Create account', 'Катталуу'],
  'ea.signinSub': ['Войдите по email и паролю.', 'Sign in with your email and password.', 'Email жана сырсөз менен кириңиз.'],
  'ea.signupSub': [
    'Мы отправим код подтверждения на ваш email.',
    'We’ll send a confirmation code to your email.',
    'Email’иңизге ырастоо кодун жөнөтөбүз.',
  ],
  'ea.name': ['Имя и фамилия', 'Full name', 'Аты-жөнү'],
  'ea.namePh': ['Айгуль Садыкова', 'Aigul Sadykova', 'Айгүл Садыкова'],
  'ea.email': ['Email', 'Email', 'Email'],
  'ea.password': ['Пароль', 'Password', 'Сырсөз'],
  'ea.passwordHint': ['Не меньше 8 символов', 'At least 8 characters', 'Кеминде 8 белги'],
  'ea.showPassword': ['Показать пароль', 'Show password', 'Сырсөздү көрсөтүү'],
  'ea.submitSignin': ['Войти', 'Sign in', 'Кирүү'],
  'ea.submitSignup': ['Зарегистрироваться', 'Create account', 'Катталуу'],
  'ea.toSignup': ['Нет аккаунта?', 'No account yet?', 'Аккаунтуңуз жокпу?'],
  'ea.toSignupLink': ['Зарегистрироваться', 'Sign up', 'Катталуу'],
  'ea.toSignin': ['Уже есть аккаунт?', 'Already have an account?', 'Аккаунтуңуз барбы?'],
  'ea.soon': ['скоро', 'soon', 'жакында'],
  'ea.codeSub': ['Мы отправили 6-значный код на', 'We sent a 6-digit code to', '6 сандуу код жөнөтүлдү:'],
  'ea.codeHint': [
    'Письмо может прийти через минуту. Проверьте папку «Спам».',
    'The email may take a minute. Check your spam folder.',
    'Кат бир мүнөттө келиши мүмкүн. «Спам» папкасын текшериңиз.',
  ],
  'ea.resendNow': ['Отправить код повторно', 'Resend code', 'Кодду кайра жөнөтүү'],
  'ea.resent': ['Код отправлен повторно', 'Code sent again', 'Код кайра жөнөтүлдү'],
  'ea.notConfirmedSent': [
    'Email ещё не подтверждён. Мы отправили новый код.',
    'Your email isn’t confirmed yet. We sent a new code.',
    'Email ырастала элек. Жаңы код жөнөттүк.',
  ],
  // validation and auth errors
  'v.name': ['Введите имя', 'Enter your name', 'Атыңызды жазыңыз'],
  'v.email': ['Проверьте email: пример name@mail.com', 'Check the email, e.g. name@mail.com', 'Email’ди текшериңиз: name@mail.com'],
  'v.password': ['Пароль должен быть не короче 8 символов', 'Password must be at least 8 characters', 'Сырсөз кеминде 8 белгиден турушу керек'],
  'err.credentials': ['Неверный email или пароль', 'Wrong email or password', 'Email же сырсөз туура эмес'],
  'err.notConfirmed': ['Email ещё не подтверждён', 'Email not confirmed yet', 'Email ырастала элек'],
  'err.exists': [
    'Аккаунт с этим email уже есть. Войдите в него.',
    'An account with this email already exists. Please sign in.',
    'Бул email менен аккаунт бар. Кириңиз.',
  ],
  'err.weakPassword': [
    'Пароль слишком простой. Придумайте надёжнее.',
    'The password is too weak. Choose a stronger one.',
    'Сырсөз өтө жөнөкөй. Татаалыраак ойлоп табыңыз.',
  ],
  'err.code': ['Неверный или просроченный код', 'Invalid or expired code', 'Код туура эмес же мөөнөтү өттү'],
  'err.rateLimit': [
    'Слишком много попыток. Подождите немного и попробуйте снова.',
    'Too many attempts. Please wait and try again.',
    'Өтө көп аракет. Бир аздан кийин кайталаңыз.',
  ],
  'err.email': ['Этот email не подходит', 'This email can’t be used', 'Бул email жарабайт'],
  'err.signupDisabled': ['Регистрация сейчас отключена', 'Sign-up is currently disabled', 'Катталуу азыр өчүрүлгөн'],
  'err.network': ['Нет связи с сервером. Проверьте интернет.', 'Can’t reach the server. Check your connection.', 'Сервер менен байланыш жок. Интернетти текшериңиз.'],
  'err.unknown': ['Что-то пошло не так. Попробуйте ещё раз.', 'Something went wrong. Please try again.', 'Бир нерсе туура эмес кетти. Кайра аракет кылыңыз.'],
} satisfies Record<string, [string, string, string]>

export type TKey = keyof typeof dict
const idx: Record<Lang, number> = { ru: 0, en: 1, ky: 2 }

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string }
const LangContext = createContext<Ctx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = usePersisted<Lang>('peakme.lang', 'ru')
  const t = (k: TKey) => dict[k][idx[lang]]
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>
}

export function useLang() {
  const c = useContext(LangContext)
  if (!c) throw new Error('useLang outside LangProvider')
  return c
}
