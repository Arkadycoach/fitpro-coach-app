function ClientPrograms({ programs = [] }) {
  try {
    const [statusFilter, setStatusFilter] = React.useState('all');
    const [clientFilter, setClientFilter] = React.useState('all');
    const [searchTerm, setSearchTerm] = React.useState('');
    const [selectedProgram, setSelectedProgram] = React.useState(null);
    const [showProgramModal, setShowProgramModal] = React.useState(false);
    const [workoutProgress, setWorkoutProgress] = React.useState({});
    const [toast, setToast] = React.useState({ visible: false, message: '', type: 'info' });

    // Ensure programs is always an array
    const safePrograms = Array.isArray(programs) ? programs : [];

    React.useEffect(() => {
      loadWorkoutProgress();
    }, []);

    const loadWorkoutProgress = () => {
      try {
        const saved = localStorage.getItem('fitpro_workout_progress');
        if (saved) {
          setWorkoutProgress(JSON.parse(saved));
        }
      } catch (error) {
        console.error('Ошибка загрузки прогресса:', error);
      }
    };

    const getCurrentDayIndex = (programId) => {
      return workoutProgress[programId]?.currentDay || 0;
    };

    const getCompletedDays = (programId) => {
      return workoutProgress[programId]?.completedDays || [];
    };

    const showToast = (message, type = 'info') => {
      setToast({ visible: true, message, type });
    };

    const hideToast = () => {
      setToast({ visible: false, message: '', type: 'info' });
    };

    const resetProgress = (programId) => {
      const newProgress = {
        ...workoutProgress,
        [programId]: { currentDay: 0, completedDays: [] }
      };
      try {
        localStorage.setItem('fitpro_workout_progress', JSON.stringify(newProgress));
        setWorkoutProgress(newProgress);
      } catch (error) {
        console.error('Ошибка сброса прогресса:', error);
      }
    };

    const restartProgram = async (program) => {
      try {
        const programId = program.objectId || program.id;
        
        // Сбрасываем прогресс
        resetProgress(programId);
        
        showToast('Программа перезапущена! Теперь вы можете начать ее заново.', 'success');
        
      } catch (error) {
        console.error('Ошибка перезапуска программы:', error);
        showToast('Ошибка при перезапуске программы', 'error');
      }
    };

    const isProgramCompleted = (programId) => {
      const programData = safePrograms.find(p => (p.objectId || p.id) === programId);
      if (!programData) return false;
      
      const totalDays = (programData.objectData?.days || programData.days || []).length;
      const completedDays = getCompletedDays(programId);
      
      return totalDays > 0 && completedDays.length >= totalDays;
    };



    const getUniqueClients = () => {
      const clients = [...new Set(safePrograms.map(p => p.clientName || 'Без назначения'))];
      return clients.filter(client => client && client !== '');
    };

    const filteredPrograms = safePrograms.filter(program => {
      const matchesStatus = statusFilter === 'all' || program.status === statusFilter;
      const matchesClient = clientFilter === 'all' || program.clientName === clientFilter;
      const matchesSearch = !searchTerm || 
        program.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (program.clientName && program.clientName.toLowerCase().includes(searchTerm.toLowerCase()));
      
      return matchesStatus && matchesClient && matchesSearch;
    });

    const handleProgramClick = (program) => {
      setSelectedProgram(program);
      setShowProgramModal(true);
    };

    const startWorkout = (program, dayIndex = null) => {
      const programData = program.objectData || program;
      const programId = program.objectId || program.id;
      
      if (!programData.days || programData.days.length === 0) {
        alert('В программе нет тренировочных дней');
        return;
      }
      
      // Используем указанный день или текущий день из прогресса
      const selectedDay = dayIndex !== null ? dayIndex : getCurrentDayIndex(programId);
      
      window.location.href = `workout.html?programId=${programId}&day=${selectedDay}`;
    };

    return (
      <div className="max-w-7xl mx-auto" data-name="client-programs" data-file="components/ClientPrograms.js">
        <Toast 
          message={toast.message}
          type={toast.type}
          isVisible={toast.visible}
          onClose={hideToast}
        />
        
        {/* Фильтры и поиск */}
        <div className="card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">Поиск</label>
              <input
                type="text"
                className="input-field"
                placeholder="Поиск по названию или клиенту"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Статус</label>
              <select
                className="input-field"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Все статусы</option>
                <option value="active">Активные</option>
                <option value="completed">Завершенные</option>
                <option value="paused">Приостановленные</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Клиент</label>
              <select
                className="input-field"
                value={clientFilter}
                onChange={(e) => setClientFilter(e.target.value)}
              >
                <option value="all">Все клиенты</option>
                {getUniqueClients().map(client => (
                  <option key={client} value={client}>{client}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {['all', 'active', 'completed', 'paused'].map(status => (
              <button
                key={status}
                className={`filter-chip ${statusFilter === status ? 'filter-active' : 'filter-inactive'}`}
                onClick={() => setStatusFilter(status)}
              >
                {status === 'all' ? 'Все' : 
                 status === 'active' ? 'Активные' :
                 status === 'completed' ? 'Завершенные' : 'Приостановленные'}
              </button>
            ))}
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card-compact text-center">
            <div className="text-2xl font-bold text-[var(--primary-color)]">{safePrograms.length}</div>
            <div className="text-sm text-[var(--text-secondary)]">Всего программ</div>
          </div>
          <div className="card-compact text-center">
            <div className="text-2xl font-bold text-green-600">
              {safePrograms.filter(p => p.status === 'active').length}
            </div>
            <div className="text-sm text-[var(--text-secondary)]">Активные</div>
          </div>
          <div className="card-compact text-center">
            <div className="text-2xl font-bold text-blue-600">
              {safePrograms.filter(p => p.status === 'completed').length}
            </div>
            <div className="text-sm text-[var(--text-secondary)]">Завершенные</div>
          </div>
          <div className="card-compact text-center">
            <div className="text-2xl font-bold text-gray-600">
              {safePrograms.filter(p => !p.clientName || p.clientName === 'Без назначения').length}
            </div>
            <div className="text-sm text-[var(--text-secondary)]">Не назначены</div>
          </div>
        </div>

        {/* Список программ */}
        <div className="space-y-4">
          {filteredPrograms.length === 0 ? (
            <div className="card-compact text-center py-8">
              <div className="icon-search text-4xl text-gray-400 mb-4"></div>
              <p className="text-[var(--text-secondary)]">Программы не найдены</p>
            </div>
          ) : (
            filteredPrograms.map(program => {
              // Обеспечиваем правильную структуру данных программы
              const programData = program.objectData || program;
              const programId = program.objectId || program.id;
              
              return (
                <div key={programId} className="card-compact">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{programData.name || program.name}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          (programData.status || program.status) === 'active' ? 'bg-green-100 text-green-800' :
                          (programData.status || program.status) === 'completed' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {(programData.status || program.status) === 'active' ? 'Активна' :
                           (programData.status || program.status) === 'completed' ? 'Завершена' : 'Приостановлена'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-[var(--text-secondary)]">Тренер: </span>
                          <span className="font-medium">
                            {programData.trainerName || programData.trainer_name || program.trainerName || program.trainer_name || 'Не указан'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--text-secondary)]">Дней: </span>
                          <span>{(programData.days || program.days || []).length}</span>
                        </div>
                        <div>
                          <span className="text-[var(--text-secondary)]">Завершено: </span>
                          <span className="font-medium text-green-600">
                            {getCompletedDays(programId).length} из {(programData.days || program.days || []).length}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--text-secondary)]">Текущий день: </span>
                          <span className="font-medium text-blue-600">
                            {getCurrentDayIndex(programId) + 1}
                          </span>
                        </div>
                      </div>

                      {/* Прогресс-бар */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-[var(--text-secondary)]">Прогресс программы</span>
                          <button 
                            className="text-xs text-blue-600 hover:text-blue-800"
                            onClick={() => resetProgress(programId)}
                          >
                            Сбросить
                          </button>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full transition-all duration-300"
                            style={{
                              width: `${((getCompletedDays(programId).length / Math.max((programData.days || program.days || []).length, 1)) * 100)}%`
                            }}
                          ></div>
                        </div>
                      </div>

                      {/* Список дней тренировок */}
                      <div className="space-y-2">
                        <h4 className="font-medium text-[var(--text-primary)] mb-2">Тренировочные дни:</h4>
                        {(programData.days || program.days || []).slice(0, 3).map((day, index) => {
                          const isCompleted = getCompletedDays(programId).includes(index);
                          const isCurrent = getCurrentDayIndex(programId) === index;
                          const isLocked = index > getCurrentDayIndex(programId) && !isCompleted;
                          
                          return (
                            <div 
                              key={day.id || index} 
                              className={`flex items-center justify-between p-3 rounded-lg border text-sm ${
                                isCompleted ? 'bg-green-50 border-green-200' :
                                isCurrent ? 'bg-blue-50 border-blue-200' :
                                isLocked ? 'bg-gray-50 border-gray-200 opacity-60' :
                                'bg-gray-50 border-gray-200'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                  isCompleted ? 'bg-green-600 text-white' :
                                  isCurrent ? 'bg-blue-600 text-white' :
                                  isLocked ? 'bg-gray-400 text-white' :
                                  'bg-gray-300 text-gray-600'
                                }`}>
                                  {isCompleted ? '✓' : index + 1}
                                </div>
                                <span className={isLocked ? 'text-gray-500' : 'text-[var(--text-primary)]'}>
                                  {day.name || `День ${index + 1}`}
                                </span>
                                {isCurrent && !isCompleted && (
                                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                    Текущий
                                  </span>
                                )}
                              </div>
                              <button 
                                className={`px-3 py-1 rounded text-xs font-medium ${
                                  isLocked ? 'bg-gray-200 text-gray-500 cursor-not-allowed' :
                                  'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                }`}
                                disabled={isLocked}
                                onClick={() => {
                                  if (!isLocked) {
                                    startWorkout(program, index);
                                  }
                                }}
                              >
                                {isLocked ? 'Заблок.' : isCompleted ? 'Повтор' : 'Начать'}
                              </button>
                            </div>
                          );
                        })}
                        
                        {(programData.days || program.days || []).length > 3 && (
                          <div className="text-center">
                            <button 
                              className="text-sm text-blue-600 hover:text-blue-800"
                              onClick={() => handleProgramClick(program)}
                            >
                              Показать все дни ({(programData.days || program.days || []).length})
                            </button>
                          </div>
                        )}
                      </div>
                      
                      {programData.description && (
                        <p className="text-[var(--text-secondary)] mt-3 text-sm">{programData.description}</p>
                      )}
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      <button 
                        className="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-all"
                        onClick={() => handleProgramClick(program)}
                        title="Просмотреть программу"
                      >
                        <div className="icon-eye text-lg"></div>
                      </button>
                      
                      {/* Кнопка для активных программ */}
                      {(programData.status || program.status) === 'active' && 
                       (programData.days || program.days) && 
                       (programData.days || program.days).length > 0 && (
                        <button 
                          className="px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-all"
                          onClick={() => startWorkout(program)}
                          title="Начать тренировку"
                        >
                          <div className="icon-play text-lg"></div>
                        </button>
                      )}
                      
                      {/* Кнопка перезапуска для завершенных программ */}
                      {((programData.status || program.status) === 'completed' || isProgramCompleted(programId)) && (
                        <button 
                          className="px-3 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-all"
                          onClick={() => restartProgram(program)}
                          title="Начать заново"
                        >
                          <div className="icon-rotate-ccw text-lg"></div>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Модальное окно программы */}
        {showProgramModal && selectedProgram && (
          <ProgramPreviewModal
            program={selectedProgram}
            onClose={() => setShowProgramModal(false)}
            onStartWorkout={() => startWorkout(selectedProgram)}
          />
        )}
      </div>
    );
  } catch (error) {
    console.error('ClientPrograms component error:', error);
    return (
      <div className="text-center py-12">
        <div className="icon-alert-circle text-4xl text-red-500 mb-4"></div>
        <p className="text-red-600">Ошибка загрузки программ</p>
      </div>
    );
  }
}