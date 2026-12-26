# HUMAN MARKET

**EVERY HUMAN HAS VALUE.** · YOUR SKILLS. YOUR VALUE. YOUR MARKET.

Международный маркетплейс человеческих навыков: продавайте услуги, находите специалистов, обменивайтесь навыками без денег, общайтесь и оставляйте отзывы.

Стек: React 18 · TypeScript · Vite · Tailwind CSS 3 · Framer Motion · Lucide React · React Router.
Данные в демо-версии хранятся в `localStorage` браузера. Сервер не нужен, ИИ и внешние API не используются.

---

## 1. Как распаковать ZIP

1. Скачайте `HUMAN-MARKET-NETLIFY.zip`.
2. Щёлкните правой кнопкой мыши → «Извлечь всё» (Windows) или дважды щёлкните по архиву (macOS).
3. Получится папка `human-market`. Откройте в ней терминал.

## 2. Сборка сайта (нужна один раз, чтобы получить папку `dist`)

Нужен [Node.js](https://nodejs.org) версии 18 или новее (рекомендуется 20 LTS).

```bash
npm install
npm run build
```

После успешной сборки появится папка **`dist`**. Это и есть готовый сайт.

Проверить сайт локально:

```bash
npm run dev       # режим разработки, http://localhost:5173
npm run preview   # предпросмотр production-сборки из dist
```

## 3. Публикация через Netlify Drop (без программирования)

1. Выполните `npm install` и `npm run build` (см. выше).
2. Откройте <https://app.netlify.com/drop>.
3. Перетащите папку **`dist`** (именно её, а не весь проект) в окно браузера.
4. Через несколько секунд Netlify выдаст адрес вида `https://случайное-имя.netlify.app`.
5. Войдите в аккаунт Netlify, чтобы сайт не удалился через час и его можно было переименовать (Site configuration → Change site name).

Маршрутизация (`/explore`, `/talent/u1`, `/dashboard/orders`…) работает при прямом открытии по URL: файл `_redirects` лежит в `public/` и автоматически попадает в `dist/`. Netlify Drop читает именно его (файл `netlify.toml` при Drop не используется, он нужен для сборки из Git).

## 4. Публикация через Git (автосборка)

1. Создайте репозиторий на GitHub и загрузите в него содержимое папки `human-market` (без `node_modules` и `dist`, это уже учтено в `.gitignore`).
2. В Netlify: **Add new site → Import an existing project**, выберите репозиторий.
3. Настройки подтянутся из `netlify.toml`: команда `npm run build`, папка публикации `dist`, Node 20. Нажмите **Deploy**.

## 5. Как обновлять сайт после изменений

- **Через Drop:** внесите правки, выполните `npm run build`, затем в Netlify откройте ваш сайт → **Deploys** и перетащите новую папку `dist` в область «Drag and drop your site output folder here».
- **Через Git:** сделайте `git push`, Netlify соберёт и опубликует новую версию автоматически.

## Демо-доступ

На странице входа есть кнопка **Continue with demo account**. Или войдите вручную:

- Email: `demo@humanmarket.app`
- Пароль: `demo1234`

У демо-аккаунта уже есть входящий заказ на обмен навыками, заказ в работе, завершённый заказ без отзыва, сообщения и уведомления. Новые аккаунты можно создавать на странице Sign up.

Данные хранятся только в вашем браузере (для каждого адреса отдельно). Сбросить их можно в кабинете: **Overview → Reset demo data**.

> Внимание: в демо-версии пароли лежат в `localStorage` открытым текстом. Это допустимо только для демонстрации; в боевой версии используйте Supabase Auth.

## Реализованные функции

- Тёмный премиальный дизайн (палитра #090909 / #111111 / #171717 / #292929 / #C6FF5E), анимации Framer Motion, hover-эффекты.
- Главная: hero с поиском, карточки специалистов, Popular Categories, Featured Talents, Skill Exchange, How It Works, Trending Skills, призыв к регистрации.
- 10 категорий с иконками и отдельными карточками.
- Explore: поиск, фильтр по категории и цене, сортировка по рейтингу / популярности / цене, фильтр «открыт к обмену»; фильтры хранятся в URL. 14 демо-специалистов.
- Профиль специалиста: услуги, портфолио, отзывы, средний рейтинг, избранное, сообщение, заказ, предложение обмена.
- Регистрация, вход, редактирование профиля, добавление и удаление навыков, портфолио.
- Услуги: создание, редактирование, удаление, цена, срок, опция обмена.
- Заказы со статусами New / Accepted / In progress / Completed / Cancelled; один пользователь может быть и заказчиком, и исполнителем.
- Обмен навыками без денег (заказ типа exchange с предложенным навыком).
- Внутренние сообщения с историей переписки, уведомления, история действий.
- Отзывы 1–5 после завершённого заказа, автоматический средний рейтинг.

## Структура проекта

```
human-market/
├── public/            favicon.svg, _redirects
├── src/
│   ├── components/    Navbar, Footer, TalentCard, CategoryCard, Modal, OrderForm …
│   ├── pages/         Home, Explore, Categories, HowItWorks, Community, TalentProfile,
│   │                  Login, Signup, Dashboard (+ dashboard/*)
│   ├── layouts/       MainLayout
│   ├── hooks/         useToast
│   ├── lib/           store (данные и действия), selectors, storage, format, supabase
│   ├── data/          seed.ts (категории, демо-пользователи, услуги, отзывы)
│   ├── types/         общие типы TypeScript
│   ├── styles/        index.css (Tailwind)
│   └── assets/        (резерв под локальные изображения)
├── supabase/schema.sql   заготовка схемы БД на будущее
├── index.html · package.json · vite.config.ts · tsconfig.json
├── tailwind.config.js · postcss.config.js
└── netlify.toml · README.md
```

Изображения и шрифты: аватары и обложки генерируются кодом (градиенты), шрифт системный. Внешних файлов нет, поэтому после публикации ничего не «отвалится». Локальных абсолютных путей в проекте нет.

## Supabase позже

Слой данных уже отделён: интерфейс `DataAdapter` в `src/lib/storage.ts`, заготовка клиента в `src/lib/supabase.ts`, схема таблиц в `supabase/schema.sql`. Чтобы подключить:

1. `npm install @supabase/supabase-js`
2. Создайте проект на supabase.com, выполните `supabase/schema.sql` в SQL Editor и настройте Row Level Security.
3. Скопируйте `.env.example` в `.env`, заполните `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY` (те же переменные добавьте в Netlify → Site configuration → Environment variables).
4. Реализуйте адаптер поверх таблиц и замените им `localAdapter`; вход замените на Supabase Auth.

## Если что-то не работает

- **`npm install` не проходит:** проверьте версию Node (`node -v`, нужна 18+) и доступ в интернет.
- **404 при обновлении страницы на Netlify:** убедитесь, что в опубликованной папке есть файл `_redirects` (он создаётся из `public/_redirects` при `npm run build`).
- **Пустые данные в другом браузере:** это нормально, демо-данные хранятся локально в каждом браузере.
- **Проверка типов:** `npm run typecheck` (сборка `npm run build` типы не блокирует).
