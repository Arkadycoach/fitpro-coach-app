function StrengthParams({ params, onChange }) {
  try {
    return (
      <div className="bg-[var(--bg-light)] p-4 rounded-xl" data-name="strength-params" data-file="components/StrengthParams.js">
        <h4 className="font-medium text-[var(--text-primary)] mb-4">
          Параметры силового упражнения
        </h4>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
              Подходы
            </label>
            <input
              type="number"
              min="1"
              className="input-field"
              value={params.sets}
              onChange={(e) => onChange({...params, sets: Number(e.target.value)})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
              Повторения
            </label>
            <input
              type="number"
              min="1"
              className="input-field"
              value={params.reps}
              onChange={(e) => onChange({...params, reps: Number(e.target.value)})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
              Вес (кг)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              className="input-field"
              value={params.weight}
              onChange={(e) => onChange({...params, weight: Number(e.target.value)})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
              Отдых (сек)
            </label>
            <input
              type="number"
              min="0"
              className="input-field"
              value={params.rest}
              onChange={(e) => onChange({...params, rest: Number(e.target.value)})}
            />
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('StrengthParams component error:', error);
    return null;
  }
}