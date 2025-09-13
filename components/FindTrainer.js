function FindTrainer({ user }) {
  try {
    const [trainers, setTrainers] = React.useState([]);
    const [myRequests, setMyRequests] = React.useState([]);
    const [activeTab, setActiveTab] = React.useState('trainers');

    React.useEffect(() => {
      loadTrainers();
      loadMyRequests();
    }, [user.id]);

    const loadTrainers = async () => {
      try {
        const allUsers = await trickleListObjects('user_auth', 100, true);
        const trainerUsers = allUsers.items.filter(u => u.objectData.role === 'trainer');
        setTrainers(trainerUsers);
      } catch (error) {
        console.error('Ошибка загрузки тренеров:', error);
      }
    };

    const loadMyRequests = async () => {
      try {
        const allRequests = await trickleListObjects('trainer_request', 100, true);
        const clientRequests = allRequests.items.filter(r => 
          r.objectData.client_email === user.email
        );
        setMyRequests(clientRequests);
      } catch (error) {
        console.error('Ошибка загрузки заявок:', error);
      }
    };

    const sendRequest = async (trainer, message) => {
      try {
        await trickleCreateObject('trainer_request', {
          client_id: user.id,
          client_name: user.name,
          client_email: user.email,
          trainer_id: trainer.objectId,
          trainer_name: trainer.objectData.name,
          status: 'pending',
          message: message
        });
        
        alert('Заявка отправлена!');
        loadMyRequests();
      } catch (error) {
        console.error('Ошибка отправки заявки:', error);
        alert('Ошибка при отправке заявки');
      }
    };

    return (
      <div className="max-w-7xl mx-auto px-4 py-8" data-name="find-trainer" data-file="components/FindTrainer.js">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            Найти тренера
          </h1>
          <p className="text-[var(--text-secondary)]">
            Выберите тренера и отправьте заявку на персональные тренировки
          </p>

          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mt-6">
            <button
              onClick={() => setActiveTab('trainers')}
              className={`px-4 py-2 rounded-md font-medium transition-all ${
                activeTab === 'trainers' 
                  ? 'bg-white text-[var(--primary-color)] shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Доступные тренеры ({trainers.length})
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`px-4 py-2 rounded-md font-medium transition-all ${
                activeTab === 'requests' 
                  ? 'bg-white text-[var(--primary-color)] shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Мои заявки ({myRequests.length})
            </button>
          </div>
        </div>

        {activeTab === 'trainers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trainers.map(trainer => (
              <TrainerCard 
                key={trainer.objectId} 
                trainer={trainer}
                onSendRequest={sendRequest}
                hasActiveRequest={myRequests.some(r => 
                  r.objectData.trainer_id === trainer.objectId && 
                  r.objectData.status === 'pending'
                )}
              />
            ))}
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myRequests.map(request => (
              <MyRequestCard key={request.objectId} request={request} />
            ))}
          </div>
        )}

        {trainers.length === 0 && activeTab === 'trainers' && (
          <div className="card text-center">
            <div className="icon-users text-4xl text-[var(--text-secondary)] mb-4"></div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
              Нет доступных тренеров
            </h3>
            <p className="text-[var(--text-secondary)]">
              Пока нет зарегистрированных тренеров
            </p>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('FindTrainer component error:', error);
    return null;
  }
}

function TrainerCard({ trainer, onSendRequest, hasActiveRequest }) {
  const [showRequestForm, setShowRequestForm] = React.useState(false);
  const [message, setMessage] = React.useState('');

  const handleSendRequest = () => {
    onSendRequest(trainer, message);
    setMessage('');
    setShowRequestForm(false);
  };

  return (
    <div className="card-compact">
      <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
        {trainer.objectData.name}
      </h3>
      <p className="text-sm text-[var(--text-secondary)] mb-4">
        {trainer.objectData.email}
      </p>
      
      {showRequestForm ? (
        <div className="space-y-3">
          <textarea
            placeholder="Расскажите о себе и ваших целях..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2 border border-[var(--border-color)] rounded text-sm resize-none"
            rows="3"
          />
          <div className="flex space-x-2">
            <button 
              onClick={handleSendRequest}
              className="flex-1 px-3 py-2 bg-[var(--primary-color)] text-white rounded text-sm hover:bg-[var(--primary-light)] transition-all"
            >
              Отправить
            </button>
            <button 
              onClick={() => setShowRequestForm(false)}
              className="px-3 py-2 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400 transition-all"
            >
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <button 
          onClick={() => setShowRequestForm(true)}
          disabled={hasActiveRequest}
          className={`w-full px-3 py-2 rounded text-sm transition-all ${
            hasActiveRequest 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-[var(--accent-color)] text-white hover:opacity-90'
          }`}
        >
          {hasActiveRequest ? 'Заявка отправлена' : 'Отправить заявку'}
        </button>
      )}
    </div>
  );
}

function MyRequestCard({ request }) {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Ожидает';
      case 'approved': return 'Принята';
      case 'rejected': return 'Отклонена';
      default: return 'Неизвестно';
    }
  };

  return (
    <div className="card-compact">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            {request.objectData.trainer_name}
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            Заявка от {new Date(request.createdAt).toLocaleDateString('ru-RU')}
          </p>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadge(request.objectData.status)}`}>
          {getStatusText(request.objectData.status)}
        </span>
      </div>
      
      {request.objectData.message && (
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-[var(--text-secondary)]">
            "{request.objectData.message}"
          </p>
        </div>
      )}
    </div>
  );
}