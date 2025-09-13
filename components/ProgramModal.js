function ProgramModal({ program, onClose, onStartWorkout }) {
  try {
    const programData = program.objectData || program;
    const days = programData.days || [];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={onClose}>
        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <div className="p-6 border-b border-[var(--border-color)]">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">{programData.name}</h2>
                <p className="text-[var(--text-secondary)]">Тренер: {programData.trainerName}</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
                <div className="icon-x text-xl text-[var(--text-secondary)]"></div>
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <p className="text-[var(--text-primary)] mb-4">{programData.description}</p>
              <div className="flex items-center space-x-6 text-sm text-[var(--text-secondary)]">
                <div className="flex items-center space-x-1">
                  <div className="icon-calendar text-base"></div>
                  <span>{programData.totalDays} дней</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="icon-dumbbell text-base"></div>
                  <span>{programData.exerciseCount} упражнений</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">Дни тренировок</h3>
              {days.map((day, dayIndex) => (
                <div key={dayIndex} className="border border-[var(--border-color)] rounded-xl p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-semibold text-[var(--text-primary)]">{day.name}</h4>
                    <button 
                      onClick={() => onStartWorkout(dayIndex)}
                      className="btn-primary text-sm py-2 px-4"
                    >
                      Начать тренировку
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(day.exercises || []).map((exercise, exerciseIndex) => (
                      <div key={exerciseIndex} className="flex justify-between items-center text-sm">
                        <span className="text-[var(--text-primary)]">{exercise.name}</span>
                        <span className="text-[var(--text-secondary)]">
                          {exercise.sets} × {exercise.reps}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 border-t border-[var(--border-color)]">
            <div className="flex space-x-3">
              <button onClick={onClose} className="btn-secondary flex-1">Закрыть</button>
              <button 
                onClick={() => onStartWorkout(0)} 
                className="btn-primary flex-1"
              >
                Начать первую тренировку
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ProgramModal component error:', error);
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl p-6 max-w-md">
          <div className="text-center">
            <div className="icon-alert-circle text-4xl text-red-500 mb-4"></div>
            <p className="text-red-600 mb-4">Ошибка отображения программы</p>
            <button onClick={onClose} className="btn-primary">Закрыть</button>
          </div>
        </div>
      </div>
    );
  }
}