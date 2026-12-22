# GAL RUSH 3.8.0

GAL RUSH — пошаговая тактическая игра на поле 9×9.

## Российская редакция RuStore — Russia Offline

Отдельная Android-сборка содержит только:
- матч против ИИ с четырьмя уровнями сложности;
- локальную дуэль двух игроков на одном устройстве;
- свободную тренировку.

Стартовый экран — только выбор сложности и режима. В российской редакции нет аккаунтов, друзей, онлайн-комнат, магазина, реальных покупок и рекламы. Она не должна требовать доступ к интернету. Прогресс хранится локально на устройстве.

## Причины технической оптимизации

- Убраны дополнительные клубные, социальные, сезонные, магазинные и глобальные UI-модули из Android offline сборки.
- AI helper использует ограниченный одношаговый выбор из уже оценённых легальных ходов вместо синхронного многоуровневого перебора.
- В Android Manifest удаляются INTERNET и ACCESS_NETWORK_STATE permissions через manifest-merger rule.
- Browser QA проверяет старт каждого режима, сложность эксперт, размер и отображение поля.

## Сборка и тестирование

- `npm run validate` — проверки исходников, правил, AI, Android signing и offline attachment.
- `GALRUSH_OFFLINE_BUILD=true npm run build` — формирование offline веб-ресурсов для Android.
- **Build GAL RUSH Russia offline APK (test)** — сборка тестового APK.
- **Build signed GAL RUSH Android release** — подписанные APK/AAB (требуются четыре GitHub Actions Secrets для постоянного upload keystore).

Обычные веб-сайт и GameMonetize сохраняют отдельную полную редакцию; offline flag используется только в специальных Android workflow.

## Материалы для RuStore

- [Карточка магазина](docs/STORE_LISTING_RU.md)
- [Чек-лист публикации](docs/RELEASE_CHECKLIST_RU.md)
- Политика офлайн-версии: `public/privacy-policy-russia-offline.html`

