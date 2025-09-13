function ProgramPreviewModal({ isOpen, onClose, program }) {
  if (!isOpen || !program) return null;

  const programData = program.objectData || program;
  const days = programData.days || program.days || [];

  const getSectionName = (section) => {
    switch (section) {
      case 'warmup': return 'Разминка';
      case 'main': return 'Основная часть';
      case 'cooldown': return 'Заминка';
      default: return 'Упражнения';
    }
  };

  const getExerciseTypeIcon = (type) => {
    return type === 'cardio' ? 'heart' : 'dumbbell';
  };

  const getExerciseTypeLabel = (type) => {
    return type === 'cardio' ? 'Кардио' : 'Силовое';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Заголовок модального окна */}
        <div className="bg-gradient-to-r from-[var(--primary-color)] to-[var(--accent-color)] text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">{programData.name || program.name}</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="opacity-80">Клиент: </span>
                  <span className="font-medium">
                    {programData.clientName || programData.client_name || program.clientName || 'Без назначения'}
                  </span>
                </div>
                <div>
                  <span className="opacity-80">Тренер: </span>
                  <span className="font-medium">
                    {programData.trainerName || programData.trainer_name || program.trainerName || 'Не указан'}
                  </span>
                </div>
                <div>
                  <span className="opacity-80">Статус: </span>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    (programData.status || program.status) === 'active' ? 'bg-green-100 bg-opacity-20 text-green-200' :
                    (programData.status || program.status) === 'completed' ? 'bg-blue-100 bg-opacity-20 text-blue-200' :
                    'bg-yellow-100 bg-opacity-20 text-yellow-200'
                  }`}>
                    {(programData.status || program.status) === 'active' ? 'Активна' :
                     (programData.status || program.status) === 'completed' ? 'Завершена' : 'Приостановлена'}
                  </span>
                </div>
                <div>
                  <span className="opacity-80">Дней: </span>
                  <span className="font-medium">{days.length}</span>
                </div>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
            >
              <div className="icon-x text-xl"></div>
            </button>
          </div>
        </div>

        {/* Содержимое программы */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {days.length === 0 ? (
            <div className="text-center py-8">
              <div className="icon-calendar-x text-4xl text-gray-400 mb-3"></div>
              <p className="text-gray-600">В программе пока нет тренировочных дней</p>
            </div>
          ) : (
            <div className="space-y-6">
              {days.map((day, dayIndex) => {
                const dayExercises = day.exercises || [];
                const warmupExercises = day.warmup || dayExercises.filter(ex => ex.section === 'warmup');
                const mainExercises = day.main || dayExercises.filter(ex => ex.section === 'main') || dayExercises;
                const cooldownExercises = day.cooldown || dayExercises.filter(ex => ex.section === 'cooldown');
                
                const allExercises = [...warmupExercises, ...mainExercises, ...cooldownExercises];
                
                return (
                  <div key={day.id || dayIndex} className="border border-[var(--border-color)] rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-[var(--primary-color)] text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {dayIndex + 1}
                      </div>
                      <h3 className="text-lg font-semibold">{day.name || `День ${dayIndex + 1}`}</h3>
                      <span className="text-sm text-[var(--text-secondary)]">
                        ({allExercises.length} упражнений)
                      </span>
                    </div>

                    {allExercises.length === 0 ? (
                      <div className="text-center py-4 text-gray-500">
                        <div className="icon-alert-circle text-2xl mb-2"></div>
                        <p>В этом дне пока нет упражнений</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Разминка */}
                        {warmupExercises.length > 0 && (
                          <div>
                            <h4 className="font-medium text-[var(--text-primary)] mb-2 flex items-center gap-2">
                              <div className="icon-zap text-orange-500"></div>
                              {getSectionName('warmup')}
                            </h4>
                            <div className="grid gap-3">
                              {warmupExercises.map((exercise, exIndex) => (
                                <div key={exercise.id || exIndex} className="bg-orange-50 border-l-4 border-orange-400 p-3 rounded-r-lg">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <div className={`icon-${getExerciseTypeIcon(exercise.type)} text-lg text-orange-600`}></div>
                                      <div>
                                        <h5 className="font-medium">{exercise.name}</h5>
                                        <div className="text-sm text-gray-600">
                                          {exercise.sets && `${exercise.sets} подходов`}
                                          {exercise.reps && ` × ${exercise.reps}`}
                                          {exercise.weight && exercise.weight !== 'Собственный вес' && ` (${exercise.weight})`}
                                          {exercise.duration && ` - ${exercise.duration} мин`}
                                        </div>
                                      </div>
                                    </div>
                                    <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full">
                                      {getExerciseTypeLabel(exercise.type)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Основная часть */}
                        {mainExercises.length > 0 && (
                          <div>
                            <h4 className="font-medium text-[var(--text-primary)] mb-2 flex items-center gap-2">
                              <div className="icon-dumbbell text-[var(--primary-color)]"></div>
                              {getSectionName('main')}
                            </h4>
                            <div className="grid gap-3">
                              {mainExercises.map((exercise, exIndex) => (
                                <div key={exercise.id || exIndex} className="bg-blue-50 border-l-4 border-[var(--primary-color)] p-3 rounded-r-lg">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <div className={`icon-${getExerciseTypeIcon(exercise.type)} text-lg text-[var(--primary-color)]`}></div>
                                      <div>
                                        <h5 className="font-medium">{exercise.name}</h5>
                                        <div className="text-sm text-gray-600">
                                          {exercise.sets && `${exercise.sets} подходов`}
                                          {exercise.reps && ` × ${exercise.reps}`}
                                          {exercise.weight && exercise.weight !== 'Собственный вес' && ` (${exercise.weight})`}
                                          {exercise.duration && ` - ${exercise.duration} мин`}
                                          {exercise.rest && ` | Отдых: ${exercise.rest}с`}
                                        </div>
                                        {exercise.instructions && (
                                          <p className="text-xs text-gray-500 mt-1">{exercise.instructions}</p>
                                        )}
                                      </div>
                                    </div>
                                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                                      {getExerciseTypeLabel(exercise.type)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Заминка */}
                        {cooldownExercises.length > 0 && (
                          <div>
                            <h4 className="font-medium text-[var(--text-primary)] mb-2 flex items-center gap-2">
                              <div className="icon-wind text-green-500"></div>
                              {getSectionName('cooldown')}
                            </h4>
                            <div className="grid gap-3">
                              {cooldownExercises.map((exercise, exIndex) => (
                                <div key={exercise.id || exIndex} className="bg-green-50 border-l-4 border-green-400 p-3 rounded-r-lg">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <div className={`icon-${getExerciseTypeIcon(exercise.type)} text-lg text-green-600`}></div>
                                      <div>
                                        <h5 className="font-medium">{exercise.name}</h5>
                                        <div className="text-sm text-gray-600">
                                          {exercise.sets && `${exercise.sets} подходов`}
                                          {exercise.reps && ` × ${exercise.reps}`}
                                          {exercise.duration && ` - ${exercise.duration} мин`}
                                        </div>
                                      </div>
                                    </div>
                                    <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                                      {getExerciseTypeLabel(exercise.type)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Нижняя панель */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-2xl">
          <div className="flex justify-end">
            <button 
              onClick={onClose}
              className="btn-secondary"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}