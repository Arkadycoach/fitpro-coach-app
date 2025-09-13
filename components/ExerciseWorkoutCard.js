function ExerciseCard({ exercise, exerciseDetails, exerciseIndex, exerciseData, onUpdateSet, onToggleSet }) {
  try {
    // ПРИНУДИТЕЛЬНОЕ ОБНОВЛЕНИЕ ФАЙЛА - 2024-12-19 17:00
    console.log('🚀 ExerciseCard ОБНОВЛЕН! Время: 17:00');
    
    const [showTechnique, setShowTechnique] = React.useState(false);
    const [customRestTime, setCustomRestTime] = React.useState(exercise.rest || 60);

    if (!exercise.name) {
      return (
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6 mb-4">
          <div className="text-center">
            <div className="icon-alert-triangle text-3xl text-yellow-500 mb-3"></div>
            <h4 className="text-lg font-semibold text-yellow-800 mb-2">
              Упражнение #{exerciseIndex + 1}
            </h4>
            <p className="text-yellow-700 mb-3">Название упражнения не указано</p>
          </div>
        </div>
      );
    }

    const completedSets = exerciseData?.sets ? Object.values(exerciseData.sets).filter(set => set.completed).length : 0;
    const totalSets = exercise.sets || 3;

    const handleVideoClick = () => {
      const videoUrl = exercise.videoUrl || exerciseDetails?.videoUrl || exerciseDetails?.video;
      if (videoUrl) {
        window.open(videoUrl, '_blank');
      } else {
        alert('Видео для этого упражнения пока недоступно');
      }
    };

    return (
      <div className="exercise-card bg-white rounded-xl shadow-md border border-[var(--border-color)] p-6 mb-4" data-name="exercise-card" data-file="components/ExerciseCard.js">
        {/* ПРИНУДИТЕЛЬНЫЙ ТЕСТ - ДОЛЖЕН БЫТЬ ВИДЕН */}
        <div className="bg-red-500 border-4 border-red-700 rounded-lg p-4 mb-4">
          <div className="text-center">
            <div className="text-xl font-bold text-white mb-3">
              🚨 ТЕСТ: Файл обновился! Время: 17:00
            </div>
            <div className="text-sm text-red-100">
              ⚠️ Если вы НЕ видите этот красный блок, значит файл не обновился!
            </div>
          </div>
        </div>
        <div className="flex items-start gap-4 mb-4">
          <div className="w-16 h-16 rounded-lg bg-[var(--secondary-color)] flex items-center justify-center">
            <div className="icon-activity text-2xl text-[var(--primary-color)]"></div>
          </div>
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{exercise.name}</h2>
              <div className="flex gap-2">
                <button
                  onClick={handleVideoClick}
                  className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200 transition-colors"
                >
                  <div className="icon-play text-lg"></div>
                  Видео
                </button>
                <button
                  onClick={() => setShowTechnique(!showTechnique)}
                  className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 transition-colors"
                >
                  <div className="icon-info text-lg"></div>
                  Техника
                </button>
              </div>
            </div>
            
            <p className="text-[var(--text-secondary)] text-sm mb-2">{exercise.description || 'Описание упражнения'}</p>
            
            <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)] mb-3">
              <span className="flex items-center gap-1">
                <div className="icon-target text-lg"></div>
                {completedSets}/{totalSets} подходов
              </span>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <div className="icon-clock text-lg"></div>
                  Отдых:
                </span>
                <input
                  type="number"
                  value={customRestTime}
                  onChange={(e) => setCustomRestTime(parseInt(e.target.value) || 60)}
                  className="w-12 px-1 py-0.5 text-sm border border-gray-300 rounded focus:outline-none focus:border-[var(--primary-color)]"
                  min="30"
                  max="300"
                />
                <span>с</span>
              </div>
            </div>
          </div>
        </div>

        {showTechnique && (
          <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <div className="icon-book-open text-lg"></div>
              Техника выполнения
            </h4>
            <div className="text-sm text-blue-700 space-y-2">
              {(exercise.technique || exerciseDetails?.technique || 'Информация о технике выполнения временно недоступна').split('\n').map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <h3 className="font-medium text-[var(--text-primary)] mb-3">Подходы:</h3>
          {Array.from({ length: totalSets }, (_, index) => {
            const setNumber = index + 1;
            const setData = exerciseData?.sets?.[index] || {};
            const isCompleted = setData.completed || false;
            
            return (
              <div key={setNumber} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-3 mb-2">
                <div className="flex items-center gap-4 flex-1">
                  <span className="font-medium text-gray-700 w-20">Подход {setNumber}</span>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Вес:</span>
                    <input
                      type="number"
                      value={setData.weight || ''}
                      onChange={(e) => onUpdateSet(exercise.id, index, 'weight', e.target.value)}
                      className="w-16 px-2 py-1 text-center border border-gray-300 rounded text-sm focus:outline-none focus:border-[var(--primary-color)]"
                      placeholder={exercise.weight?.toString() || '0'}
                    />
                    <span className="text-xs text-gray-500">кг</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Повторы:</span>
                    <input
                      type="number"
                      value={setData.reps || ''}
                      onChange={(e) => onUpdateSet(exercise.id, index, 'reps', e.target.value)}
                      className="w-16 px-2 py-1 text-center border border-gray-300 rounded text-sm focus:outline-none focus:border-[var(--primary-color)]"
                      placeholder={exercise.reps?.toString() || '0'}
                    />
                  </div>
                </div>
                
                <button
                  onClick={() => onToggleSet(exercise.id, index)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isCompleted 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                  }`}
                >
                  {isCompleted && <div className="icon-check text-sm"></div>}
                </button>
              </div>
            );
          })}
        </div>

        {exercise.notes && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-start gap-2">
              <div className="icon-info text-lg text-[var(--primary-color)] mt-0.5"></div>
              <p className="text-sm text-[var(--text-primary)]">{exercise.notes}</p>
            </div>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('ExerciseCard component error:', error);
    return null;
  }
}

window.ExerciseCard = ExerciseCard;