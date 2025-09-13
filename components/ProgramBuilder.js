function ProgramBuilder({
  programName,
  setProgramName,
  clientName,
  setClientName,
  weeks,
  setWeeks,
  daysPerWeek,
  setDaysPerWeek,
  workoutDays,
  onAddDay,
  onAddExercise,
  onUpdateExercise,
  onRemoveExercise,
  onSaveProgram,
  onSaveAsTemplate,
  onOpenExerciseModal,
  generateDaysForWeeks,
  isEditing = false,
  exerciseLibrary = [],
  onRefreshLibrary,
  onExerciseSelect,
  onDirectAdd
}) {
  // Состояние для сворачивания/разворачивания дней
  const [collapsedDays, setCollapsedDays] = React.useState(new Set());

  // Функция для переключения сворачивания дня
  const toggleDayCollapse = (dayIndex) => {
    setCollapsedDays(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dayIndex)) {
        newSet.delete(dayIndex);
      } else {
        newSet.add(dayIndex);
      }
      return newSet;
    });
  };
  try {
    const exerciseSections = [
      { key: 'warmup', name: 'Разминка', icon: 'zap' },
      { key: 'main', name: 'Основная часть', icon: 'dumbbell' },
      { key: 'cooldown', name: 'Заминка', icon: 'wind' }
    ];

    const workoutDaysWithIndex = workoutDays.map((day, index) => ({
      ...day,
      index
    }));

    return (
      <div className="space-y-6">
        {/* Основная информация о программе */}
        <div className="bg-gradient-to-r from-white to-blue-50 rounded-2xl shadow-xl border-2 border-[var(--border-color)] p-6 lg:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Название программы
              </label>
              <input
                type="text"
                value={programName}
                onChange={(e) => setProgramName(e.target.value)}
                placeholder="Введите название программы"
                className="input-field"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Клиент (необязательно)
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Имя клиента"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Количество недель
              </label>
              <select
                value={weeks}
                onChange={(e) => {
                  const newWeeks = parseInt(e.target.value);
                  setWeeks(newWeeks);
                  generateDaysForWeeks(newWeeks, daysPerWeek);
                }}
                className="input-field"
              >
                {[1,2,3,4,6,8,12].map(w => (
                  <option key={w} value={w}>{w} нед.</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Дней в неделю
              </label>
              <select
                value={daysPerWeek}
                onChange={(e) => {
                  const newDays = parseInt(e.target.value);
                  setDaysPerWeek(newDays);
                  generateDaysForWeeks(weeks, newDays);
                }}
                className="input-field"
              >
                {[2,3,4,5,6,7].map(d => (
                  <option key={d} value={d}>{d} дня</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-6">
            <button onClick={onSaveProgram} className="btn-primary">
              <div className="icon-save text-lg mr-2"></div>
              {isEditing ? 'Обновить программу' : 'Сохранить программу'}
            </button>
            <button onClick={onSaveAsTemplate} className="btn-secondary">
              <div className="icon-bookmark text-lg mr-2"></div>
              Сохранить как шаблон
            </button>
          </div>
        </div>

        {/* Дни тренировок и панель библиотеки упражнений */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Дни тренировок - левая колонка (8 из 12) */}
          <div className="lg:col-span-8 space-y-6">
            {workoutDaysWithIndex.map((day, dayIdx) => {
              const isCollapsed = collapsedDays.has(dayIdx);
              return (
                <div key={`day-${day.id}-${dayIdx}`} className="card">
                  <div 
                    className="flex items-center justify-between mb-4 cursor-pointer hover:bg-gray-50 -mx-2 px-2 py-2 rounded-lg transition-colors"
                    onClick={() => toggleDayCollapse(dayIdx)}
                  >
                    <h3 className="text-xl font-semibold text-[var(--text-primary)] flex items-center gap-2">
                      <div className="icon-calendar text-lg text-[var(--accent-color)]"></div>
                      {day.name}
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-[var(--text-secondary)]">
                        Упражнений: {day.exercises?.length || 0}
                      </span>
                      <div className={`text-lg text-[var(--text-secondary)] transition-transform duration-200 ${isCollapsed ? 'rotate-180' : ''}`}>
                        <div className="icon-chevron-up"></div>
                      </div>
                    </div>
                  </div>

                  <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'max-h-0 opacity-0' : 'max-h-[2000px] opacity-100'}`}>
                    <div className="space-y-4">
                      {exerciseSections.map((section, sectionIdx) => {
                        const sectionExercises = day.exercises?.filter(ex => ex.section === section.key) || [];
                    
                    const handleDrop = (e) => {
                      e.preventDefault();
                      const exerciseData = e.dataTransfer.getData('text/plain');
                      if (exerciseData) {
                        try {
                          const exercise = JSON.parse(exerciseData);
                          onAddExercise(day.index, section.key, exercise);
                        } catch (error) {
                          console.error('Ошибка при добавлении упражнения:', error);
                        }
                      }
                    };

                    const handleDragOver = (e) => {
                      e.preventDefault();
                    };

                    return (
                      <div 
                        key={`section-${day.id}-${section.key}-${sectionIdx}`} 
                        className="border border-[var(--border-color)] rounded-lg p-4"
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <div className={`icon-${section.icon} text-lg text-[var(--accent-color)] mr-2`}></div>
                            <h4 className="font-medium text-[var(--text-primary)]">{section.name}</h4>
                          </div>
                          <button
                            onClick={() => onOpenExerciseModal(day.index, section.key)}
                            className="btn-primary text-xs sm:text-sm"
                          >
                            <div className="icon-plus text-sm mr-1"></div>
                            Добавить
                          </button>
                        </div>

                        <div className="space-y-2">
                          {sectionExercises.map((exercise, exerciseIdx) => (
                            <ExerciseItem
                              key={`exercise-${exercise.id}-${day.id}-${section.key}-${exerciseIdx}`}
                              exercise={exercise}
                              dayIndex={day.index}
                              onUpdate={onUpdateExercise}
                              onRemove={onRemoveExercise}
                            />
                          ))}
                          
                          {sectionExercises.length === 0 && (
                            <div className="text-center text-[var(--text-secondary)] py-8 text-sm border-2 border-dashed border-gray-300 rounded-lg">
                              <div className="icon-move text-2xl text-gray-300 mb-2"></div>
                              <div>Перетащите упражнения сюда</div>
                              <div className="text-xs mt-1">или нажмите "Добавить"</div>
                            </div>
                          )}
                        </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          {/* Панель библиотеки упражнений - правая колонка (4 из 12) */}
          <div className="lg:col-span-4 order-first lg:order-last">
            <div className="lg:sticky lg:top-6">
              <ExerciseLibraryPanel 
                exercises={exerciseLibrary}
                onRefresh={onRefreshLibrary}
                onExerciseSelect={onExerciseSelect}
                workoutDays={workoutDays}
                onDirectAdd={onDirectAdd}
              />
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ProgramBuilder component error:', error);
    return (
      <div className="card text-center">
        <div className="text-red-600 mb-2">Ошибка загрузки конструктора программ</div>
        <button 
          onClick={() => window.location.reload()} 
          className="btn-primary"
        >
          Перезагрузить страницу
        </button>
      </div>
    );
  }
}