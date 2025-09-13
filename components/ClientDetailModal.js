function ClientDetailModal({ client, onClose }) {
  try {
    const [activeTab, setActiveTab] = React.useState('overview');
    const [programs, setPrograms] = React.useState([]);
    const [workouts, setWorkouts] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
      loadClientData();
    }, [client]);

    const loadClientData = async () => {
      setLoading(true);
      try {
        // Загружаем программы клиента
        const allPrograms = await trickleListObjects('program', 100, true);
        const clientPrograms = allPrograms.items.filter(p => 
          p.objectData.clientName === client.objectData.name
        );
        setPrograms(clientPrograms);

        // Загружаем тренировки клиента
        const allWorkouts = await trickleListObjects('workout_session', 100, true);
        const clientWorkouts = allWorkouts.items.filter(w => 
          w.objectData.clientId === client.objectData.client_id
        );
        setWorkouts(clientWorkouts);
      } catch (error) {
        console.error('Ошибка загрузки данных клиента:', error);
        // Демо данные
        setPrograms([
          {
            objectId: 'demo_program_1',
            objectData: {
              name: 'Силовая программа для начинающих',
              description: 'Базовая программа для развития силы',
              status: 'active',
              totalDays: 3
            }
          }
        ]);
        setWorkouts([
          { objectId: '1', objectData: { date: '2025-01-08', duration: 45, exercises: 6 }},
          { objectId: '2', objectData: { date: '2025-01-06', duration: 50, exercises: 8 }},
          { objectId: '3', objectData: { date: '2025-01-04', duration: 40, exercises: 5 }}
        ]);
      } finally {
        setLoading(false);
      }
    };

    const getStatistics = () => {
      const totalWorkouts = workouts.length;
      const avgDuration = workouts.length > 0 
        ? Math.round(workouts.reduce((sum, w) => sum + (w.objectData.duration || 0), 0) / workouts.length)
        : 0;
      const activePrograms = programs.filter(p => p.objectData.status === 'active').length;
      
      return { totalWorkouts, avgDuration, activePrograms };
    };

    const stats = getStatistics();

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          {/* Заголовок */}
          <div className="p-6 border-b border-[var(--border-color)]">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                  {client.objectData.name}
                </h2>
                <p className="text-[var(--text-secondary)]">
                  Клиент с {new Date(client.createdAt).toLocaleDateString('ru-RU')}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all"
              >
                <div className="icon-x text-lg"></div>
              </button>
            </div>
          </div>

          {/* Вкладки */}
          <div className="px-6 border-b border-[var(--border-color)]">
            <div className="flex space-x-1">
              {[
                { id: 'overview', label: 'Обзор', icon: 'user' },
                { id: 'programs', label: 'Программы', icon: 'clipboard-list' },
                { id: 'statistics', label: 'Статистика', icon: 'chart-bar' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 rounded-t-lg font-medium transition-all flex items-center ${
                    activeTab === tab.id
                      ? 'bg-[var(--primary-color)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <div className={`icon-${tab.icon} text-sm mr-2`}></div>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Содержимое */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="text-[var(--text-secondary)]">Загрузка...</div>
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <ClientOverview client={client} stats={stats} />
                )}
                {activeTab === 'programs' && (
                  <ClientPrograms programs={programs} client={client} />
                )}
                {activeTab === 'statistics' && (
                  <ClientStatistics workouts={workouts} stats={stats} />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ClientDetailModal component error:', error);
    return null;
  }
}