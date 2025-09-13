function AllProgramsManager() {
  const [programs, setPrograms] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [clientFilter, setClientFilter] = React.useState('all');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [user, setUser] = React.useState(null);
  const [showCreateProgram, setShowCreateProgram] = React.useState(false);
  const [editingProgram, setEditingProgram] = React.useState(null);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [programToDelete, setProgramToDelete] = React.useState(null);
  const [showPreviewModal, setShowPreviewModal] = React.useState(false);
  const [programToPreview, setProgramToPreview] = React.useState(null);
  const [toast, setToast] = React.useState({ visible: false, message: '', type: 'info' });

  React.useEffect(() => {
    console.log('=== AllProgramsManager useEffect ===');
    const savedUser = StorageManager.getUser();
    console.log('Сохраненный пользователь:', savedUser);
    setUser(savedUser);
    loadPrograms(savedUser);
  }, []);

  const loadPrograms = async (currentUser) => {
    console.log('=== НАЧАЛО ЗАГРУЗКИ ПРОГРАММ ===');
    console.log('Пользователь:', currentUser);
    console.log('TEST: Функция loadPrograms вызвана');
    
    try {
      setLoading(true);
      
      // Принудительно создаем шаблонные программы
      if (currentUser && currentUser.role === 'client') {
        console.log('Создаем шаблонные программы для клиента');
        const templates = StorageManager.getTemplatePrograms();
        localStorage.setItem('fitpro_template_programs', JSON.stringify(templates));
        console.log('Шаблонные программы созданы:', templates.length);
      }
      
      console.log('Загружаем программы через StorageManager...');
      const allPrograms = await StorageManager.getPrograms(currentUser);
      console.log('Получено программ:', allPrograms.length);
      console.log('Программы:', allPrograms);
      
      setPrograms(allPrograms);
      setLoading(false);
      console.log('=== КОНЕЦ ЗАГРУЗКИ ПРОГРАММ ===');
    } catch (error) {
      console.error('ОШИБКА загрузки программ:', error);
      setPrograms([]);
      setLoading(false);
    }
  };

  const handleProgramCreated = () => {
    setShowCreateProgram(false);
    setEditingProgram(null);
    loadPrograms(user);
  };

  const handleEditProgram = (program) => {
    setEditingProgram(program);
    setShowCreateProgram(true);
  };

  const handleAssignProgram = (e, program) => {
    e.stopPropagation();
    // Переходим на страницу назначения программы с ID программы
    window.location.href = `assign-program.html?programId=${program.id}`;
  };

  const handleDeleteProgram = (e, program) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Запрос на удаление программы:', {
      id: program.id,
      objectId: program.objectId,
      name: program.name,
      fullProgram: program
    });
    
    setProgramToDelete(program);
    setShowDeleteModal(true);
  };

  const confirmDeleteProgram = async () => {
    if (!programToDelete) {
      console.error('Программа для удаления не найдена');
      return;
    }
    
    console.log('=== НАЧАЛО УДАЛЕНИЯ ПРОГРАММЫ ===');
    console.log('Программа для удаления:', programToDelete);
    
    try {
      // Определяем ID программы - проверяем все возможные варианты
      let programId = null;
      
      if (programToDelete.objectId) {
        programId = programToDelete.objectId;
        console.log('Используем objectId:', programId);
      } else if (programToDelete.id) {
        programId = programToDelete.id;
        console.log('Используем id:', programId);
      }
      
      if (!programId) {
        console.error('ID программы не найден в объекте:', programToDelete);
        alert('Ошибка: не удалось определить ID программы');
        setShowDeleteModal(false);
        setProgramToDelete(null);
        return;
      }
      
      console.log('Удаляем программу с ID:', programId);
      
      // Вызываем функцию удаления
      await StorageManager.deleteProgram(programId);
      
      console.log('Программа удалена из StorageManager');
      
      // Сразу обновляем локальное состояние
      setPrograms(prevPrograms => {
        const updatedPrograms = prevPrograms.filter(p => {
          const pId = p.objectId || p.id;
          return pId !== programId;
        });
        console.log('Локальное состояние обновлено, осталось программ:', updatedPrograms.length);
        return updatedPrograms;
      });
      
      // Закрываем модальное окно
      setShowDeleteModal(false);
      setProgramToDelete(null);
      
      console.log('=== УДАЛЕНИЕ ЗАВЕРШЕНО УСПЕШНО ===');
      
    } catch (error) {
      console.error('=== ОШИБКА УДАЛЕНИЯ ===');
      console.error('Ошибка:', error);
      alert(`Ошибка при удалении программы: ${error.message}`);
      
      setShowDeleteModal(false);
      setProgramToDelete(null);
    }
  };

  const showToast = (message, type = 'info') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ visible: false, message: '', type: 'info' });
  };

  const handlePreviewProgram = (program) => {
    setProgramToPreview(program);
    setShowPreviewModal(true);
  };

  const restartProgram = async (program) => {
    try {
      const programId = program.objectId || program.id;
      
      // Сбрасываем прогресс тренировки
      const newProgress = {};
      try {
        const savedProgress = localStorage.getItem('fitpro_workout_progress');
        if (savedProgress) {
          const currentProgress = JSON.parse(savedProgress);
          newProgress[programId] = { currentDay: 0, completedDays: [] };
          const updatedProgress = { ...currentProgress, ...newProgress };
          localStorage.setItem('fitpro_workout_progress', JSON.stringify(updatedProgress));
        }
      } catch (error) {
        console.error('Ошибка сброса прогресса:', error);
      }
      
      // Обновляем статус программы на активный
      const updatedProgramData = {
        ...program,
        status: 'active'
      };
      
      await StorageManager.updateProgram(programId, updatedProgramData);
      
      // Обновляем локальное состояние
      setPrograms(prevPrograms => 
        prevPrograms.map(p => 
          (p.objectId || p.id) === programId 
            ? { ...p, status: 'active' }
            : p
        )
      );
      
      showToast('Программа перезапущена! Теперь вы можете начать ее заново.', 'success');
      
    } catch (error) {
      console.error('Ошибка перезапуска программы:', error);
      showToast('Ошибка при перезапуске программы', 'error');
    }
  };

  const isProgramCompleted = (programId) => {
    const program = programs.find(p => (p.objectId || p.id) === programId);
    if (!program) return false;
    
    const totalDays = (program.days || []).length;
    if (totalDays === 0) return false;
    
    try {
      const savedProgress = localStorage.getItem('fitpro_workout_progress');
      if (savedProgress) {
        const progress = JSON.parse(savedProgress);
        const completedDays = progress[programId]?.completedDays || [];
        return completedDays.length >= totalDays;
      }
    } catch (error) {
      console.error('Ошибка проверки прогресса:', error);
    }
    
    return false;
  };

  const getUniqueClients = () => {
    const clients = [...new Set(programs.map(p => p.clientName || 'Без назначения'))];
    return clients.filter(client => client && client !== '');
  };

  const filteredPrograms = programs.filter(program => {
    const matchesStatus = statusFilter === 'all' || program.status === statusFilter;
    const matchesClient = clientFilter === 'all' || program.clientName === clientFilter;
    const matchesSearch = !searchTerm || 
      program.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (program.clientName && program.clientName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesStatus && matchesClient && matchesSearch;
  });

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="icon-loader text-4xl text-[var(--primary-color)] mb-4"></div>
        <p>Загрузка программ...</p>
      </div>
    );
  }

  if (showCreateProgram) {
    return (
      <ProgramCreator 
        program={editingProgram}
        onBack={() => {
          setShowCreateProgram(false);
          setEditingProgram(null);
        }} 
        onProgramCreated={handleProgramCreated} 
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <Toast 
        message={toast.message}
        type={toast.type}
        isVisible={toast.visible}
        onClose={hideToast}
      />
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            {user?.role === 'trainer' ? 'Управление программами' : 'Мои программы'}
          </h1>
          <p className="text-[var(--text-secondary)]">
            {user?.role === 'trainer' 
              ? 'Создавайте и управляйте программами тренировок для ваших клиентов'
              : 'Ваши персональные программы тренировок'
            }
          </p>
        </div>
        
        {user && user.role === 'trainer' && (
          <button 
            className="btn-primary"
            onClick={() => setShowCreateProgram(true)}
          >
            <div className="icon-plus text-lg mr-2"></div>
            Создать программу
          </button>
        )}
      </div>

      {/* Фильтры и поиск */}
      <div className="card mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2">Поиск</label>
            <div className="flex gap-2">
              <input
                type="text"
                className="input-field flex-1"
                placeholder="Поиск по названию или клиенту"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                onClick={() => loadPrograms(user)}
                className="btn btn-outline"
                title="Обновить список программ"
              >
                <div className="icon-refresh-cw text-lg"></div>
              </button>
            </div>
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
          
          {user && user.role === 'trainer' && (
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
          )}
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
          <div className="text-2xl font-bold text-[var(--primary-color)]">{programs.length}</div>
          <div className="text-sm text-[var(--text-secondary)]">Всего программ</div>
        </div>
        <div className="card-compact text-center">
          <div className="text-2xl font-bold text-green-600">
            {programs.filter(p => p.status === 'active').length}
          </div>
          <div className="text-sm text-[var(--text-secondary)]">Активные</div>
        </div>
        <div className="card-compact text-center">
          <div className="text-2xl font-bold text-blue-600">
            {programs.filter(p => p.status === 'completed').length}
          </div>
          <div className="text-sm text-[var(--text-secondary)]">Завершенные</div>
        </div>
        <div className="card-compact text-center">
          <div className="text-2xl font-bold text-gray-600">
            {programs.filter(p => !p.clientName || p.clientName === 'Без назначения').length}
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
          filteredPrograms.map(program => (
            <div key={program.id} className="bg-white rounded-xl border border-[var(--border-color)] p-4 hover:shadow-lg transition-all duration-200 mx-0 sm:card-compact">
              {/* Мобильная версия */}
              <div className="block sm:hidden">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">{program.name}</h3>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                      program.status === 'active' ? 'bg-green-100 text-green-800' :
                      program.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {program.status === 'active' ? 'Активна' :
                       program.status === 'completed' ? 'Завершена' : 'Приостановлена'}
                    </span>
                  </div>
                  {user && user.role === 'trainer' && (
                    <div className="flex gap-1 ml-2">
                                <button 
                                  className="btn-secondary"
                                  onClick={() => handlePreviewProgram(program)}
                                >
                                  <div className="icon-eye text-lg mr-2"></div>
                                  Просмотр
                                </button>
                      <button 
                        className="p-2 bg-gray-100 hover:bg-green-50 hover:text-green-600 rounded-lg transition-colors touch-friendly"
                        onClick={(e) => handleAssignProgram(e, program)}
                        title="Назначить клиенту"
                      >
                        <div className="icon-user-plus text-sm"></div>
                      </button>
                      <button 
                        className="p-2 bg-gray-100 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors touch-friendly"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDeleteProgram(e, program);
                        }}
                        title="Удалить программу"
                      >
                        <div className="icon-trash text-sm"></div>
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)] mb-3">
                  <div>
                    <span className="font-medium">Клиент:</span><br/>
                    <span className="text-[var(--text-primary)]">{program.clientName || 'Без назначения'}</span>
                  </div>
                  <div>
                    <span className="font-medium">Тренер:</span><br/>
                    <span className="text-[var(--text-primary)]">{program.trainerName}</span>
                  </div>
                  <div>
                    <span className="font-medium">Создана:</span><br/>
                    <span className="text-[var(--text-primary)]">{new Date(program.createdAt).toLocaleDateString('ru-RU')}</span>
                  </div>
                  <div>
                    <span className="font-medium">Дней:</span><br/>
                    <span className="text-[var(--text-primary)]">{program.days ? program.days.length : 0}</span>
                  </div>
                </div>
                
                {program.description && (
                  <p className="text-xs text-[var(--text-secondary)] mb-3 line-clamp-2">{program.description}</p>
                )}

                {/* Кнопки действий для мобильной версии */}
                {user && user.role === 'client' && (
                  <div className="flex gap-2">
                    <button 
                      className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors touch-friendly"
                      onClick={() => handlePreviewProgram(program)}
                    >
                      <div className="icon-eye text-sm mr-1"></div>
                      Просмотр
                    </button>
                        {program.status === 'active' && program.days && program.days.length > 0 && (
                          <button 
                            className="flex-1 px-3 py-2 bg-gradient-to-r from-[var(--success-color)] to-green-600 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-all touch-friendly"
                            onClick={() => {
                              const programId = program.objectId || program.id;
                              if (programId) {
                                window.location.href = `workout.html?programId=${programId}`;
                              } else {
                                console.error('Program ID not found');
                              }
                            }}
                          >
                            <div className="icon-play text-sm mr-1"></div>
                            Начать тренировку
                          </button>
                        )}
                  </div>
                )}
              </div>

              {/* Десктопная версия */}
              <div className="hidden sm:block">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold">{program.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        program.status === 'active' ? 'bg-green-100 text-green-800' :
                        program.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {program.status === 'active' ? 'Активна' :
                         program.status === 'completed' ? 'Завершена' : 'Приостановлена'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-[var(--text-secondary)]">Клиент: </span>
                        <span className="font-medium">
                          {program.clientName || 'Без назначения'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--text-secondary)]">Тренер: </span>
                        <span className="font-medium">{program.trainerName}</span>
                      </div>
                      <div>
                        <span className="text-[var(--text-secondary)]">Создана: </span>
                        <span>{new Date(program.createdAt).toLocaleDateString('ru-RU')}</span>
                      </div>
                      <div>
                        <span className="text-[var(--text-secondary)]">Дней: </span>
                        <span>{program.days ? program.days.length : 0}</span>
                      </div>
                    </div>
                    
                    {program.description && (
                      <p className="text-[var(--text-secondary)] mt-2">{program.description}</p>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                      {user && user.role === 'trainer' ? (
                        <>
                          <button 
                            className="p-3 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditProgram(program);
                            }}
                            title="Редактировать программу"
                          >
                            <div className="icon-pencil text-lg"></div>
                          </button>
                          <button 
                            className="p-3 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all duration-200"
                            onClick={(e) => handleAssignProgram(e, program)}
                            title="Назначить программу клиенту"
                          >
                            <div className="icon-user-plus text-lg"></div>
                          </button>
                          <button 
                            className="p-3 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDeleteProgram(e, program);
                            }}
                            title="Удалить программу"
                          >
                            <div className="icon-trash text-lg"></div>
                          </button>
                        </>
                      ) : (
                        <>
                          <button 
                            className="btn-secondary"
                            onClick={() => handlePreviewProgram(program)}
                            title="Просмотреть программу"
                          >
                            <div className="icon-eye text-lg"></div>
                          </button>
                          
                          {/* Кнопка для активных программ */}
                          {program.status === 'active' && program.days && program.days.length > 0 && (
                            <button 
                              className="btn-primary"
                              onClick={() => {
                                const programId = program.objectId || program.id;
                                if (programId) {
                                  window.location.href = `workout.html?programId=${programId}`;
                                } else {
                                  console.error('Program ID not found');
                                }
                              }}
                              title="Начать тренировку"
                            >
                              <div className="icon-play text-lg"></div>
                            </button>
                          )}
                          
                          {/* Кнопка перезапуска для завершенных программ */}
                          {(program.status === 'completed' || isProgramCompleted(program.objectId || program.id)) && (
                            <button 
                              className="p-3 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all duration-200"
                              onClick={() => restartProgram(program)}
                              title="Начать программу заново"
                            >
                              <div className="icon-rotate-ccw text-lg"></div>
                            </button>
                          )}
                        </>
                      )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Модальное окно подтверждения удаления */}
      {programToDelete && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setProgramToDelete(null);
          }}
          title="Удалить программу"
          message={`Вы уверены, что хотите удалить программу "${programToDelete.name}"? Это действие нельзя отменить.`}
          onConfirm={confirmDeleteProgram}
          confirmText="Удалить"
          cancelText="Отмена"
          confirmButtonClass="bg-red-600 hover:bg-red-700"
        />
      )}

      {/* Модальное окно просмотра программы */}
      <ProgramPreviewModal
        isOpen={showPreviewModal}
        onClose={() => {
          setShowPreviewModal(false);
          setProgramToPreview(null);
        }}
        program={programToPreview}
      />
    </div>
  );
}
