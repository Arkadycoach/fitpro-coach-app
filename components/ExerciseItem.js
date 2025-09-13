function ExerciseItem({ exercise, dayIndex, onUpdate, onRemove }) {
  try {
    if (!exercise) {
      return null;
    }

    const handleFieldUpdate = (field, value) => {
      if (onUpdate && typeof onUpdate === 'function') {
        onUpdate(dayIndex, exercise.id, field, value);
      }
    };

    const handleRemove = () => {
      if (onRemove && typeof onRemove === 'function') {
        onRemove(dayIndex, exercise.id);
      }
    };

    const getExerciseStyleColor = (style) => {
      const styles = {
        normal: 'bg-blue-100 text-blue-800',
        superset: 'bg-purple-100 text-purple-800',
        dropset: 'bg-orange-100 text-orange-800',
        circuit: 'bg-green-100 text-green-800'
      };
      return styles[style] || styles.normal;
    };

    return (
      <div className="bg-gray-50 border border-[var(--border-color)] rounded-lg p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h5 className="font-semibold text-[var(--text-primary)] text-lg mb-1 break-words">
              {exercise.name || 'Упражнение без названия'}
            </h5>
            
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {/* Тип упражнения */}
              <span className={`status-badge ${exercise.type === 'strength' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                {exercise.type === 'strength' ? 'Силовое' : 'Кардио'}
              </span>
              
              {/* Стиль выполнения */}
              <span className={`status-badge ${getExerciseStyleColor(exercise.exerciseStyle)}`}>
                {exercise.exerciseStyle === 'superset' ? 'Суперсет' :
                 exercise.exerciseStyle === 'dropset' ? 'Дропсет' :
                 exercise.exerciseStyle === 'circuit' ? 'Круговая' : 'Обычное'}
              </span>
            </div>

            {exercise.description && (
              <p className="text-sm text-[var(--text-secondary)] mb-2">
                {exercise.description}
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-2 ml-3 flex-shrink-0">
            <button
              onClick={() => window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(exercise.name + ' упражнение техника')}`)}
              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
              title="Посмотреть технику выполнения"
            >
              <div className="icon-play text-lg"></div>
            </button>
            <button
              onClick={handleRemove}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Удалить упражнение"
            >
              <div className="icon-trash-2 text-lg"></div>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-sm">
          {/* Подходы */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Подходы
            </label>
            <input
              type="number"
              value={exercise.sets || ''}
              onChange={(e) => handleFieldUpdate('sets', e.target.value)}
              className="w-full px-2 py-1 border border-[var(--border-color)] rounded text-sm"
              min="1"
            />
          </div>

          {/* Повторения или время */}
          {exercise.type === 'strength' ? (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Повторы
              </label>
              <input
                type="text"
                value={exercise.reps || ''}
                onChange={(e) => handleFieldUpdate('reps', e.target.value)}
                placeholder="8-12"
                className="w-full px-2 py-1 border border-[var(--border-color)] rounded text-sm"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Время (мин)
              </label>
              <input
                type="number"
                value={exercise.duration || ''}
                onChange={(e) => handleFieldUpdate('duration', e.target.value)}
                className="w-full px-2 py-1 border border-[var(--border-color)] rounded text-sm"
                min="1"
              />
            </div>
          )}

          {/* Вес */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Вес (кг)
            </label>
            <input
              type="text"
              value={exercise.weight || ''}
              onChange={(e) => handleFieldUpdate('weight', e.target.value)}
              placeholder="40-50"
              className="w-full px-2 py-1 border border-[var(--border-color)] rounded text-sm"
            />
          </div>

          {/* Отдых */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Отдых (сек)
            </label>
            <input
              type="number"
              value={exercise.rest || ''}
              onChange={(e) => handleFieldUpdate('rest', e.target.value)}
              className="w-full px-2 py-1 border border-[var(--border-color)] rounded text-sm"
              min="0"
            />
          </div>

          {/* Стиль выполнения */}
          <div className="col-span-2">
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Стиль выполнения
            </label>
            <select
              value={exercise.exerciseStyle || 'normal'}
              onChange={(e) => handleFieldUpdate('exerciseStyle', e.target.value)}
              className="w-full px-2 py-1 border border-[var(--border-color)] rounded text-sm"
            >
              <option value="normal">Обычное</option>
              <option value="superset">Суперсет</option>
              <option value="dropset">Дропсет</option>
              <option value="circuit">Круговая тренировка</option>
            </select>
          </div>
        </div>

        {/* Заметки */}
        <div className="mt-3">
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Заметки
          </label>
          <textarea
            value={exercise.notes || ''}
            onChange={(e) => handleFieldUpdate('notes', e.target.value)}
            placeholder="Дополнительные указания по выполнению"
            className="w-full px-2 py-1 border border-[var(--border-color)] rounded text-sm resize-none"
            rows="2"
          />
        </div>
      </div>
    );
  } catch (error) {
    console.error('ExerciseItem component error:', error);
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
        Ошибка загрузки упражнения
      </div>
    );
  }
}