# 🚀 Руководство по развертыванию FitPro Coach App

## 📋 Обзор

Это руководство поможет вам развернуть FitPro Coach App в онлайн режиме с использованием:
- **Supabase** - база данных и аутентификация
- **GitHub** - хранение кода
- **Netlify** - хостинг приложения

---

## 🗄️ ШАГ 1: Настройка Supabase

### 1.1 Создание проекта Supabase

1. Перейдите на [supabase.com](https://supabase.com)
2. Нажмите **"Start your project"**
3. Войдите через GitHub
4. Нажмите **"New Project"**
5. Заполните:
   - **Name:** `fitpro-coach-app`
   - **Database Password:** создайте сложный пароль (запомните!)
   - **Region:** выберите ближайший к вам
6. Нажмите **"Create new project"**

### 1.2 Создание таблиц

1. В Supabase Dashboard перейдите в **SQL Editor**
2. Скопируйте содержимое файла `supabase-setup.sql`
3. Вставьте в SQL Editor и нажмите **"Run"**
4. Дождитесь выполнения всех команд

### 1.3 Получение ключей API

1. В Supabase Dashboard перейдите в **Settings > API**
2. Скопируйте:
   - **Project URL** (например: `https://your-project.supabase.co`)
   - **anon public** ключ
3. Откройте файл `supabase-config.js`
4. Замените значения:
   ```javascript
   url: 'YOUR_SUPABASE_URL', // Ваш Project URL
   anonKey: 'YOUR_SUPABASE_ANON_KEY', // Ваш anon public ключ
   ```

---

## 📁 ШАГ 2: Настройка GitHub

### 2.1 Создание репозитория

1. Перейдите на [github.com](https://github.com)
2. Нажмите **"New repository"**
3. Заполните:
   - **Repository name:** `fitpro-coach-app`
   - **Description:** `Professional fitness coaching platform`
   - Выберите **Public**
4. Нажмите **"Create repository"**

### 2.2 Загрузка кода

1. Скачайте все файлы проекта
2. Загрузите их в созданный репозиторий:
   - Через веб-интерфейс GitHub (drag & drop)
   - Или через Git команды:
     ```bash
     git clone https://github.com/your-username/fitpro-coach-app.git
     cd fitpro-coach-app
     # Скопируйте все файлы проекта
     git add .
     git commit -m "Initial commit"
     git push origin main
     ```

---

## 🌐 ШАГ 3: Развертывание на Netlify

### 3.1 Подключение к Netlify

1. Перейдите на [netlify.com](https://netlify.com)
2. Нажмите **"Sign up"** и войдите через GitHub
3. Нажмите **"New site from Git"**
4. Выберите **GitHub** как провайдера
5. Найдите ваш репозиторий `fitpro-coach-app`
6. Нажмите **"Deploy site"**

### 3.2 Настройка сборки

1. В настройках сайта перейдите в **Site settings > Build & deploy**
2. Убедитесь, что:
   - **Build command:** `echo 'Static site - no build needed'`
   - **Publish directory:** `.` (корневая папка)
3. Нажмите **"Save"**

### 3.3 Настройка переменных окружения

1. В настройках сайта перейдите в **Site settings > Environment variables**
2. Добавьте переменные:
   - `SUPABASE_URL` = ваш Project URL
   - `SUPABASE_ANON_KEY` = ваш anon public ключ

---

## 🔧 ШАГ 4: Обновление конфигурации

### 4.1 Обновление supabase-config.js

После получения URL сайта от Netlify, обновите файл `supabase-config.js`:

```javascript
const SUPABASE_CONFIG = {
  url: 'https://your-project.supabase.co',
  anonKey: 'your-anon-key-here',
  // ... остальные настройки
};
```

### 4.2 Обновление демо-данных

В Supabase SQL Editor выполните дополнительные команды для создания демо-пользователей:

```sql
-- Обновление паролей для демо-пользователей
UPDATE users SET password_hash = '$2a$10$rQZ8K9vL2mN3pO4qR5sT6uV7wX8yZ9aB0cD1eF2gH3iJ4kL5mN6oP7qR8sT9uV' 
WHERE email IN ('trainer@fitpro.ru', 'pavel@mail.ru');
```

---

## 🧪 ШАГ 5: Тестирование

### 5.1 Проверка подключения

1. Откройте ваш сайт на Netlify
2. Проверьте консоль браузера на ошибки
3. Попробуйте войти с демо-доступами:
   - **Тренер:** trainer@fitpro.ru / 123456
   - **Клиент:** pavel@mail.ru / 123456

### 5.2 Проверка функций

- ✅ Регистрация новых пользователей
- ✅ Вход в систему
- ✅ Создание программ тренировок
- ✅ Отправка заявок тренерам
- ✅ Выполнение тренировок
- ✅ Просмотр статистики

---

## 📱 ШАГ 6: Настройка домена (опционально)

### 6.1 Покупка домена

1. Купите домен (например, на Namecheap, GoDaddy)
2. В настройках домена добавьте CNAME запись:
   - **Name:** `www`
   - **Value:** `your-site-name.netlify.app`

### 6.2 Подключение в Netlify

1. В Netlify перейдите в **Site settings > Domain management**
2. Нажмите **"Add custom domain"**
3. Введите ваш домен
4. Следуйте инструкциям для настройки DNS

---

## 🔒 ШАГ 7: Безопасность

### 7.1 Настройка RLS в Supabase

Убедитесь, что Row Level Security включен для всех таблиц:

```sql
-- Проверка статуса RLS
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

### 7.2 Настройка CORS

В Supabase Dashboard:
1. Перейдите в **Settings > API**
2. В разделе **CORS** добавьте ваш домен Netlify
3. Сохраните изменения

---

## 🚀 ШАГ 8: Мониторинг и обновления

### 8.1 Мониторинг

- **Supabase Dashboard:** отслеживание использования базы данных
- **Netlify Dashboard:** мониторинг трафика и ошибок
- **GitHub:** отслеживание изменений кода

### 8.2 Обновления

1. Вносите изменения в код локально
2. Коммитьте и пушите в GitHub
3. Netlify автоматически пересоберет сайт
4. Проверяйте работу на продакшене

---

## 📞 Поддержка

### Полезные ссылки:

- **Supabase Docs:** [supabase.com/docs](https://supabase.com/docs)
- **Netlify Docs:** [docs.netlify.com](https://docs.netlify.com)
- **GitHub Docs:** [docs.github.com](https://docs.github.com)

### Частые проблемы:

1. **Ошибка CORS:** проверьте настройки CORS в Supabase
2. **Ошибка аутентификации:** проверьте ключи API
3. **Ошибка базы данных:** проверьте RLS политики
4. **Ошибка сборки:** проверьте настройки Netlify

---

## ✅ Чек-лист развертывания

- [ ] Создан проект Supabase
- [ ] Выполнен SQL скрипт создания таблиц
- [ ] Получены ключи API
- [ ] Обновлен supabase-config.js
- [ ] Создан репозиторий GitHub
- [ ] Загружен код в GitHub
- [ ] Подключен Netlify к GitHub
- [ ] Настроены переменные окружения
- [ ] Протестирована работа сайта
- [ ] Настроен домен (опционально)
- [ ] Проверена безопасность

**🎉 Поздравляем! Ваше приложение развернуто и готово к использованию!**
