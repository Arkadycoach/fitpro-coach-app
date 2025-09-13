function ClientStatistics({ workouts, stats }) {
  const getWeeklyStats = () => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const thisWeekWorkouts = workouts.filter(w => {
      const workoutDate = new Date(w.objectData.date);
      return workoutDate >= weekAgo && workoutDate <= now;
    });
    
    return thisWeekWorkouts.length;
  };

  const getMonthlyStats = () => {
    const now = new Date();
    const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    
    const thisMonthWorkouts = workouts.filter(w => {
      const workoutDate = new Date(w.objectData.date);
      return workoutDate >= monthAgo && workoutDate <= now;
    });
    
    return thisMonthWorkouts.length;
  };

  const weeklyWorkouts = getWeeklyStats();
  const monthlyWorkouts = getMonthlyStats();

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-[var(--text-primary)]">
        Статистика тренировок
      </h3>

      {/* Основная статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-compact text-center">
          <div className="text-2xl font-bold text-[var(--primary-color)]">{stats.totalWorkouts}</div>
          <div className="text-sm text-[var(--text-secondary)]">Всего тренировок</div>
        </div>
        
        <div className="card-compact text-center">
          <div className="text-2xl font-bold text-[var(--accent-color)]">{weeklyWorkouts}</div>
          <div className="text-sm text-[var(--text-secondary)]">За неделю</div>
        </div>
        
        <div className="card-compact text-center">
          <div className="text-2xl font-bold text-[var(--success-color)]">{monthlyWorkouts}</div>
          <div className="text-sm text-[var(--text-secondary)]">За месяц</div>
        </div>
        
        <div className="card-compact text-center">
          <div className="text-2xl font-bold text-[var(--warning-color)]">{stats.avgDuration}</div>
          <div className="text-sm text-[var(--text-secondary)]">Средняя длительность</div>
        </div>
      </div>

      {/* Последние тренировки */}
      <div className="card-compact">
        <h4 className="font-semibold text-[var(--text-primary)] mb-4">
          Последние тренировки
        </h4>
        
        {workouts.length === 0 ? (
          <div className="text-center py-6">
            <div className="icon-activity text-3xl text-[var(--text-secondary)] mb-2"></div>
            <p className="text-[var(--text-secondary)]">Нет записей о тренировках</p>
          </div>
        ) : (
          <div className="space-y-3">
            {workouts.slice(0, 5).map(workout => (
              <div key={workout.objectId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="icon-calendar text-[var(--text-secondary)] mr-3"></div>
                  <div>
                    <div className="font-medium text-[var(--text-primary)]">
                      {new Date(workout.objectData.date).toLocaleDateString('ru-RU', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-[var(--text-secondary)]">
                  <div className="flex items-center">
                    <div className="icon-clock mr-1"></div>
                    <span>{workout.objectData.duration || 0} мин</span>
                  </div>
                  <div className="flex items-center">
                    <div className="icon-activity mr-1"></div>
                    <span>{workout.objectData.exercises || 0} упр.</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}