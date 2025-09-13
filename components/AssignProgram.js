function AssignProgram({ user }) {
  try {
    const [programs, setPrograms] = React.useState([]);
    const [clients, setClients] = React.useState([]);
    const [selectedProgram, setSelectedProgram] = React.useState('');
    const [selectedClient, setSelectedClient] = React.useState('');
    const [successModal, setSuccessModal] = React.useState({ isOpen: false });
    const [errorModal, setErrorModal] = React.useState({ isOpen: false });

    React.useEffect(() => {
      loadPrograms();
      loadClients();
    }, [user.id]);

    const loadPrograms = async () => {
      try {
        const allPrograms = await StorageManager.getPrograms();
        const trainerPrograms = allPrograms.filter(p => 
          p.trainerId === user.id && 
          (p.clientName === 'Без назначения' || p.clientName === '')
        );
        setPrograms(trainerPrograms);
      } catch (error) {
        console.error('Ошибка загрузки программ:', error);
      }
    };

    const loadClients = async () => {
      // Проверяем доступность API
      if (typeof trickleListObjects !== 'function') {
        console.log('API недоступно, клиенты не загружены');
        setClients([]);
        return;
      }

      try {
        const allClients = await trickleListObjects('client', 100, true);
        if (allClients && allClients.items && Array.isArray(allClients.items)) {
          const trainerClients = allClients.items.filter(c => 
            c.objectData && c.objectData.trainer_id === user.id
          );
          setClients(trainerClients);
        } else {
          setClients([]);
        }
      } catch (error) {
        console.error('Ошибка загрузки клиентов:', error);
        setClients([]);
      }
    };

    const assignProgram = async () => {
      if (!selectedProgram || !selectedClient) {
        setErrorModal({
          isOpen: true,
          title: 'Ошибка валидации',
          message: 'Выберите программу и клиента'
        });
        return;
      }

      try {
        const program = programs.find(p => p.id === selectedProgram);
        const client = clients.find(c => c.objectId === selectedClient);
        
        if (!program || !client) {
          setErrorModal({
            isOpen: true,
            title: 'Ошибка',
            message: 'Программа или клиент не найдены'
          });
          return;
        }

        // Обновляем существующую программу вместо создания новой
        const updatedProgram = {
          ...program,
          clientName: client.objectData.name,
          status: 'active',
          updatedAt: new Date().toISOString()
        };

        await StorageManager.saveProgram(updatedProgram);
        setSuccessModal({
          isOpen: true,
          title: 'Успешно!',
          message: 'Программа успешно назначена клиенту!'
        });
        
        setTimeout(() => {
          setSelectedProgram('');
          setSelectedClient('');
          window.location.href = 'my-programs.html';
        }, 1500);
      } catch (error) {
        console.error('Ошибка назначения программы:', error);
        setErrorModal({
          isOpen: true,
          title: 'Ошибка',
          message: 'Ошибка при назначении программы'
        });
      }
    };

    return (
      <div className="max-w-4xl mx-auto px-4 py-8" data-name="assign-program" data-file="components/AssignProgram.js">
        <div className="mb-8">
          <button
            onClick={() => window.location.href = 'index.html'}
            className="btn-secondary mb-4"
          >
            ← Назад к дашборду
          </button>
          
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            Назначить программу клиенту
          </h1>
          <p className="text-[var(--text-secondary)]">
            Выберите программу-шаблон и клиента для назначения
          </p>
        </div>

        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">
                Выберите программу
              </label>
              {programs.length === 0 ? (
                <div className="text-center py-8 text-[var(--text-secondary)]">
                  <div className="icon-clipboard-list text-3xl mb-3"></div>
                  <p>Нет доступных программ-шаблонов</p>
                  <button
                    onClick={() => window.location.href = 'create-program.html'}
                    className="btn-primary mt-4"
                  >
                    Создать программу
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {programs.map(program => (
                    <ProgramOption
                      key={program.id}
                      program={program}
                      selected={selectedProgram === program.id}
                      onSelect={() => setSelectedProgram(program.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">
                Выберите клиента
              </label>
              {clients.length === 0 ? (
                <div className="text-center py-8 text-[var(--text-secondary)]">
                  <div className="icon-users text-3xl mb-3"></div>
                  <p>Нет клиентов</p>
                  <button
                    onClick={() => window.location.href = 'clients-management.html'}
                    className="btn-primary mt-4"
                  >
                    Добавить клиента
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {clients.map(client => (
                    <ClientOption
                      key={client.objectId}
                      client={client}
                      selected={selectedClient === client.objectId}
                      onSelect={() => setSelectedClient(client.objectId)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center pt-6 border-t border-[var(--border-color)]">
            <button
              onClick={() => window.location.href = 'my-programs.html'}
              className="btn-secondary"
            >
              Отмена
            </button>
            <button
              onClick={assignProgram}
              disabled={!selectedProgram || !selectedClient}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                selectedProgram && selectedClient
                  ? 'bg-[var(--primary-color)] text-white hover:bg-[var(--primary-light)] transform hover:scale-105 shadow-md'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Назначить программу
            </button>
          </div>
        </div>

        {/* Модальные окна */}
        <SuccessModal
          isOpen={successModal.isOpen}
          onClose={() => setSuccessModal({ isOpen: false })}
          title={successModal.title}
          message={successModal.message}
        />

        <ErrorModal
          isOpen={errorModal.isOpen}
          onClose={() => setErrorModal({ isOpen: false })}
          title={errorModal.title}
          message={errorModal.message}
        />
      </div>
    );
  } catch (error) {
    console.error('AssignProgram component error:', error);
    return null;
  }
}

function ProgramOption({ program, selected, onSelect }) {
  return (
    <div
      onClick={onSelect}
      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
        selected
          ? 'border-[var(--accent-color)] bg-blue-50'
          : 'border-[var(--border-color)] hover:border-[var(--accent-color)] hover:shadow-md'
      }`}
    >
      <h4 className="font-semibold text-[var(--text-primary)]">{program.name}</h4>
      <p className="text-sm text-[var(--text-secondary)] mt-1">
        {program.days.length} дней тренировок
      </p>
    </div>
  );
}

function ClientOption({ client, selected, onSelect }) {
  return (
    <div
      onClick={onSelect}
      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
        selected
          ? 'border-[var(--accent-color)] bg-blue-50'
          : 'border-[var(--border-color)] hover:border-[var(--accent-color)] hover:shadow-md'
      }`}
    >
      <h4 className="font-semibold text-[var(--text-primary)]">{client.objectData.name}</h4>
      <p className="text-sm text-[var(--text-secondary)] mt-1">
        {client.objectData.email}
      </p>
    </div>
  );
}