// Сохраняем Chart.js конструктор для избежания конфликтов
const ChartJS = window.Chart;

function WorkoutStatistics({ userId }) {
  try {
    const [stats, setStats] = React.useState({
      totalWorkouts: 0,
      weeklyWorkouts: 0,
      totalExercises: 0,
      averageDuration: 0
    });
    const [chartData, setChartData] = React.useState(null);
    const chartRef = React.useRef(null);

    React.useEffect(() => {
      loadStatistics();
    }, [userId]);

    const loadStatistics = () => {
      try {
        // Загружаем статистику из localStorage
        const workouts = JSON.parse(localStorage.getItem('fitpro_completed_workouts') || '[]');
        const userWorkouts = workouts.filter(w => w.userId === userId);

        // Подсчитываем статистику
        const totalWorkouts = userWorkouts.length;
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        const weeklyWorkouts = userWorkouts.filter(w => 
          new Date(w.completedAt) > oneWeekAgo
        ).length;

        const totalExercises = userWorkouts.reduce((sum, w) => sum + (w.exercises?.length || 0), 0);
        const averageDuration = userWorkouts.length > 0 
          ? Math.round(userWorkouts.reduce((sum, w) => sum + (w.duration || 0), 0) / userWorkouts.length)
          : 0;

        setStats({
          totalWorkouts,
          weeklyWorkouts,
          totalExercises,
          averageDuration
        });

        // Подготавливаем данные для графика
        prepareChartData(userWorkouts);
      } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
      }
    };

    const prepareChartData = (workouts) => {
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push({
          date: date.toISOString().split('T')[0],
          count: 0
        });
      }

      workouts.forEach(workout => {
        const workoutDate = new Date(workout.completedAt).toISOString().split('T')[0];
        const dayData = last7Days.find(day => day.date === workoutDate);
        if (dayData) {
          dayData.count++;
        }
      });

      setChartData({
        labels: last7Days.map(day => {
          const date = new Date(day.date);
          return date.toLocaleDateString('ru-RU', { weekday: 'short' });
        }),
        datasets: [{
          label: 'Тренировки',
          data: last7Days.map(day => day.count),
          backgroundColor: 'var(--primary-color)',
          borderColor: 'var(--primary-color)',
          borderWidth: 2,
          fill: false
        }]
      });
    };

    React.useEffect(() => {
      if (chartData && chartRef.current) {
        const ctx = chartRef.current.getContext('2d');
        
        // Уничтожаем предыдущий график
        if (chartRef.current.chart) {
          chartRef.current.chart.destroy();
        }

        chartRef.current.chart = new ChartJS(ctx, {
          type: 'line',
          data: chartData,
          options: {
            responsive: true,
            plugins: {
              legend: {
                display: false
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  stepSize: 1
                }
              }
            }
          }
        });
      }
    }, [chartData]);

    return (
      <div className="space-y-6" data-name="workout-statistics" data-file="components/WorkoutStatistics.js">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Всего тренировок"
            value={stats.totalWorkouts}
            icon="activity"
            color="bg-blue-500"
          />
          <StatCard
            title="За неделю"
            value={stats.weeklyWorkouts}
            icon="calendar"
            color="bg-green-500"
          />
          <StatCard
            title="Упражнений"
            value={stats.totalExercises}
            icon="dumbbell"
            color="bg-purple-500"
          />
          <StatCard
            title="Средняя длительность"
            value={`${stats.averageDuration} мин`}
            icon="clock"
            color="bg-orange-500"
          />
        </div>

        {chartData && (
          <div className="card">
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
              Активность за неделю
            </h3>
            <canvas ref={chartRef} width="400" height="200"></canvas>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('WorkoutStatistics component error:', error);
    return null;
  }
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className="card-compact">
      <div className="flex items-center">
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center mr-4`}>
          <div className={`icon-${icon} text-xl text-white`}></div>
        </div>
        <div>
          <p className="text-sm text-[var(--text-secondary)]">{title}</p>
          <p className="text-2xl font-bold text-[var(--text-primary)]">{value}</p>
        </div>
      </div>
    </div>
  );
}