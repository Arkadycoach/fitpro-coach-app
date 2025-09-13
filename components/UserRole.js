function UserRole({ role, user }) {
  try {
    if (role === 'trainer') {
      return <TrainerDashboard user={user} />;
    } else {
      return <ClientDashboard user={user} />;
    }
  } catch (error) {
    console.error('UserRole component error:', error);
    return null;
  }
}

function TrainerDashboard({ user }) {
  try {
    const [stats, setStats] = React.useState({
      totalClients: 0,
      activePrograms: 0,
      completedWorkouts: 0
    });

    React.useEffect(() => {
      const loadStats = async () => {
        // Инициализируем статистику с нулевыми значениями
        let statsData = {
          totalClients: 0,
          activePrograms: 0,
          completedWorkouts: 0
        };

        try {
          // Сначала загружаем данные из локального хранилища
          const programs = await StorageManager.getPrograms();
          const trainerPrograms = programs.filter(p => p.trainerId === user.id);
          const activePrograms = trainerPrograms.filter(p => p.status === 'active').length;
          
          const workouts = await StorageManager.getWorkouts();
          
          // Подсчитываем уникальных клиентов из программ
          const uniqueClientsFromPrograms = new Set(
            trainerPrograms
              .map(p => p.clientName)
              .filter(name => name && name !== 'Без назначения')
          ).size;

          // Обновляем статистику с данными из локального хранилища
          statsData = {
            totalClients: uniqueClientsFromPrograms,
            activePrograms: activePrograms,
            completedWorkouts: workouts.length
          };

          // Пробуем получить более точные данные из базы данных
          if (typeof trickleListObjects === 'function') {
            try {
              const allClients = await trickleListObjects('client', 100, true);
              if (allClients && allClients.items && Array.isArray(allClients.items)) {
                const trainerClients = allClients.items.filter(c => 
                  c.objectData && c.objectData.trainer_id === user.id
                );
                statsData.totalClients = Math.max(statsData.totalClients, trainerClients.length);
              }
            } catch (dbError) {
              console.log('База данных клиентов недоступна, используем локальные данные');
            }
          }
          
          setStats(statsData);
        } catch (error) {
          console.error('Ошибка загрузки статистики:', error);
          // Устанавливаем базовую статистику даже при ошибках
          setStats(statsData);
        }
      };
      
      loadStats();
    }, [user.id]);

    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--bg-light)] to-gray-100" data-name="trainer-dashboard" data-file="components/UserRole.js">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-12">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-3">
                  Добро пожаловать, {user.name}!
                </h1>
                <p className="text-xl text-[var(--text-secondary)]">
                  Управляйте тренировками и отслеживайте прогресс клиентов
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="metric-card cursor-pointer hover:shadow-xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'clients-management.html'}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Клиенты
                  </p>
                  <p className="text-3xl font-bold text-[var(--text-primary)]">
                    {stats.totalClients}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Нажмите для просмотра
                  </p>
                </div>
                <div className="w-16 h-16 bg-[var(--success-color)] rounded-2xl flex items-center justify-center">
                  <div className="icon-users text-2xl text-white"></div>
                </div>
              </div>
            </div>
            
            <div className="metric-card cursor-pointer hover:shadow-xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'my-programs.html'}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Активные программы
                  </p>
                  <p className="text-3xl font-bold text-[var(--text-primary)]">
                    {stats.activePrograms}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Нажмите для просмотра
                  </p>
                </div>
                <div className="w-16 h-16 bg-[var(--accent-color)] rounded-2xl flex items-center justify-center">
                  <div className="icon-clipboard-list text-2xl text-white"></div>
                </div>
              </div>
            </div>
            
            <div className="metric-card cursor-pointer hover:shadow-xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'clients-management.html'}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Тренировки
                  </p>
                  <p className="text-3xl font-bold text-[var(--text-primary)]">
                    {stats.completedWorkouts}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Нажмите для просмотра
                  </p>
                </div>
                <div className="w-16 h-16 bg-[var(--warning-color)] rounded-2xl flex items-center justify-center">
                  <div className="icon-trending-up text-2xl text-white"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'create-program.html'}>
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-[var(--success-color)] to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <div className="icon-plus text-3xl text-white"></div>
                </div>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                  Создать программу
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  Разработайте новую программу тренировок
                </p>
              </div>
            </div>

            <div className="card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'my-programs.html'}>
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-[var(--primary-color)] to-[var(--accent-color)] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <div className="icon-clipboard-list text-3xl text-white"></div>
                </div>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                  Программы
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  Управляйте созданными программами
                </p>
              </div>
            </div>

            <div className="card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'exercise-library.html'}>
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <div className="icon-dumbbell text-3xl text-white"></div>
                </div>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                  Библиотека упражнений
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  Создавайте и управляйте упражнениями
                </p>
              </div>
            </div>

            <div className="card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'clients-management.html'}>
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <div className="icon-users text-3xl text-white"></div>
                </div>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                  Мои клиенты
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  Управление списком клиентов
                </p>
              </div>
            </div>

            <div className="card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'assign-program.html'}>
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <div className="icon-user-plus text-3xl text-white"></div>
                </div>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                  Назначить программу
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  Назначение программы клиенту
                </p>
              </div>
            </div>

            <div className="card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'program-templates.html'}>
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-[var(--warning-color)] to-yellow-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <div className="icon-file-text text-3xl text-white"></div>
                </div>
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                  Шаблоны программ
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  Готовые программы тренировок
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('TrainerDashboard component error:', error);
    return null;
  }
}

function ClientDashboard({ user }) {
  try {
    const [stats, setStats] = React.useState({
      totalWorkouts: 0,
      activePrograms: 0
    });

    React.useEffect(() => {
      const loadStats = async () => {
        try {
          const workouts = await StorageManager.getWorkouts(user.name);
          const programs = await StorageManager.getPrograms();
          const clientPrograms = programs.filter(p => 
            p.clientName.toLowerCase() === user.name.toLowerCase()
          );
          
          setStats({
            totalWorkouts: workouts.length,
            activePrograms: clientPrograms.length
          });
        } catch (error) {
          console.error('Ошибка загрузки статистики:', error);
        }
      };
      
      loadStats();
    }, [user.name]);

    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--bg-light)] to-gray-100" data-name="client-dashboard" data-file="components/UserRole.js">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-3">
              Привет, {user.name}!
            </h1>
            <p className="text-xl text-[var(--text-secondary)]">
              Готовы к новой тренировке? Отслеживайте свой прогресс
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="metric-card cursor-pointer hover:shadow-xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'my-programs.html'}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Программы
                  </p>
                  <p className="text-3xl font-bold text-[var(--text-primary)]">
                    {stats.activePrograms}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Нажмите для просмотра
                  </p>
                </div>
                <div className="w-16 h-16 bg-[var(--primary-color)] rounded-2xl flex items-center justify-center">
                  <div className="icon-calendar text-2xl text-white"></div>
                </div>
              </div>
            </div>
            
            <div className="metric-card cursor-pointer hover:shadow-xl transform hover:scale-105 transition-all duration-300" 
                 onClick={() => window.location.href = 'client-progress.html'}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Мой прогресс
                  </p>
                  <p className="text-3xl font-bold text-[var(--text-primary)]">
                    {stats.totalWorkouts}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Нажмите для просмотра
                  </p>
                </div>
                <div className="w-16 h-16 bg-[var(--success-color)] rounded-2xl flex items-center justify-center">
                  <div className="icon-trending-up text-2xl text-white"></div>
                </div>
              </div>
            </div>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300" 
               onClick={() => window.location.href = 'my-programs.html'}>
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-[var(--primary-color)] to-[var(--accent-color)] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <div className="icon-calendar text-3xl text-white"></div>
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                Программы
              </h3>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                Просмотрите и выполните назначенные программы тренировок
              </p>
            </div>
          </div>

          <div className="card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300" 
               onClick={() => window.location.href = 'find-trainer.html'}>
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <div className="icon-user-plus text-3xl text-white"></div>
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                Найти тренера
              </h3>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                Подать заявку на тренировки с персональным тренером
              </p>
            </div>
          </div>

          <div className="card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300" 
               onClick={() => window.location.href = 'client-progress.html'}>
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-[var(--success-color)] to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <div className="icon-trending-up text-3xl text-white"></div>
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                Мой прогресс
              </h3>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                Отслеживайте статистику и результаты тренировок
              </p>
            </div>
          </div>
        </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ClientDashboard component error:', error);
    return null;
  }
}
