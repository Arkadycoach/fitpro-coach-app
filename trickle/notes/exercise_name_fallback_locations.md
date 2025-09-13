# Устранение ошибки "Failed to fetch" и fallback данные

## Причина ошибки "Failed to fetch"

Ошибка возникает при попытке обращения к Trickle Database API когда:
1. API недоступно или не инициализировано
2. Сетевое подключение отсутствует
3. Тайм-аут запроса к базе данных

## Решение

### 1. Fallback данные для упражнений
Добавлены базовые упражнения в `utils/storage.js`:
- Приседания (силовое)
- Отжимания (силовое)  
- Планка (силовое)
- Бег на месте (кардио)

### 2. Обработка ошибок в StorageManager
- Сокращен тайм-аут до 1.5 секунд для всех методов
- Приоритет локальным данным при ошибках
- Graceful fallback при ошибках API
- Добавлен метод getTemplates с fallback
- Улучшено кеширование данных в localStorage

### 3. Исправления от 11.09.2025
- Исправлена ошибка "Ошибка загрузки шаблонов: TypeError: Failed to fetch"
- Добавлен timeout для всех запросов к базе данных
- Улучшена обработка ошибок с подробным логированием
- Добавлены fallback данные для всех основных сущностей

### 3. Места использования текста "Упражнение без названия"

Этот документ содержит все места в коде где используется fallback текст "Упражнение без названия" когда название упражнения отсутствует.

## 1. Файл: `components/ProgramCreator.js`

### Местоположение 1: Заголовок упражнения в параметрах
```javascript
// Строка ~322 в функции ExerciseEditor
<h3 className="text-4xl font-bold text-[var(--text-primary)]">
  {exercise.name || 'Упражнение без названия'}
</h3>
```

**Контекст:** Отображается когда упражнение выбрано из библиотеки, но по какой-то причине поле `exercise.name` пустое или undefined.

### Местоположение 2: Fallback в объекте программы 
```javascript
// Строка ~126 в функции saveProgram
const program = {
  id: Date.now().toString(),
  name: programName,
  clientName: clientName || 'Без назначения', 
  trainerId: user.id,
  trainerName: user.name,
  days: days,
  status: 'active',
  createdAt: new Date().toISOString()
};
```

**Примечание:** Здесь используется 'Без назначения' для clientName, не "Упражнение без названия".

## 2. Файл: `components/ExerciseWorkoutCard.js`

### Местоположение 3: Заглушка для упражнения без названия
```javascript
// Строка ~7 в функции ExerciseCard
if (!exercise.name) {
  return (
    <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 mb-4">
      <div className="text-center">
        <div className="icon-alert-circle text-3xl text-red-500 mb-3"></div>
        <h4 className="text-lg font-semibold text-red-800 mb-2">
          Упражнение #{exerciseIndex}
        </h4>
        <p className="text-red-600">
          Название упражнения не указано. Обратитесь к тренеру.
        </p>
      </div>
    </div>
  );
}
```

**Контекст:** Отображается в режиме выполнения тренировки когда у упражнения отсутствует название.

## 3. Файл: `utils/storage.js`

### Местоположение 4: Fallback при загрузке программ из БД
```javascript
// Строка ~60 в функции getPrograms
const programs = dbPrograms.items.map(item => ({
  id: item.objectId,
  name: item.objectData.name || 'Программа без названия',  // <-- Здесь другой текст
  clientName: item.objectData.client_name || 'Без назначения',
  trainerId: item.objectData.trainer_id || '',
  trainerName: item.objectData.trainer_name || 'Неизвестный тренер',
  days: JSON.parse(item.objectData.days_data || '[]'),
  status: item.objectData.status || 'active',
  createdAt: item.createdAt || new Date().toISOString()
}));
```

**Примечание:** Здесь используется 'Программа без названия' для программ, не для упражнений.

## Причины появления "Упражнение без названия"

1. **Ошибка при сохранении/загрузке** - данные упражнения могут быть повреждены
2. **Проблема синхронизации** - локальные данные не совпадают с данными из БД  
3. **Ошибка в функции selectExercise** - название не передается правильно при выборе
4. **Пустые данные в библиотеке упражнений** - упражнение создано без названия

## Как диагностировать проблему

1. Открыть консоль браузера (F12)
2. Посмотреть логи при выборе упражнения (есть console.log в selectExercise)
3. Проверить данные в localStorage: `localStorage.getItem('fitpro_exercises')`
4. Проверить структуру данных программы: `localStorage.getItem('fitpro_programs')`

## Места для дебага

- `components/ProgramCreator.js` строка ~193: `console.log('Selecting exercise:', selectedExercise.name)`
- `components/ProgramCreator.js` строка ~213: `console.log('Exercise name after update:', exercise.name)`