function ExerciseDemoApp() {
  try {
    // Примерные данные упражнения
    const exerciseData = {
      id: 'demo-1',
      name: 'Приседания со штангой',
      type: 'strength',
      description: 'Базовое упражнение для развития мышц ног и ягодиц. Одно из самых эффективных упражнений для увеличения общей силы и мышечной массы нижней части тела.',
      technique: `1. Встаньте прямо, штанга лежит на верхней части трапециевидных мышц
2. Ноги поставьте на ширину плеч, носки слегка развернуты наружу
3. Медленно опуститесь вниз, отводя таз назад и сгибая колени
4. Опускайтесь до параллели бедер с полом
5. Мощно поднимитесь вверх, отталкиваясь пятками от пола
6. Держите спину прямой на протяжении всего движения`,
      videoUrl: 'https://www.youtube.com/watch?v=ultWZbUMPL8',
      sets: 4,
      reps: 8,
      weight: 80,
      rest: 120,
      notes: 'Следите за техникой! Не допускайте сведения коленей внутрь. Если болит спина, уменьшите вес.',
      targetMuscles: ['Квадрицепсы', 'Ягодичные', 'Икроножные', 'Кор'],
      difficulty: 'Средний',
      equipment: 'Штанга, стойка для приседаний'
    };

    return (
      <div className="min-h-screen bg-[var(--bg-light)] py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
              Демонстрация карточки упражнения
            </h1>
            <p className="text-[var(--text-secondary)]">
              Полная карточка упражнения с описанием, техникой и встроенным видео
            </p>
            <button
              onClick={() => window.location.href = 'index.html'}
              className="btn-secondary mt-4"
            >
              ← Назад к главной
            </button>
          </div>
          
          <ComprehensiveExerciseCard exercise={exerciseData} />
        </div>
      </div>
    );
  } catch (error) {
    console.error('ExerciseDemoApp error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<ExerciseDemoApp />);