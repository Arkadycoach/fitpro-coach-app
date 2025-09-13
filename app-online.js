// Основное приложение FitPro Coach (Онлайн версия)
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-light)] flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-4">
              Произошла ошибка
            </h1>
            <button 
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Обновить страницу
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  const [currentUser, setCurrentUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [showClientForm, setShowClientForm] = React.useState(false);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      setLoading(true);
      console.log('🔍 Проверяем авторизацию...');
      
      const user = await SupabaseStorageManager.getCurrentUser();
      console.log('👤 Текущий пользователь:', user);
      
      if (user) {
        setCurrentUser(user);
        
        // Проверяем, нужно ли показать форму анкеты
        if (user.role === 'client') {
          const profile = await SupabaseStorageManager.getClientProfile(user.id);
          if (!profile || !isProfileComplete(profile)) {
            setShowClientForm(true);
          }
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('❌ Ошибка проверки авторизации:', error);
      setError('Ошибка подключения к серверу');
      setLoading(false);
    }
  };

  const handleLogin = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔐 Попытка входа:', email);
      const user = await SupabaseStorageManager.login(email, password);
      
      console.log('✅ Успешный вход:', user);
      setCurrentUser(user);
      
      // Проверяем, нужно ли показать форму анкеты
      if (user.role === 'client') {
        const profile = await SupabaseStorageManager.getClientProfile(user.id);
        if (!profile || !isProfileComplete(profile)) {
          setShowClientForm(true);
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('❌ Ошибка входа:', error);
      setError(error.message || 'Ошибка входа');
      setLoading(false);
    }
  };

  const handleRegister = async (email, password, userData) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📝 Попытка регистрации:', email);
      const user = await SupabaseStorageManager.register(email, password, userData);
      
      console.log('✅ Успешная регистрация:', user);
      setError(null);
      setLoading(false);
      
      // Показываем сообщение об успешной регистрации
      alert('Регистрация успешна! Проверьте email для подтверждения аккаунта.');
      
    } catch (error) {
      console.error('❌ Ошибка регистрации:', error);
      setError(error.message || 'Ошибка регистрации');
      setLoading(false);
    }
  };

  const handleClientFormSubmit = async (profileData) => {
    try {
      setLoading(true);
      
      console.log('💾 Сохранение профиля клиента:', profileData);
      
      // Обновляем данные пользователя
      const updatedUser = {
        ...currentUser,
        name: profileData.name || currentUser.name,
        username: profileData.username || currentUser.username,
        email: profileData.email || currentUser.email,
        phone: profileData.phone || currentUser.phone,
        bio: profileData.bio || currentUser.bio,
        avatar: profileData.avatar || currentUser.avatar
      };
      
      // Сохраняем профиль в базе данных
      await SupabaseStorageManager.saveClientProfile(currentUser.id, profileData);
      
      // Обновляем локальное состояние
      setCurrentUser(updatedUser);
      setShowClientForm(false);
      setLoading(false);
      
      console.log('✅ Профиль сохранен');
      
    } catch (error) {
      console.error('❌ Ошибка сохранения профиля:', error);
      setError('Ошибка сохранения профиля');
      setLoading(false);
    }
  };

  const handleClientFormCancel = () => {
    setShowClientForm(false);
    // Создаем минимальный профиль, чтобы форма не показывалась снова
    const minimalProfile = {
      age: '25',
      gender: 'male',
      height: '180',
      weight: '70',
      activityLevel: 'moderate',
      goal: 'maintenance',
      healthConditions: [],
      experience: 'beginner'
    };
    
    // Сохраняем минимальный профиль
    SupabaseStorageManager.saveClientProfile(currentUser.id, minimalProfile)
      .catch(error => console.error('Ошибка сохранения минимального профиля:', error));
  };

  const handleLogout = async () => {
    try {
      console.log('🚪 Выход из системы');
      await SupabaseStorageManager.logout();
      setCurrentUser(null);
      setShowClientForm(false);
      setError(null);
    } catch (error) {
      console.error('❌ Ошибка выхода:', error);
    }
  };

  const isProfileComplete = (profile) => {
    if (!profile) return false;
    
    const requiredFields = ['age', 'gender', 'height', 'weight', 'activityLevel', 'goal'];
    return requiredFields.every(field => profile[field] && profile[field] !== '');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-light)] flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            Загрузка...
          </h2>
          <p className="text-[var(--text-secondary)] mt-2">
            Подключение к серверу
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--bg-light)] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="icon-alert-circle text-4xl text-[var(--error-color)] mb-4"></div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-4">
            Ошибка подключения
          </h1>
          <p className="text-[var(--text-secondary)] mb-6">
            {error}
          </p>
          <div className="space-y-3">
            <button 
              onClick={() => window.location.reload()}
              className="btn-primary w-full"
            >
              Попробовать снова
            </button>
            <button 
              onClick={() => window.location.href = 'index.html'}
              className="btn-secondary w-full"
            >
              Локальная версия
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showClientForm && currentUser) {
    return (
      <div className="min-h-screen bg-[var(--bg-light)] mobile-safe-area">
        <div className="mobile-container max-w-4xl mx-auto pt-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-4">
              Добро пожаловать в FitPro!
            </h1>
            <p className="text-[var(--text-secondary)]">
              Заполните анкету для создания персональной программы тренировок
            </p>
          </div>
          
          <UnifiedProfileForm
            initialData={{
              name: currentUser.name,
              username: currentUser.username,
              email: currentUser.email,
              phone: currentUser.phone,
              bio: currentUser.bio,
              avatar: currentUser.avatar,
              age: '',
              gender: '',
              height: '',
              weight: '',
              activityLevel: '',
              goal: '',
              healthConditions: [],
              medications: '',
              allergies: '',
              injuries: '',
              experience: ''
            }}
            onSubmit={handleClientFormSubmit}
            onCancel={handleClientFormCancel}
            loading={loading}
          />
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--bg-light)] to-gray-100 mobile-safe-area">
        <div className="mobile-container max-w-md mx-auto pt-16">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-[var(--primary-color)] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <div className="icon-dumbbell text-3xl text-white"></div>
            </div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
              FitPro Coach
            </h1>
            <p className="text-[var(--text-secondary)]">
              Профессиональная платформа для тренеров и клиентов
            </p>
          </div>

          <div className="card">
            <LoginForm 
              onLogin={handleLogin}
              onRegister={handleRegister}
              loading={loading}
            />
          </div>

          <div className="text-center mt-6">
            <p className="text-sm text-[var(--text-secondary)]">
              Демо доступы:
            </p>
            <div className="mt-2 space-y-1 text-xs text-[var(--text-light)]">
              <p><strong>Тренер:</strong> trainer@fitpro.ru / 123456</p>
              <p><strong>Клиент:</strong> pavel@mail.ru / 123456</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[var(--bg-light)] mobile-safe-area">
        <Header user={currentUser} onLogout={handleLogout} />
        
        <main className="mobile-container max-w-7xl mx-auto pt-8">
          <UserRole role={currentUser.role} user={currentUser} />
        </main>
      </div>
    </ErrorBoundary>
  );
}

// Инициализация
ReactDOM.render(<App />, document.getElementById('root'));
