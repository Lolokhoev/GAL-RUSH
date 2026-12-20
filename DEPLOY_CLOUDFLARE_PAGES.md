# Публикация GAL RUSH через Cloudflare Pages

Это рекомендуемый способ разместить публичную браузерную версию игры без платы за тариф Pages.

## Настройки проекта
- Git provider: GitHub
- Repository: Lolokhoev/GAL-RUSH
- Production branch: main
- Framework preset: Vite
- Build command: npm run build
- Build output directory: dist
- Root directory: /

## Переменные окружения
Добавьте переменную:
- NODE_VERSION = 24

## Шаги
1. Откройте https://dash.cloudflare.com/sign-up и создайте аккаунт.
2. Выберите Workers & Pages → Create → Pages → Connect to Git.
3. Подключите GitHub и разрешите Cloudflare видеть репозиторий GAL-RUSH.
4. Укажите настройки выше.
5. Нажмите Save and Deploy.
6. После успешной сборки Cloudflare покажет публичный адрес вида https://project-name.pages.dev.

## Обновления
Каждый push в main запускает новую сборку и публикацию автоматически.

## Важно
- Не добавляйте Cloudflare API token в исходники или README.
- Веб-версия не показывает AdMob. Рекламный мост работает только в нативной Android-сборке.
- На бесплатном тарифе статические файлы отдаются бесплатно; функции и база данных имеют отдельные ограничения и здесь не включены.
- Не включайте серверные монеты или глобальный рейтинг, пока не развёрнут защищённый backend.
