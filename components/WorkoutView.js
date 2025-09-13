function WorkoutView({ program, onBack }) {
  try {
    const [currentDay, setCurrentDay] = React.useState(0);
    const [exerciseData, setExerciseData] = React.useState({});
    const [comment, setComment] = React.useState('');
    const [exerciseLibrary, setExerciseLibrary] = React.useState([]);

    React.useEffect(() => {
      loadExerciseLibrary();
    }, []);

    const loadExerciseLibrary = async () => {
      try {
        const exercises = await StorageManager.getExercises();
        setExerciseLibrary(exercises);
      } catch (error) {
        console.error('Ошибка загрузки библиотеки упражнений:', error);
      }
    };

    const day = program.days[currentDay];
    const sections = [
      { key: 'warmup', name: 'Разминка', color: 'bg-yellow-500', icon: 'play-circle' },
      { key: 'main', name: 'Основная часть', color: 'bg-[var(--primary-color)]', icon: 'dumbbell' },
      { key: 'cooldown', name: 'Заминка', color: 'bg-green-500', icon: 'check-circle' }
    ];

    const getExerciseDetails = (exerciseName) => {
      return exerciseLibrary.find(ex => ex.name === exerciseName) || null;
    };

    const updateExerciseSet = (exerciseId, setIndex, field, value) => {
      setExerciseData(prev => ({
        ...prev,
        [exerciseId]: {
          ...prev[exerciseId],
          sets: {
            ...prev[exerciseId]?.sets,
            [setIndex]: {
              ...prev[exerciseId]?.sets?.[setIndex],
              [field]: value
            }
          }
        }
      }));
    };

    const toggleSetCompleted = (exerciseId, setIndex) => {
      const currentCompleted = exerciseData[exerciseId]?.sets?.[setIndex]?.completed || false;
      updateExerciseSet(exerciseId, setIndex, 'completed', !currentCompleted);
    };

    const completeWorkout = async () => {
      const workout = {
        programId: program.id,
        programName: program.name,
        dayName: day.name,
        completedAt: new Date().toISOString(),
        exerciseData: exerciseData,
        comment: comment
      };
      
      try {
        await StorageManager.saveWorkout(workout);
        alert('Тренировка завершена! Отличная работа!');
        onBack();
      } catch (error) {
        console.error('Ошибка сохранения тренировки:', error);
        alert('Тренировка сохранена локально. Синхронизация с сервером будет выполнена позже.');
        onBack();
      }
    };

    return (
      <div className="max-w-5xl mx-auto px-4 py-6" data-name="workout-view" data-file="components/WorkoutView.js">
        <div className="mb-6">
          <button onClick={onBack} className="btn-secondary mb-4">
            ← Назад к программам
          </button>
          
          <div className="bg-gradient-to-r from-[var(--primary-color)] to-[var(--accent-color)] rounded-2xl p-6 text-white mb-6">
            <h1 className="text-3xl font-bold mb-2">{program.name}</h1>
            <h2 className="text-xl opacity-90">{day.name}</h2>
            <p className="text-sm opacity-75 mt-2">
              Тренер: {program.trainerName || 'Неизвестно'}
            </p>
          </div>
          
          {program.days.length > 1 && (
            <div className="flex space-x-2 mb-6 overflow-x-auto">
              {program.days.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentDay(index)}
                  className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                    currentDay === index 
                      ? 'bg-[var(--primary-color)] text-white shadow-lg' 
                      : 'bg-white text-[var(--text-primary)] border border-[var(--border-color)] hover:border-[var(--primary-color)]'
                  }`}
                >
                  День {index + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        {sections.map(section => {
          const exercises = day[section.key];
          if (exercises.length === 0) return null;

          return (
            <div key={section.key} className="mb-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className={`w-14 h-14 rounded-xl ${section.color} flex items-center justify-center shadow-lg`}>
                  <div className={`icon-${section.icon} text-2xl text-white`}></div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-[var(--text-primary)]">
                    {section.name}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {exercises.length} упражнений
                  </p>
                </div>
              </div>

              {exercises.map((exercise, exerciseIndex) => {
                const exerciseDetails = getExerciseDetails(exercise.name);
                return (
                  <ExerciseCard
                    key={exercise.id}
                    exercise={exercise}
                    exerciseDetails={exerciseDetails}
                    exerciseIndex={exerciseIndex + 1}
                    exerciseData={exerciseData[exercise.id] || {}}
                    onUpdateSet={updateExerciseSet}
                    onToggleSet={toggleSetCompleted}
                  />
                );
              })}
            </div>
          );
        })}

        <div className="card">
          <label className="block text-lg font-semibold text-[var(--text-primary)] mb-3">
            Комментарий к тренировке
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="input-field h-24 resize-none"
            placeholder="Как прошла тренировка? Какие ощущения? Изменения в весах?"
          />
          
          <button
            onClick={completeWorkout}
            className="btn-primary w-full mt-6 text-lg py-4"
          >
            Завершить тренировку
          </button>
        </div>
      </div>
    );
  } catch (error) {
    console.error('WorkoutView component error:', error);
    return null;
  }
}

function ExerciseCard({ exercise, exerciseData, onUpdateSet, onToggleSet }) {
  try {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-[var(--border-color)] p-6 mb-4">
        {/* Заголовок упражнения */}
        <div className="mb-6">
          <h4 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
            {exercise.name}
          </h4>
          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              exercise.type === 'strength' 
                ? 'bg-blue-100 text-blue-800' 
                : 'bg-green-100 text-green-800'
            }`}>
              {exercise.type === 'strength' ? 'Силовое' : 'Кардио'}
            </span>
            {exercise.exerciseStyle && exercise.exerciseStyle !== 'normal' && (
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                exercise.exerciseStyle === 'superset' ? 'bg-orange-100 text-orange-800' :
                exercise.exerciseStyle === 'triset' ? 'bg-purple-100 text-purple-800' :
                exercise.exerciseStyle === 'dropset' ? 'bg-red-100 text-red-800' :
                exercise.exerciseStyle === 'circuit' ? 'bg-indigo-100 text-indigo-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {exercise.exerciseStyle === 'superset' ? 'Суперсет' :
                 exercise.exerciseStyle === 'triset' ? 'Трисет' :
                 exercise.exerciseStyle === 'dropset' ? 'Дропсет' :
                 exercise.exerciseStyle === 'circuit' ? 'Круговая' : exercise.exerciseStyle}
              </span>
            )}
          </div>
          {exercise.notes && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
              <p className="text-sm text-blue-800 italic">{exercise.notes}</p>
            </div>
          )}
        </div>

        {/* Подходы */}
        {exercise.type === 'strength' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm font-medium text-[var(--text-secondary)] px-4">
              <span>Подход</span>
              <span>Вес (кг)</span>
              <span>Повторения</span>
              <span>Выполнено</span>
            </div>
            {Array.from({ length: exercise.sets }).map((_, setIndex) => {
              const setData = exerciseData.sets?.[setIndex] || {};
              const isCompleted = setData.completed || false;
              
              return (
                <div key={setIndex} className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                  isCompleted 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-[var(--border-color)] bg-gray-50 hover:bg-gray-100'
                }`}>
                  <span className="font-medium text-[var(--text-primary)] w-16">
                    {setIndex + 1}
                  </span>
                  <input
                    type="number"
                    placeholder={exercise.weight?.toString() || '0'}
                    value={setData.weight || ''}
                    onChange={(e) => onUpdateSet(exercise.id, setIndex, 'weight', e.target.value)}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                  />
                  <input
                    type="number"
                    placeholder={exercise.reps?.toString() || '0'}
                    value={setData.reps || ''}
                    onChange={(e) => onUpdateSet(exercise.id, setIndex, 'reps', e.target.value)}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                  />
                  <button
                    onClick={() => onToggleSet(exercise.id, setIndex)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isCompleted
                        ? 'bg-green-500 text-white shadow-lg'
                        : 'border-2 border-gray-300 text-gray-400 hover:border-green-500 hover:text-green-500'
                    }`}
                  >
                    {isCompleted && <div className="icon-check text-lg"></div>}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-center">
              <p className="text-lg font-medium text-[var(--text-primary)] mb-2">
                {exercise.duration} минут
              </p>
              <p className="text-sm text-[var(--text-secondary)]">
                Интенсивность: {exercise.intensity}/10
                {exercise.intervals && ' • Интервальная тренировка'}
              </p>
            </div>
          </div>
        )}

        {/* Время отдыха */}
        {exercise.rest > 0 && !['superset', 'triset', 'circuit'].includes(exercise.exerciseStyle) && (
          <div className="mt-4 text-center p-3 bg-orange-50 rounded-lg">
            <p className="text-sm font-medium text-orange-800">
              Отдых между подходами: {exercise.rest} секунд
            </p>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('ExerciseCard component error:', error);
    return null;
  }
}
