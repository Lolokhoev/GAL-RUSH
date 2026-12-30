# Подключение внутриигровых покупок GAL RUSH

> Эти инструкции описывают Stripe для отдельной самостоятельной веб-версии. Для Яндекс Игр используется другой, отдельный SDK и платёжный каталог. См. [инструкцию по Яндекс Играм](YANDEX_GAMES_SETUP_RU.md).

## Что уже создано

- Проект Supabase: `https://byqdnqiosvvafkxyzhwl.supabase.co` (регион EU Central).
- В базе есть защищённая таблица прав покупки `player_entitlements`.
- Edge Function `galrush-checkout` создаёт Stripe Checkout только для двух заранее заданных товаров: `no_ads` и `season_pass`.
- Edge Function `stripe-webhook` проверяет HMAC-подпись Stripe, повторно сверяет Stripe Price ID и только после статуса `paid` включает покупку.
- Дубликаты событий защищены уникальным ID; полный возврат или открытый спор отзывает соответствующее право.
- В браузере не хранится секретный ключ Stripe. Публикуемый ключ Supabase безопасен для клиентского приложения при включённом RLS.

## Что требуется от владельца

### 1. Создать Stripe-аккаунт

Открой https://dashboard.stripe.com/register и создай аккаунт. Пройди проверку Stripe и добавь доступный способ получения выплат. Для первого теста включи **Test mode**. Не присылай секретные ключи в чат.

### 2. Создать два разовых товара

В Stripe Dashboard → Product catalogue создай два товара с типом разовой оплаты (не подписка):

| Название | Ключ в GAL RUSH | Назначение |
|---|---|---|
| GAL RUSH — Без рекламы | `no_ads` | Отключает собственную рекламу GAL RUSH в самостоятельной веб-версии |
| GAL RUSH — Премиум-пропуск сезона 1 | `season_pass` | Открывает премиальные награды 30-уровневого пропуска |

Цена не задана намеренно: её должен выбрать владелец. Для каждого товара создай одну разовую цену и скопируй **Price ID** вида `price_...`.

### 3. Добавить секреты Supabase

Открой Supabase → проект `gal-rush-backend` → Project Settings → Edge Functions → Secrets. Добавь:

| Имя секрета | Значение |
|---|---|
| `STRIPE_SECRET_KEY` | Секретный API key Stripe. Сначала тестовый `sk_test_...` |
| `STRIPE_PRICE_NO_ADS` | Price ID товара «Без рекламы» |
| `STRIPE_PRICE_SEASON_PASS` | Price ID товара «Премиум-пропуск» |
| `APP_BASE_URL` | Постоянный адрес опубликованной веб-версии GAL RUSH на `gal-rush.pages.dev` |
| `STRIPE_WEBHOOK_SECRET` | Добавить после создания webhook в следующем шаге |

Edge Functions используют системные переменные Supabase `SUPABASE_URL`, `SUPABASE_ANON_KEY` и `SUPABASE_SERVICE_ROLE_KEY`. Если в логах появится сообщение о недостающем ключе service role, добавь его в Secrets самого проекта. Никогда не помещай этот ключ в `public/` или в HTML.

### 4. Создать webhook в Stripe

В Stripe Dashboard → Developers → Webhooks создай endpoint:

`https://byqdnqiosvvafkxyzhwl.supabase.co/functions/v1/stripe-webhook`

Отметь события:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `charge.refunded`
- `charge.dispute.created`

Сохрани endpoint. Скопируй его Signing secret вида `whsec_...` в секрет Supabase `STRIPE_WEBHOOK_SECRET`.

### 5. Проверить тестовую оплату

Оставь Stripe в **Test mode**. Создай аккаунт в игре через раздел «Аккаунт», затем проверь обе покупки тестовой картой Stripe. Убедись, что:

- после успешной оплаты запись появляется в `player_entitlements`;
- «Без рекламы» выключает рекламные запросы GAL RUSH;
- премиум-награды пропуска становятся доступными;
- отменённая оплата не открывает доступ;
- повторная доставка webhook не выдаёт награду повторно;
- полный возврат отзываёт entitlement.

Только после этих тестов переключай Stripe на Live mode и меняй `sk_test_...` на `sk_live_...`, Price IDs — на цены из Live mode, а webhook secret — на secret Live endpoint. Тестовые и боевые ключи не взаимозаменяемы.

## Ограничения платформ

- Stripe Checkout включён только для самостоятельной веб-версии GAL RUSH на домене `gal-rush.pages.dev`, не для встроенной игры на внешних игровых сайтах.
- Отключение рекламы выключает рекламный адаптер самой GAL RUSH. Оно не отключает сторонние рекламные блоки, которые может показывать площадка-хостинг. Перед продажей No Ads на GameMonetize нужно получить согласование GameMonetize.
- В Android-сборке покупки отключены. Для приложения, распространяемого через Google Play, цифровые товары и отключение рекламы требуют отдельной интеграции Google Play Billing.
- Stripe Checkout сейчас принимает только карты. Если позже добавить другие способы оплаты, нужно обрабатывать отложенное подтверждение платежа и соответствующие webhook-события.

## Безопасность

Никогда не отправляй в чат `sk_live_...`, `sk_test_...`, `whsec_...` или service-role key. Вставляй их только в Secrets проекта Supabase. Платёжная страница должна открываться на домене Stripe. GAL RUSH не должен принимать номер карты, CVC или пароль банка внутри игрового окна.
