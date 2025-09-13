function ExerciseModal({ exercises, onSelect, onClose }) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedType, setSelectedType] = React.useState('all');

  try {
    // Безопасная обработка массива упражнений
    const safeExercises = exercises || [];
    
    const filteredExercises = safeExercises.filter(exercise => {
      if (!exercise) return false;
      
      const matchesSearch = !searchTerm || 
        (exercise.name && exercise.name.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesType = selectedType === 'all' || exercise.type === selectedType;
      
      return matchesSearch && matchesType;
    });

    const handleSelect = (exercise) => {
      if (exercise && onSelect && typeof onSelect === 'function') {
        onSelect(exercise);
      }
    };

    const handleClose = () => {
      if (onClose && typeof onClose === 'function') {
        onClose();
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex flex-col" style={{ overflow: 'hidden' }}>
        {/* Затемненная область - закрытие при клике */}
        <div 
          className="flex-1 cursor-pointer" 
          onClick={handleClose}
        ></div>
        
        {/* Модальное окно */}
        <div className="bg-white rounded-t-2xl sm:rounded-xl sm:mx-4 sm:mb-4 max-w-4xl sm:max-w-2xl w-full sm:w-auto flex flex-col max-h-[85vh] sm:max-h-[80vh]">
          {/* Заголовок - фиксированный */}
          <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[var(--border-color)] bg-white rounded-t-2xl sm:rounded-t-xl">
            <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
              Выберите упражнение
            </h3>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors touch-friendly"
            >
              <div className="icon-x text-lg sm:text-xl text-[var(--text-secondary)]"></div>
            </button>
          </div>

          {/* Фильтры - фиксированные */}
          <div className="p-4 sm:p-6 border-b border-[var(--border-color)] bg-white">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Поиск упражнений..."
                  className="input-field text-sm sm:text-base"
                />
              </div>
              
              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="input-field text-sm sm:text-base"
                >
                  <option value="all">Все типы</option>
                  <option value="strength">Силовые</option>
                  <option value="cardio">Кардио</option>
                </select>
              </div>
            </div>
          </div>

          {/* Список упражнений - прокручиваемый */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {filteredExercises.length > 0 ? (
              <div className="grid grid-cols-1 gap-2 sm:gap-3">
                {filteredExercises.map(exercise => (
                  <div
                    key={exercise.id}
                    onClick={() => handleSelect(exercise)}
                    className="p-3 sm:p-4 border border-[var(--border-color)] rounded-lg cursor-pointer hover:bg-gray-50 hover:border-[var(--accent-color)] transition-all touch-friendly"
                  >
                    <h4 className="font-medium text-sm sm:text-base text-[var(--text-primary)] mb-1 sm:mb-2">
                      {exercise.name || 'Упражнение без названия'}
                    </h4>
                    <span className={`status-badge text-xs ${exercise.type === 'strength' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                      {exercise.type === 'strength' ? 'Силовое' : 'Кардио'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                  Упражнения не найдены
                </p>
              </div>
            )}
          </div>
        </div>
        
        {/* Нижняя затемненная область для мобильных */}
        <div className="sm:hidden h-4"></div>
      </div>
    );
  } catch (error) {
    console.error('ExerciseModal component error:', error);
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl p-6 max-w-md w-full">
          <div className="text-center">
            <div className="text-red-600 mb-4">Ошибка загрузки</div>
            <button onClick={handleClose} className="btn-primary">
              Закрыть
            </button>
          </div>
        </div>
      </div>
    );
  }
}