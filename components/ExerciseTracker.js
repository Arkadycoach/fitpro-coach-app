function ExerciseTracker({ exercise, exerciseNumber, onComplete, onSetComplete }) {
  try {
    // ПРИНУДИТЕЛЬНОЕ ОБНОВЛЕНИЕ ФАЙЛА - 2024-12-19 15:30
    const [sets, setSets] = React.useState([]);
    const [currentSet, setCurrentSet] = React.useState(0);
    const [isCompleted, setIsCompleted] = React.useState(false);
    const [showTechnique, setShowTechnique] = React.useState(false);
    const [showVideo, setShowVideo] = React.useState(false);

    // Отладочная информация
    console.log('ExerciseTracker DEBUG:', {
      exerciseName: exercise.name,
      hasInstructions: !!exercise.instructions,
      hasVideoUrl: !!exercise.videoUrl,
      videoUrl: exercise.videoUrl,
      instructions: exercise.instructions
    });

    React.useEffect(() => {
      if (exercise.type === 'strength') {
        const initialSets = Array.from({ length: exercise.sets || 3 }, (_, i) => ({
          id: i,
          weight: exercise.weight || 0,
          reps: exercise.reps || 0,
          actualWeight: '',
          actualReps: '',
          completed: false,
          rating: 5 // 1-10 шкала сложности
        }));
        setSets(initialSets);
      }
    }, [exercise]);

    const updateSet = (setIndex, field, value) => {
      setSets(prev => prev.map((set, i) => 
        i === setIndex ? { ...set, [field]: value } : set
      ));
    };

    const completeSet = (setIndex) => {
      const updatedSets = [...sets];
      updatedSets[setIndex].completed = true;
      setSets(updatedSets);
      
      if (onSetComplete) onSetComplete(setIndex, updatedSets[setIndex]);
      
      // Переходим к следующему подходу
      if (setIndex < sets.length - 1) {
        setCurrentSet(setIndex + 1);
        // Таймер отдыха будет запущен автоматически в WorkoutSession
      } else {
        // Все подходы выполнены
        setIsCompleted(true);
        if (onComplete) onComplete(exercise, updatedSets);
      }
    };

    const getCompletedSetsCount = () => sets.filter(set => set.completed).length;

    if (exercise.type === 'cardio') {
      return (
        <div className="exercise-card" data-name="cardio-exercise" data-file="components/ExerciseTracker.js">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-1">
                {exercise.name}
              </h3>
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                Кардио • {exercise.duration} мин
              </span>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-[var(--accent-color)]">
                #{exerciseNumber}
              </div>
            </div>
          </div>

          {/* Кнопки техники и видео для кардио - ОБНОВЛЕНО 2024-12-19 */}
          <div className="flex space-x-3 mb-6">
            <button
              onClick={() => {
                console.log('Кнопка Техника выполнения нажата!');
                setShowTechnique(true);
              }}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center justify-center"
            >
              <div className="icon-book-open text-lg mr-2"></div>
              Техника выполнения
            </button>
            <button
              onClick={() => {
                console.log('Кнопка Видео нажата!');
                setShowVideo(true);
              }}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-medium hover:from-red-600 hover:to-red-700 transition-all duration-200 flex items-center justify-center"
            >
              <div className="icon-play text-lg mr-2"></div>
              Видео
            </button>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-6 text-center">
            <div className="text-4xl font-bold text-[var(--text-primary)] mb-2">
              {exercise.duration} минут
            </div>
            <p className="text-[var(--text-secondary)] mb-4">
              Интенсивность: {exercise.intensity}/10
            </p>
            
            {!isCompleted ? (
              <button 
                onClick={() => {
                  setIsCompleted(true);
                  if (onComplete) onComplete(exercise, { duration: exercise.duration });
                }}
                className="btn-workout-primary"
              >
                <div className="icon-check text-xl mr-2"></div>
                Упражнение выполнено
              </button>
            ) : (
              <div className="text-[var(--success-color)] font-semibold text-lg">
                <div className="icon-check-circle text-2xl mr-2"></div>
                Выполнено!
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="exercise-card" data-name="strength-exercise" data-file="components/ExerciseTracker.js">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
              {exercise.name}
            </h3>
            <div className="flex items-center space-x-3">
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                Силовое
              </span>
              <span className="text-[var(--text-secondary)] text-sm">
                {getCompletedSetsCount()}/{sets.length} подходов
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-[var(--accent-color)]">
              #{exerciseNumber}
            </div>
            <div className="w-16 h-2 bg-gray-200 rounded-full mt-2">
              <div 
                className="h-full bg-[var(--success-color)] rounded-full transition-all duration-300"
                style={{ width: `${(getCompletedSetsCount() / sets.length) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Кнопки техники и видео - ОБНОВЛЕНО 2024-12-19 */}
        <div className="flex space-x-3 mb-6">
          <button
            onClick={() => {
              console.log('Кнопка Техника выполнения нажата!');
              setShowTechnique(true);
            }}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center justify-center"
          >
            <div className="icon-book-open text-lg mr-2"></div>
            Техника выполнения
          </button>
          <button
            onClick={() => {
              console.log('Кнопка Видео нажата!');
              setShowVideo(true);
            }}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-medium hover:from-red-600 hover:to-red-700 transition-all duration-200 flex items-center justify-center"
          >
            <div className="icon-play text-lg mr-2"></div>
            Видео
          </button>
        </div>

        {/* Параметры упражнения в одну строку */}
        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Подходы</div>
              <div className="font-semibold text-lg text-[var(--text-primary)]">{exercise.sets || 3}</div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Повторения</div>
              <div className="font-semibold text-lg text-[var(--text-primary)]">{exercise.reps || '8-12'}</div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Отдых (сек)</div>
              <div className="font-semibold text-lg text-[var(--text-primary)]">{exercise.rest || 60}</div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Вес</div>
              <div className="font-semibold text-lg text-[var(--text-primary)]">{exercise.weight || 'Собственный вес'}</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {sets.map((set, index) => (
            <div 
              key={set.id}
              className={`p-4 rounded-2xl border-2 transition-all duration-300 ${
                set.completed 
                  ? 'border-[var(--success-color)] bg-green-50' 
                  : index === currentSet
                  ? 'border-[var(--accent-color)] bg-blue-50 shadow-lg scale-105'
                  : 'border-[var(--border-color)] bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                    set.completed ? 'bg-[var(--success-color)] text-white' : 'bg-gray-200 text-[var(--text-secondary)]'
                  }`}>
                    {set.completed ? <div className="icon-check"></div> : index + 1}
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Вес (кг)</div>
                      <input
                        type="number"
                        placeholder={set.weight.toString()}
                        value={set.actualWeight}
                        onChange={(e) => updateSet(index, 'actualWeight', e.target.value)}
                        className="set-input"
                        disabled={set.completed}
                      />
                    </div>
                    
                    <div className="text-center">
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Повторы</div>
                      <input
                        type="number"
                        placeholder={set.reps.toString()}
                        value={set.actualReps}
                        onChange={(e) => updateSet(index, 'actualReps', e.target.value)}
                        className="set-input"
                        disabled={set.completed}
                      />
                    </div>
                  </div>
                </div>

                {!set.completed && index === currentSet && (
                  <button
                    onClick={() => completeSet(index)}
                    className="bg-[var(--success-color)] text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-600 transform hover:scale-105 transition-all duration-200"
                  >
                    <div className="icon-check text-lg mr-2"></div>
                    Готово
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {isCompleted && (
          <div className="mt-6 text-center p-4 bg-gradient-to-r from-green-100 to-blue-100 rounded-2xl">
            <div className="text-[var(--success-color)] font-bold text-xl mb-2">
              <div className="icon-check-circle text-3xl mb-2"></div>
              Упражнение выполнено!
            </div>
            <p className="text-[var(--text-secondary)]">Отличная работа! Переходите к следующему упражнению.</p>
          </div>
        )}

        {/* Модальное окно техники выполнения */}
        {showTechnique && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-2xl font-bold text-[var(--text-primary)]">
                    Техника выполнения: {exercise.name}
                  </h3>
                  <button
                    onClick={() => setShowTechnique(false)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    <div className="icon-x"></div>
                  </button>
                </div>
                
                <div className="space-y-4">
                  {exercise.instructions ? (
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Инструкции:</h4>
                      <p className="text-[var(--text-secondary)] leading-relaxed">
                        {exercise.instructions}
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="icon-info text-4xl text-gray-400 mb-4"></div>
                      <p className="text-[var(--text-secondary)]">Инструкции для этого упражнения пока не добавлены</p>
                    </div>
                  )}
                  
                  {exercise.notes && (
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Дополнительные заметки:</h4>
                      <p className="text-[var(--text-secondary)] leading-relaxed">
                        {exercise.notes}
                      </p>
                    </div>
                  )}

                  {exercise.muscleGroups && exercise.muscleGroups.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Рабочие мышцы:</h4>
                      <div className="flex flex-wrap gap-2">
                        {exercise.muscleGroups.map((muscle, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                            {muscle}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {exercise.equipment && (
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Оборудование:</h4>
                      <p className="text-[var(--text-secondary)]">{exercise.equipment}</p>
                    </div>
                  )}

                  {exercise.difficulty && (
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Сложность:</h4>
                      <div className="flex items-center">
                        <div className="flex space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <div
                              key={star}
                              className={`text-lg ${
                                star <= (exercise.difficulty === 'beginner' ? 2 : 
                                        exercise.difficulty === 'intermediate' ? 3 : 5)
                                  ? 'text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            >
                              ★
                            </div>
                          ))}
                        </div>
                        <span className="ml-2 text-[var(--text-secondary)] capitalize">
                          {exercise.difficulty === 'beginner' ? 'Начинающий' :
                           exercise.difficulty === 'intermediate' ? 'Средний' : 'Продвинутый'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Модальное окно видео */}
        {showVideo && exercise.videoUrl && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-2xl font-bold text-[var(--text-primary)]">
                    Видео: {exercise.name}
                  </h3>
                  <button
                    onClick={() => setShowVideo(false)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    <div className="icon-x"></div>
                  </button>
                </div>
                
                {exercise.videoUrl ? (
                  <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden">
                    <iframe
                      src={`${exercise.videoUrl}&autoplay=1&modestbranding=1&rel=0&fs=1&cc_load_policy=0&iv_load_policy=3&showinfo=0`}
                      className="w-full h-full"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      title={`Видео упражнения ${exercise.name}`}
                    ></iframe>
                  </div>
                ) : (
                  <div className="aspect-video bg-gray-100 rounded-xl flex items-center justify-center">
                    <div className="text-center">
                      <div className="icon-video text-6xl text-gray-400 mb-4"></div>
                      <p className="text-[var(--text-secondary)] text-lg">Видео для этого упражнения пока не добавлено</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('ExerciseTracker component error:', error);
    return null;
  }
}