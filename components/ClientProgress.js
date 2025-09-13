function ClientProgress({ user, onBack }) {
  try {
    console.log('🎯 ClientProgress загружен с пользователем:', user);
    const [activeTab, setActiveTab] = React.useState('overview');
    const chartRefs = React.useRef({});

    React.useEffect(() => {
      if (activeTab === 'weight' && chartRefs.current.weightChart) {
        createWeightChart();
      } else if (activeTab === 'nutrition' && chartRefs.current.nutritionChart) {
        createNutritionChart();
      } else if (activeTab === 'workouts' && chartRefs.current.workoutChart) {
        createWorkoutChart();
      }
    }, [activeTab]);

    const createWeightChart = () => {
      const ctx = chartRefs.current.weightChart.getContext('2d');
      const weightData = getWeightData(user);
      new ChartJS(ctx, {
        type: 'line',
        data: {
          labels: weightData.labels,
          datasets: [{
            label: 'Вес (кг)',
            data: weightData.values,
            borderColor: 'var(--primary-color)',
            backgroundColor: 'rgba(30, 64, 175, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: false }
          }
        }
      });
    };

    const createNutritionChart = () => {
      const ctx = chartRefs.current.nutritionChart.getContext('2d');
      new ChartJS(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Белки', 'Жиры', 'Углеводы'],
          datasets: [{
            data: [25, 25, 50],
            backgroundColor: ['#ef4444', '#f59e0b', '#06b6d4']
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { position: 'bottom' } }
        }
      });
    };

    const createWorkoutChart = () => {
      const ctx = chartRefs.current.workoutChart.getContext('2d');
      const workoutData = getWorkoutData(user);
      new ChartJS(ctx, {
        type: 'bar',
        data: {
          labels: workoutData.labels,
          datasets: [{
            label: 'Тренировки (часы)',
            data: workoutData.values,
            backgroundColor: 'var(--success-color)'
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } }
        }
      });
    };

    if (!user) {
      return (
        <div className="text-center py-8">
          <p style={{ color: 'var(--text-secondary)' }}>Пользователь не найден</p>
        </div>
      );
    }

    const tabs = [
      { id: 'overview', label: 'Обзор', icon: 'user' },
      { id: 'weight', label: 'Вес', icon: 'trending-up' },
      { id: 'nutrition', label: 'Питание', icon: 'apple' },
      { id: 'workouts', label: 'Тренировки', icon: 'dumbbell' }
    ];

    return (
      <div className="max-w-6xl mx-auto space-y-6" data-name="client-progress" data-file="components/ClientProgress.js">
        <div className="flex items-center space-x-4 mb-6">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all duration-200 hover:shadow-sm"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
          >
            <div className="icon-arrow-left text-sm"></div>
            <span>Назад</span>
          </button>
          
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
              {user.profile?.avatar ? (
                <img 
                  src={user.profile.avatar} 
                  alt="Фото профиля" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <img 
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.profile?.name || user.name || 'User')}&size=48&background=1a365d&color=fff`}
                  alt="Аватар"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Мой прогресс
              </h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                Отслеживание результатов тренировок
              </p>
            </div>
          </div>
        </div>

        <div className="flex space-x-1 mb-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab.id ? 'nav-link active' : 'nav-link'
              }`}
            >
              <div className={`icon-${tab.icon} text-sm`}></div>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Основная информация
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>Возраст:</span>
                  <span className="font-medium">{user.profile?.age || 'Не указан'} лет</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>Пол:</span>
                  <span className="font-medium">
                    {user.profile?.gender === 'male' ? 'Мужской' : 
                     user.profile?.gender === 'female' ? 'Женский' : 'Не указан'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>Рост:</span>
                  <span className="font-medium">{user.profile?.height || 'Не указан'} см</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>Текущий вес:</span>
                  <span className="font-medium">{user.profile?.weight || 'Не указан'} кг</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>Активность:</span>
                  <span className="font-medium">{getActivityLabel(user.profile?.activityLevel)}</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Цели и здоровье
              </h3>
              <div className="space-y-3">
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Цель:</span>
                  <div className="mt-1">
                    <span className="inline-block px-3 py-1 rounded-lg text-sm font-medium"
                          style={{ backgroundColor: 'var(--primary-color)', color: 'white' }}>
                      {getGoalLabel(user.profile?.goal)}
                    </span>
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Проблемы здоровья:</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {user.profile?.healthConditions && user.profile.healthConditions.length > 0 ? 
                      user.profile.healthConditions.map((condition, index) => (
                        <span key={index} className="px-2 py-1 rounded text-xs"
                              style={{ backgroundColor: 'var(--warning-color)', color: 'white' }}>
                          {condition}
                        </span>
                      )) : 
                      <span className="px-2 py-1 rounded text-xs"
                            style={{ backgroundColor: 'var(--success-color)', color: 'white' }}>
                        Здоров
                      </span>
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'weight' && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              Динамика веса
            </h3>
            <canvas ref={el => chartRefs.current.weightChart = el} style={{ maxHeight: '400px' }}></canvas>
          </div>
        )}

        {activeTab === 'nutrition' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Распределение БЖУ
              </h3>
              <canvas ref={el => chartRefs.current.nutritionChart = el} style={{ maxHeight: '300px' }}></canvas>
            </div>
            <div className="card">
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Рекомендации по питанию
              </h3>
              <div className="space-y-4">
                {getNutritionRecommendations(user).map((rec, index) => (
                  <div key={index} className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                    <div className="flex items-center space-x-2 mb-1">
                      <div className={`icon-${rec.icon} text-sm`} style={{ color: 'var(--primary-color)' }}></div>
                      <span className="font-medium text-sm">{rec.title}</span>
                    </div>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{rec.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'workouts' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Активность по дням
              </h3>
              <canvas ref={el => chartRefs.current.workoutChart = el} style={{ maxHeight: '300px' }}></canvas>
            </div>
            <div className="card">
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Рекомендации по тренировкам
              </h3>
              <div className="space-y-4">
                {getWorkoutRecommendations(user).map((rec, index) => (
                  <div key={index} className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                    <div className="flex items-center space-x-2 mb-1">
                      <div className={`icon-${rec.icon} text-sm`} style={{ color: 'var(--success-color)' }}></div>
                      <span className="font-medium text-sm">{rec.title}</span>
                    </div>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{rec.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('ClientProgress component error:', error);
    return null;
  }
}

// Вспомогательные функции для данных (те же что в ClientDetailStats)
function getWeightData(user) {
  const labels = [];
  const values = [];
  const baseWeight = parseInt(user.profile?.weight) || 70;
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    labels.push(date.toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' }));
    
    const variation = (Math.random() - 0.5) * 2;
    values.push((baseWeight + variation).toFixed(1));
  }
  
  return { labels, values };
}

function getWorkoutData(user) {
  const labels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const values = [];
  
  for (let i = 0; i < 7; i++) {
    values.push((Math.random() * 2).toFixed(1));
  }
  
  return { labels, values };
}

function getActivityLabel(level) {
  const levels = {
    'sedentary': 'Малоподвижный',
    'light': 'Легкая активность',
    'moderate': 'Умеренная активность',
    'active': 'Высокая активность',
    'extreme': 'Очень высокая активность'
  };
  return levels[level] || level || 'Не указан';
}

function getGoalLabel(goal) {
  const goals = {
    'weight-loss': 'Снижение веса',
    'muscle-gain': 'Набор мышечной массы',
    'maintenance': 'Поддержание формы',
    'endurance': 'Повышение выносливости',
    'strength': 'Увеличение силы',
    'rehabilitation': 'Реабилитация'
  };
  return goals[goal] || goal || 'Не указана';
}

function getNutritionRecommendations(user) {
  const recommendations = [];
  
  if (user.profile?.goal === 'weight-loss') {
    recommendations.push({
      icon: 'trending-down',
      title: 'Дефицит калорий',
      description: 'Создайте дефицит 300-500 калорий в день для безопасного снижения веса'
    });
    recommendations.push({
      icon: 'leaf',
      title: 'Больше белка',
      description: 'Увеличьте потребление белка до 1.6-2.2г на кг веса для сохранения мышц'
    });
  } else if (user.profile?.goal === 'muscle-gain') {
    recommendations.push({
      icon: 'trending-up',
      title: 'Профицит калорий',
      description: 'Создайте профицит 200-300 калорий в день для набора массы'
    });
    recommendations.push({
      icon: 'zap',
      title: 'Белки и углеводы',
      description: '1.6-2.2г белка и 4-6г углеводов на кг веса'
    });
  }
  
  recommendations.push({
    icon: 'droplet',
    title: 'Вода',
    description: 'Пейте 30-35мл воды на кг веса тела'
  });
  
  return recommendations;
}

function getWorkoutRecommendations(user) {
  const recommendations = [];
  
  if (user.profile?.experience === 'beginner') {
    recommendations.push({
      icon: 'play',
      title: 'Начните с основ',
      description: '3-4 тренировки в неделю по 45-60 минут'
    });
    recommendations.push({
      icon: 'shield',
      title: 'Безопасность',
      description: 'Изучите правильную технику выполнения упражнений'
    });
  } else if (user.profile?.experience === 'intermediate') {
    recommendations.push({
      icon: 'target',
      title: 'Прогрессия',
      description: 'Увеличивайте нагрузку каждые 2-3 недели'
    });
    recommendations.push({
      icon: 'refresh',
      title: 'Разнообразие',
      description: 'Меняйте упражнения и программы каждые 6-8 недель'
    });
  }
  
  if (user.profile?.goal === 'weight-loss') {
    recommendations.push({
      icon: 'heart',
      title: 'Кардио',
      description: 'Добавьте 150-300 минут кардио в неделю'
    });
  } else if (user.profile?.goal === 'muscle-gain') {
    recommendations.push({
      icon: 'dumbbell',
      title: 'Силовые тренировки',
      description: '4-6 тренировок в неделю с прогрессией весов'
    });
  }
  
  return recommendations;
}

window.ClientProgress = ClientProgress;
