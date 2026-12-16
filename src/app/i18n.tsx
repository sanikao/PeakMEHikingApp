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
    'Мы отправим ссылку для подтверждения на ваш email.',
    'We’ll send a confirmation link to your email.',
    'Email’иңизге ырастоо шилтемесин жөнөтөбүз.',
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
    'Email ещё не подтверждён. Мы отправили новое письмо со ссылкой.',
    'Your email isn’t confirmed yet. We sent a new email with a link.',
    'Email ырастала элек. Шилтемеси бар жаңы кат жөнөттүк.',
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
  'err.samePassword': ['Новый пароль совпадает со старым', 'The new password matches the old one', 'Жаңы сырсөз эскиси менен бирдей'],
  'err.link': [
    'Ссылка устарела или уже использована. Войдите или запросите новое письмо.',
    'The link has expired or was already used. Sign in or request a new email.',
    'Шилтеменин мөөнөтү өттү же колдонулган. Кириңиз же жаңы кат сураңыз.',
  ],
  // check your email
  'ce.title': ['Проверьте почту', 'Check your email', 'Почтаңызды текшериңиз'],
  'ce.sub': ['Мы отправили ссылку для подтверждения на', 'We sent a confirmation link to', 'Ырастоо шилтемеси жөнөтүлдү:'],
  'ce.steps': [
    'Откройте письмо от PeakME и нажмите «Подтвердить email». Ссылку можно открыть на телефоне или компьютере — эта страница откроет приложение сама.',
    'Open the email from PeakME and tap “Confirm email”. You can open the link on your phone or computer — this page will open the app by itself.',
    'PeakME катын ачып, «Email’ди ырастоо» баскычын басыңыз. Шилтемени телефондон же компьютерден ачсаңыз болот — бул барак тиркемени өзү ачат.',
  ],
  'ce.waiting': ['Ждём подтверждения…', 'Waiting for confirmation…', 'Ырастоону күтүүдө…'],
  'ce.check': ['Я подтвердил — войти', 'I’ve confirmed — sign in', 'Ырастадым — кирүү'],
  'ce.notYet': ['Email ещё не подтверждён. Нажмите ссылку в письме.', 'Email not confirmed yet. Tap the link in the email.', 'Email ырастала элек. Каттагы шилтемени басыңыз.'],
  'ce.resendIn': ['Отправить письмо ещё раз через', 'Resend email in', 'Катты кайра жөнөтүү'],
  'ce.resend': ['Отправить письмо ещё раз', 'Resend email', 'Катты кайра жөнөтүү'],
  'ce.resent': ['Письмо отправлено ещё раз', 'Email sent again', 'Кат кайра жөнөтүлдү'],
  'ce.spam': ['Нет письма? Проверьте папку «Спам».', 'No email? Check your spam folder.', 'Кат жокпу? «Спам» папкасын текшериңиз.'],
  'ce.changeEmail': ['Изменить email', 'Change email', 'Email’ди өзгөртүү'],
  // forgot / new password
  'ea.forgot': ['Забыли пароль?', 'Forgot password?', 'Сырсөздү унуттуңузбу?'],
  'fp.title': ['Восстановление пароля', 'Reset password', 'Сырсөздү калыбына келтирүү'],
  'fp.sub': [
    'Укажите email аккаунта — мы пришлём ссылку для смены пароля.',
    'Enter your account email and we’ll send a link to set a new password.',
    'Аккаунттун email’ин жазыңыз — сырсөздү өзгөртүү шилтемесин жөнөтөбүз.',
  ],
  'fp.submit': ['Отправить ссылку', 'Send link', 'Шилтеме жөнөтүү'],
  'fp.sent': [
    'Если аккаунт с этим email существует, мы отправили на него ссылку. Откройте письмо и нажмите «Задать новый пароль».',
    'If an account with this email exists, we sent it a link. Open the email and tap “Set a new password”.',
    'Бул email менен аккаунт болсо, ага шилтеме жөнөттүк. Катты ачып, «Жаңы сырсөз коюу» баскычын басыңыз.',
  ],
  'fp.back': ['Вернуться ко входу', 'Back to sign in', 'Кирүүгө кайтуу'],
  'np.title': ['Новый пароль', 'New password', 'Жаңы сырсөз'],
  'np.sub': ['Придумайте новый пароль для PeakME.', 'Choose a new password for PeakME.', 'PeakME үчүн жаңы сырсөз ойлоп табыңыз.'],
  'np.repeat': ['Повторите пароль', 'Repeat password', 'Сырсөздү кайталаңыз'],
  'np.mismatch': ['Пароли не совпадают', 'Passwords don’t match', 'Сырсөздөр дал келбейт'],
  'np.submit': ['Сохранить пароль', 'Save password', 'Сырсөздү сактоо'],
  // email link landing
  'lk.checking': ['Проверяем ссылку…', 'Checking the link…', 'Шилтеме текшерилүүдө…'],
  'lk.toSignIn': ['Перейти ко входу', 'Go to sign in', 'Кирүүгө өтүү'],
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
