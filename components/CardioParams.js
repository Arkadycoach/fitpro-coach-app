function CardioParams({ params, onChange }) {
  try {
    return (
      <div className="bg-[var(--bg-light)] p-4 rounded-xl" data-name="cardio-params" data-file="components/CardioParams.js">
        <h4 className="font-medium text-[var(--text-primary)] mb-4">
          Параметры кардио упражнения
        </h4>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                Время (мин)
              </label>
              <input
                type="number"
                min="1"
                className="input-field"
                value={params.duration}
                onChange={(e) => onChange({...params, duration: Number(e.target.value)})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                Сопротивление (1-10)
              </label>
              <input
                type="number"
                min="1"
                max="10"
                className="input-field"
                value={params.resistance}
                onChange={(e) => onChange({...params, resistance: Number(e.target.value)})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                Наклон (%)
              </label>
              <input
                type="number"
                min="0"
                max="15"
                className="input-field"
                value={params.incline}
                onChange={(e) => onChange({...params, incline: Number(e.target.value)})}
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="interval-checkbox"
              checked={params.interval}
              onChange={(e) => onChange({...params, interval: e.target.checked})}
              className="w-4 h-4 text-[var(--accent-color)] rounded"
            />
            <label htmlFor="interval-checkbox" className="text-sm font-medium text-[var(--text-primary)]">
              Интервальная тренировка
            </label>
          </div>
          
          {params.interval && (
            <div className="grid grid-cols-2 gap-4 pl-7">
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                  Работа (сек)
                </label>
                <input
                  type="number"
                  min="10"
                  className="input-field"
                  value={params.intervalWork}
                  onChange={(e) => onChange({...params, intervalWork: Number(e.target.value)})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">
                  Отдых (сек)
                </label>
                <input
                  type="number"
                  min="5"
                  className="input-field"
                  value={params.intervalRest}
                  onChange={(e) => onChange({...params, intervalRest: Number(e.target.value)})}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    console.error('CardioParams component error:', error);
    return null;
  }
}