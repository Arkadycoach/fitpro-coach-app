function ExerciseLibraryPanel({ exercises, onRefresh, onExerciseSelect, workoutDays, onDirectAdd }) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedType, setSelectedType] = React.useState('all');
  const [draggedExercise, setDraggedExercise] = React.useState(null);
  const [showQuickAdd, setShowQuickAdd] = React.useState(null);

  try {
    const safeExercises = exercises || [];
    
    const filteredExercises = safeExercises.filter(exercise => {
      if (!exercise) return false;
      
      const matchesSearch = !searchTerm || 
        (exercise.name && exercise.name.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesType = selectedType === 'all' || exercise.type === selectedType;
      
      return matchesSearch && matchesType;
    });

    const handleExerciseSelect = (exercise) => {
      if (exercise && onExerciseSelect && typeof onExerciseSelect === 'function') {
        onExerciseSelect(exercise);
      }
    };

    const handleDragStart = (e, exercise) => {
      setDraggedExercise(exercise);
      e.dataTransfer.setData('text/plain', JSON.stringify(exercise));
    };

    const handleDragEnd = () => {
      setDraggedExercise(null);
    };

    const toggleQuickAdd = (exerciseId) => {
      setShowQuickAdd(showQuickAdd === exerciseId ? null : exerciseId);
    };

    const handleQuickAdd = (exercise, dayIndex, section) => {
      if (onDirectAdd && typeof onDirectAdd === 'function') {
        onDirectAdd(exercise, dayIndex, section);
        setShowQuickAdd(null);
      }
    };

    const handleRefresh = () => {
      if (onRefresh && typeof onRefresh === 'function') {
        onRefresh();
      }
    };

    return (
      <div className="bg-white rounded-2xl shadow-xl border-2 border-[var(--border-color)] p-6 h-fit max-h-[calc(100vh-120px)] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-[var(--primary-color)] flex items-center gap-2">
            <div className="icon-library text-xl text-[var(--accent-color)]"></div>
            Библиотека упражнений
          </h3>
          <button
            onClick={handleRefresh}
            className="p-2 hover:bg-blue-50 hover:text-[var(--accent-color)] rounded-lg transition-colors"
            title="Обновить список"
          >
            <div className="icon-refresh-cw text-lg"></div>
          </button>
        </div>

        {/* Поиск и фильтры */}
        <div className="space-y-3 mb-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Поиск упражнений..."
            className="input-field text-sm"
          />
          
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="input-field text-sm"
          >
            <option value="all">Все типы</option>
            <option value="strength">Силовые</option>
            <option value="cardio">Кардио</option>
          </select>
        </div>

        {/* Список упражнений */}
        <div className="flex-1 overflow-y-auto space-y-1 sm:space-y-2 pr-2">
          {filteredExercises.length > 0 ? (
            filteredExercises.map(exercise => (
              <div key={exercise.id} className="relative">
                <div
                  draggable
                  onDragStart={(e) => handleDragStart(e, exercise)}
                  onDragEnd={handleDragEnd}
                  className="p-2 sm:p-3 border border-[var(--border-color)] rounded-lg cursor-move hover:bg-gray-50 hover:border-[var(--accent-color)] transition-all group touch-friendly"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-xs sm:text-sm text-[var(--text-primary)] mb-1 truncate">
                        {exercise.name || 'Упражнение без названия'}
                      </h4>
                      <span className={`status-badge text-xs ${exercise.type === 'strength' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {exercise.type === 'strength' ? 'Силовое' : 'Кардио'}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity ml-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleQuickAdd(exercise.id);
                        }}
                        className="p-1 hover:bg-blue-100 rounded text-blue-600 touch-friendly"
                        title="Быстрое добавление"
                      >
                        <div className="icon-plus text-sm"></div>
                      </button>
                      <div className="icon-grip-vertical text-xs text-gray-400 hidden sm:block" title="Перетащить"></div>
                    </div>
                  </div>
                </div>

                {/* Быстрое добавление */}
                {showQuickAdd === exercise.id && workoutDays && workoutDays.length > 0 && (
                  <div className="absolute z-10 mt-1 right-0 bg-white border border-[var(--border-color)] rounded-lg shadow-lg p-2 sm:p-3 w-56 sm:w-64">
                    <div className="text-xs font-medium text-[var(--text-primary)] mb-2">
                      Добавить в:
                    </div>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {workoutDays.map((day, dayIndex) => (
                        <div key={day.id || dayIndex} className="text-xs">
                          <div className="font-medium text-[var(--text-secondary)] mb-1 truncate">
                            {day.name}
                          </div>
                          <div className="flex gap-1 flex-wrap">
                            <button
                              onClick={() => handleQuickAdd(exercise, dayIndex, 'warmup')}
                              className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs hover:bg-yellow-200 touch-friendly"
                            >
                              Разминка
                            </button>
                            <button
                              onClick={() => handleQuickAdd(exercise, dayIndex, 'main')}
                              className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs hover:bg-blue-200 touch-friendly"
                            >
                              Основная
                            </button>
                            <button
                              onClick={() => handleQuickAdd(exercise, dayIndex, 'cooldown')}
                              className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs hover:bg-green-200 touch-friendly"
                            >
                              Заминка
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-xs sm:text-sm text-[var(--text-secondary)]">
              {safeExercises.length === 0 
                ? 'Упражнения не найдены'
                : 'Нет результатов по запросу'
              }
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
          <a
            href="exercise-library.html"
            className="flex items-center justify-center gap-3 w-full px-4 py-4 bg-gradient-to-r from-[var(--primary-color)] via-[var(--accent-color)] to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300 text-sm shadow-md"
          >
            <div className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <div className="icon-settings text-sm"></div>
            </div>
            Управление библиотекой
          </a>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ExerciseLibraryPanel component error:', error);
    return (
      <div className="card">
        <div className="text-center text-red-600">
          <div className="mb-2">Ошибка загрузки библиотеки</div>
          <button onClick={handleRefresh} className="btn-primary text-sm">
            Повторить
          </button>
        </div>
      </div>
    );
  }
}