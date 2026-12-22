# GAL RUSH 3.8.0 — публикация в RuStore

Обновлено: 22 декабря 2026 года.

## Состав российской версии

- Один экран запуска.
- Три режима: против ИИ, два игрока на одном устройстве, тренировка.
- Четыре сложности ИИ.
- Поле 9×9.
- Только локальная игра и локальный прогресс.
- Без аккаунтов, друзей, онлайн-комнат, магазина, платных покупок и рекламы.
- Android Manifest должен быть собран без INTERNET и ACCESS_NETWORK_STATE permissions.

Полная веб-версия и GameMonetize остаются отдельными продуктами. Их функции не включаются в офлайн APK/AAB.

## Что уже подготовлено в репозитории

- Минимальное меню RU offline 3.8.0.
- Отдельный список загружаемых модулей для Android offline.
- Ограниченный по вычислениям алгоритм ИИ, без многоуровневого синхронного поиска.
- Автотесты выбора сложности, трёх режимов и Android signing.
- Отдельные workflow:
  - **Build GAL RUSH Russia offline APK (test)** — тестовый APK;
  - **Build signed GAL RUSH Android release** — подписанный APK и AAB после добавления upload keystore в GitHub Secrets.

## Подписанная сборка

В GitHub репозитории открыть **Settings → Secrets and variables → Actions** и добавить четыре значения:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Затем открыть **Actions → Build signed GAL RUSH Android release → Run workflow**.

Не хранить JKS и пароли в Git. Постоянно сохранить резервную копию upload keystore и пароль. В RuStore для AAB сначала загружается сертификат ключа загрузки, затем сам AAB.

## Проверка APK/AAB перед отправкой

- Установить APK на реальный Android-телефон.
- Включить авиарежим и полностью перезапустить игру.
- Проверить запуск всех трёх режимов.
- Проверить четыре сложности ИИ.
- Сыграть несколько ходов, поставить барьеры, завершить партию и начать следующую.
- Убедиться, что интерфейс не зависает, кнопки не выходят за экран, поле 9×9 видно целиком.
- Проверить, что не появляются аккаунт, друзья, онлайн, покупки, реклама или магазин.
- Проверить итоговый merged Android Manifest: нет INTERNET и ACCESS_NETWORK_STATE.
- Проверить версию 3.8.0, versionCode 380 и постоянную подпись.
- Не выдавать debug APK за подписанный релиз.

## Карточка RuStore

Подготовить:
- название и описание из [STORE_LISTING_RU.md](STORE_LISTING_RU.md);
- иконку приложения 512 × 512;
- минимум три настоящих скриншота с актуального APK;
- русский URL политики: `/privacy-policy-russia-offline.html`;
- действующий контакт поддержки;
- корректную категорию и возрастные отметки по анкете RuStore.

Официальные требования RuStore:
- [Публикация APK/AAB и скриншоты](https://www.rustore.ru/help/developers/publishing-and-verifying-apps/app-publication)
- [Требования к содержимому приложения и скриншотам](https://www.rustore.ru/help/developers/publishing-and-verifying-apps/requirement-apps)
- [Загрузка AAB и сертификата подписи](https://www.rustore.ru/help/developers/publishing-and-verifying-apps/app-publication/new-version-app/upload-aab)

Для телефона нужно не менее трёх реальных скриншотов; формат PNG/JPG, не более 3 МБ каждый, максимум 2160 × 3840 px. Не использовать макеты вместо снимков настоящей игры. <https://www.rustore.ru/help/developers/publishing-and-verifying-apps/requirement-apps>

## Статус публикации

Сборка и тестирование — отдельные этапы. Приложение нельзя считать опубликованным, пока RuStore Console не приняла подписанный файл, карточка не заполнена и модерация не завершена.
