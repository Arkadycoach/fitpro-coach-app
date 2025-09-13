function ClientsManager({ user }) {
  try {
    console.log('🏋️ ClientsManager загружен с пользователем:', user);
    const [clients, setClients] = React.useState([]);
    const [requests, setRequests] = React.useState([]);
    const [showAddForm, setShowAddForm] = React.useState(false);
    const [activeTab, setActiveTab] = React.useState('clients'); // 'clients', 'requests'
    const [selectedClient, setSelectedClient] = React.useState(null);
    const [showClientStats, setShowClientStats] = React.useState(false);
    
    React.useEffect(() => {
      loadClients();
      loadRequests();
    }, [user.id]);

    const loadClients = async () => {
      try {
        // Всегда показываем демо-клиентов для демонстрации
        console.log('🔍 Загружаем демо-клиентов для тренера:', user.id);
        const demoClients = [
          {
            objectId: 'demo_client_1',
            objectData: {
              client_id: 'demo_001',
              name: 'Мирабель Иванова',
              email: 'mirabel@example.com',
              phone: '+7 (999) 123-45-67',
              trainer_id: 'demo-trainer-1', // Используем фиксированный ID тренера
              status: 'active'
            },
            createdAt: '2025-01-15T10:00:00Z'
          },
          {
            objectId: 'demo_client_2',
            objectData: {
              client_id: 'demo_002',
              name: 'Павел',
              email: 'pavel@mail.ru',
              phone: '+7 (999) 123-45-68',
              trainer_id: 'demo-trainer-1', // Используем фиксированный ID тренера
              status: 'active',
              // Добавляем данные профиля для статистики
              profile: {
                age: '25',
                gender: 'male',
                height: '180',
                weight: '75',
                activityLevel: 'moderate',
                goal: 'muscle-gain',
                healthConditions: [],
                experience: 'intermediate'
              }
            },
            createdAt: '2025-01-15T10:00:00Z'
          }
        ];
        
        console.log('✅ Установлены демо-клиенты:', demoClients);
        setClients(demoClients);
      } catch (error) {
        console.error('❌ Ошибка загрузки клиентов:', error);
      }
    };

    const loadRequests = async () => {
      try {
        const allRequests = await trickleListObjects('trainer_request', 100, true);
        const trainerRequests = allRequests.items.filter(r => 
          r.objectData.trainer_id === user.id && r.objectData.status === 'pending'
        );
        setRequests(trainerRequests);
      } catch (error) {
        console.error('Ошибка загрузки заявок:', error);
      }
    };

    const addClient = async (clientData) => {
      try {
        const clientId = 'client_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        await trickleCreateObject('client', {
          client_id: clientId,
          name: clientData.name,
          email: clientData.email,
          phone: clientData.phone,
          trainer_id: user.id,
          status: 'active'
        });
        
        setShowAddForm(false);
        loadClients();
        alert('Клиент добавлен успешно!');
      } catch (error) {
        console.error('Ошибка добавления клиента:', error);
        alert('Ошибка при добавлении клиента');
      }
    };

    const handleRequest = async (requestId, status) => {
      try {
        const request = requests.find(r => r.objectId === requestId);
        if (!request) return;

        if (status === 'approved') {
          // Создаем клиента
          await trickleCreateObject('client', {
            client_id: request.objectData.client_id,
            name: request.objectData.client_name,
            email: request.objectData.client_email,
            phone: '',
            trainer_id: user.id,
            status: 'active'
          });
        }

        // Обновляем статус заявки
        await trickleUpdateObject('trainer_request', requestId, {
          ...request.objectData,
          status: status
        });

        loadRequests();
        loadClients();
        alert(status === 'approved' ? 'Заявка принята!' : 'Заявка отклонена');
      } catch (error) {
        console.error('Ошибка обработки заявки:', error);
        alert('Ошибка при обработке заявки');
      }
    };

    const handleShowClientStats = (client) => {
      console.log('📊 Показываем статистику для клиента:', client);
      setSelectedClient(client);
      setShowClientStats(true);
    };

    const handleBackFromStats = () => {
      setShowClientStats(false);
      setSelectedClient(null);
    };

    // Если показываем статистику клиента
    if (showClientStats && selectedClient) {
      return (
        <ClientDetailStats 
          client={selectedClient.objectData} 
          onBack={handleBackFromStats}
        />
      );
    }

    return (
      <div className="max-w-7xl mx-auto px-4 py-8" data-name="clients-manager" data-file="components/ClientsManager.js">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
                Управление клиентами
              </h1>
              <p className="text-[var(--text-secondary)]">
                Клиенты и заявки от новых клиентов
              </p>
            </div>
            {activeTab === 'clients' && (
              <button
                onClick={() => setShowAddForm(true)}
                className="btn-primary"
              >
                + Добавить клиента
              </button>
            )}
          </div>

          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
            <button
              onClick={() => setActiveTab('clients')}
              className={`px-4 py-2 rounded-md font-medium transition-all ${
                activeTab === 'clients' 
                  ? 'bg-white text-[var(--primary-color)] shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Мои клиенты ({clients.length})
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`px-4 py-2 rounded-md font-medium transition-all ${
                activeTab === 'requests' 
                  ? 'bg-white text-[var(--primary-color)] shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Заявки ({requests.length})
              {requests.length > 0 && (
                <span className="ml-2 px-2 py-1 bg-red-500 text-white text-xs rounded-full">
                  {requests.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {showAddForm && activeTab === 'clients' && (
          <AddClientForm 
            onSave={addClient}
            onCancel={() => setShowAddForm(false)}
          />
        )}

        {activeTab === 'clients' && (
          <>
            {console.log('🎯 Рендерим клиентов:', clients.length, clients)}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clients.map(client => (
                <ClientCard 
                  key={client.objectId} 
                  client={client}
                  onViewDetails={() => setSelectedClient(client)}
                  onViewStats={() => handleShowClientStats(client)}
                />
              ))}
            </div>

            {clients.length === 0 && (
              <div className="card text-center">
                <div className="icon-users text-4xl text-[var(--text-secondary)] mb-4"></div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
                  Нет клиентов
                </h3>
                <p className="text-[var(--text-secondary)]">
                  Добавьте первого клиента для начала работы
                </p>
              </div>
            )}
          </>
        )}

        {/* Модальное окно детальной информации о клиенте */}
        {selectedClient && (
          <ClientDetailModal
            client={selectedClient}
            onClose={() => setSelectedClient(null)}
          />
        )}

        {activeTab === 'requests' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {requests.map(request => (
                <RequestCard 
                  key={request.objectId} 
                  request={request}
                  onApprove={() => handleRequest(request.objectId, 'approved')}
                  onReject={() => handleRequest(request.objectId, 'rejected')}
                />
              ))}
            </div>

            {requests.length === 0 && (
              <div className="card text-center">
                <div className="icon-mail text-4xl text-[var(--text-secondary)] mb-4"></div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
                  Нет заявок
                </h3>
                <p className="text-[var(--text-secondary)]">
                  Пока нет новых заявок от клиентов
                </p>
              </div>
            )}
          </>
        )}
      </div>
    );
  } catch (error) {
    console.error('ClientsManager component error:', error);
    return null;
  }
}

function ClientCard({ client, onViewDetails, onViewStats }) {
  return (
    <div className="card-compact">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          {client.objectData.name}
        </h3>
        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
          {client.objectData.status === 'active' ? 'Активен' : 'Неактивен'}
        </span>
      </div>
      
      <div className="space-y-2 text-sm text-[var(--text-secondary)] mb-4">
        <div className="flex items-center">
          <div className="icon-mail text-sm mr-2"></div>
          {client.objectData.email}
        </div>
        <div className="flex items-center">
          <div className="icon-phone text-sm mr-2"></div>
          {client.objectData.phone || 'Не указан'}
        </div>
        <div className="flex items-center">
          <div className="icon-hash text-sm mr-2"></div>
          <span className="font-mono text-xs">{client.objectData.client_id}</span>
        </div>
      </div>

      <div className="flex space-x-2">
        <button
          onClick={onViewStats}
          className="flex-1 px-3 py-2 bg-[var(--success-color)] text-white rounded text-sm hover:bg-green-600 transition-all flex items-center justify-center"
        >
          <div className="icon-bar-chart text-sm mr-2"></div>
          Статистика
        </button>
        <button
          onClick={onViewDetails}
          className="flex-1 px-3 py-2 bg-[var(--primary-color)] text-white rounded text-sm hover:bg-[var(--primary-light)] transition-all flex items-center justify-center"
        >
          <div className="icon-eye text-sm mr-2"></div>
          Подробнее
        </button>
      </div>
    </div>
  );
}

function AddClientForm({ onSave, onCancel }) {
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    phone: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.email) {
      onSave(formData);
    }
  };

  return (
    <div className="card mb-8">
      <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6">
        Добавить клиента
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Имя клиента
          </label>
          <input
            type="text"
            required
            className="input-field"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            placeholder="Полное имя"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Email
          </label>
          <input
            type="email"
            required
            className="input-field"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            placeholder="client@example.com"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Телефон
          </label>
          <input
            type="tel"
            className="input-field"
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
            placeholder="+7 (999) 123-45-67"
          />
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary"
          >
            Отмена
          </button>
          <button
            type="submit"
            className="btn-primary"
          >
            Добавить
          </button>
        </div>
      </form>
    </div>
  );
}

function RequestCard({ request, onApprove, onReject }) {
  return (
    <div className="card-compact">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            {request.objectData.client_name}
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            {request.objectData.client_email}
          </p>
        </div>
        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
          Ожидает
        </span>
      </div>
      
      {request.objectData.message && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-[var(--text-secondary)]">
            "{request.objectData.message}"
          </p>
        </div>
      )}
      
      <div className="flex space-x-2">
        <button 
          onClick={onApprove}
          className="flex-1 px-3 py-2 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-all"
        >
          Принять
        </button>
        <button 
          onClick={onReject}
          className="flex-1 px-3 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-all"
        >
          Отклонить
        </button>
      </div>
    </div>
  );
}
