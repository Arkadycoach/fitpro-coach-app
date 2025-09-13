function WorkoutComplete({ workoutData, onFinish, onBackToPrograms }) {
  try {
    const [rating, setRating] = React.useState(5);
    const [comment, setComment] = React.useState('');
    const [showStats, setShowStats] = React.useState(false);

    const formatDuration = (seconds) => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      
      if (hours > 0) {
        return `${hours}ч ${minutes}м`;
      }
      return `${minutes}м`;
    };

    const getExerciseCount = () => {
      return Object.keys(workoutData.exercises || {}).length;
    };

    const handleFinishWorkout = () => {
      if (onFinish) onFinish();
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-green-400 via-blue-500 to-purple-600 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Заголовок с анимацией */}
          <div className="bg-gradient-to-r from-green-500 to-blue-600 p-8 text-white text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-white opacity-10 animate-pulse"></div>
            <div className="relative z-10">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <div className="icon-trophy text-3xl text-yellow-500"></div>
              </div>
              <h2 className="text-2xl font-bold mb-2">Тренировка завершена!</h2>
              <p className="opacity-90">Отличная работа! Вы молодец!</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Статистика */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl">
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  {formatDuration(workoutData.duration || 0)}
                </div>
                <div className="text-sm text-gray-600">Время</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl">
                <div className="text-2xl font-bold text-green-600 mb-1">
                  {getExerciseCount()}
                </div>
                <div className="text-sm text-gray-600">Упражнений</div>
              </div>
            </div>





            {/* Кнопки действий */}
            <div className="space-y-3">
              <button
                onClick={handleFinishWorkout}
                className="w-full bg-gradient-to-r from-green-500 to-blue-600 text-white py-4 rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                <div className="icon-check text-xl mr-2"></div>
                Завершить
              </button>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={onBackToPrograms}
                  className="flex items-center justify-center py-3 px-4 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200"
                >
                  <div className="icon-list text-lg mr-2"></div>
                  Программы
                </button>
                
                <button
                  onClick={() => setShowStats(!showStats)}
                  className="flex items-center justify-center py-3 px-4 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200"
                >
                  <div className="icon-bar-chart text-lg mr-2"></div>
                  Статистика
                </button>
              </div>
            </div>

            {/* Детальная статистика */}
            {showStats && workoutData.exercises && (
              <div className="border-t pt-4 space-y-3">
                <h4 className="font-semibold text-gray-700">Выполненные упражнения:</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {Object.entries(workoutData.exercises).map(([key, data]) => (
                    <div key={key} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg text-sm">
                      <span className="font-medium">{data.exercise?.name || 'Упражнение'}</span>
                      <div className="icon-check text-green-500"></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('WorkoutComplete component error:', error);
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl p-8 text-center max-w-md w-full">
          <div className="icon-alert-circle text-4xl text-red-500 mb-4"></div>
          <h2 className="text-xl font-bold text-red-600 mb-4">Ошибка завершения</h2>
          <button onClick={onBackToPrograms} className="btn-workout-primary">
            Вернуться к программам
          </button>
        </div>
      </div>
    );
  }
}