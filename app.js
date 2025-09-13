// Mobile and Android back button support utilities
const MobileUtils = {
  setupAndroidBackButton: function() {
    if ('history' in window && 'pushState' in window.history) {
      window.addEventListener('popstate', function(e) {
        // Handle back button for main page - prevent default browser behavior
        e.preventDefault();
        // For main page, we might want to exit app or show confirmation
      });
    }
  },
  
  setupMobileOptimizations: function() {
    document.body.style.touchAction = 'manipulation';
    document.body.classList.add('android-back-support', 'mobile-safe-area');
    
    // Prevent zoom on input focus (iOS)
    const viewportMeta = document.querySelector('meta[name="viewport"]');
    if (viewportMeta && /iPhone|iPad|iPod/.test(navigator.userAgent)) {
      viewportMeta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
    }
  }
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-light)] mobile-container">
          <div className="text-center px-4">
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-4">Что-то пошло не так</h1>
            <p className="text-[var(--text-secondary)] mb-4">Извините, произошла непредвиденная ошибка.</p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary touch-friendly"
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
  try {
    const [currentUser, setCurrentUser] = React.useState(null);
    const [userRole, setUserRole] = React.useState(null);
    const [showClientForm, setShowClientForm] = React.useState(false);

    // Функция для проверки заполненности профиля
    const isProfileComplete = (user) => {
      if (!user.profile) return false;
      
      // Проверяем основные поля анкеты
      const requiredFields = ['age', 'gender', 'height', 'weight', 'activityLevel', 'goal'];
      return requiredFields.every(field => user.profile[field] && user.profile[field] !== '');
    };

    React.useEffect(() => {
      // Setup mobile optimizations
      MobileUtils.setupAndroidBackButton();
      MobileUtils.setupMobileOptimizations();
      
      // Инициализируем StorageManager при запуске
      StorageManager.initialize().then(result => {
        if (result && result.offline) {
          console.log('Приложение работает в автономном режиме');
        } else if (result && result.success) {
          console.log('StorageManager успешно инициализирован');
        }
      }).catch(error => {
        console.error('Ошибка инициализации:', error);
        // Продолжаем работу в автономном режиме
      });

      const savedUser = StorageManager.getUser();
      console.log('Проверка сохраненного пользователя:', savedUser);
      
      if (savedUser && savedUser.id) {
        setCurrentUser(savedUser);
        setUserRole(savedUser.role);
        
        // Проверяем, нужно ли показать анкету клиента (только если профиль не заполнен)
        if (savedUser.role === 'client' && !isProfileComplete(savedUser)) {
          setShowClientForm(true);
        }
      } else {
        console.log('Пользователь не авторизован, показываем форму входа');
        setCurrentUser(null);
        setUserRole(null);
        setShowClientForm(false);
      }
    }, []);

    const handleLogin = async (user) => {
      console.log('Авторизация пользователя:', user);
      
      // Убеждаемся что у пользователя есть все необходимые поля
      const completeUser = {
        id: user.id || user.email || Date.now().toString(),
        name: user.name || 'Пользователь',
        email: user.email || '',
        username: user.username || (user.email ? user.email.split('@')[0] : 'user'),
        role: user.role || 'client',
        phone: user.phone || '',
        age: user.age || '',
        gender: user.gender || '',
        bio: user.bio || '',
        avatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&size=200&background=1a365d&color=fff`,
        ...user
      };
      
      setCurrentUser(completeUser);
      setUserRole(completeUser.role);
      
      // Проверяем, нужно ли показать анкету клиента
      if (completeUser.role === 'client' && !completeUser.profile) {
        setShowClientForm(true);
      }
      
      // Сохраняем в localStorage
      localStorage.setItem('fitpro_current_user', JSON.stringify(completeUser));
      console.log('Данные пользователя сохранены в localStorage:', completeUser);
      
      try {
        await StorageManager.saveUser(completeUser);
      } catch (error) {
        console.log('Пользователь авторизован локально, синхронизация позже:', error.message);
      }
    };

    const handleLogout = () => {
      console.log('Выход из системы...');
      
      // Очищаем все данные
      setCurrentUser(null);
      setUserRole(null);
      setShowClientForm(false);
      
      // Очищаем через StorageManager (удаляет оба ключа)
      StorageManager.clearUser();
      
      // Принудительно перезагружаем страницу для полной очистки
      window.location.href = 'index.html';
    };

    const handleClientFormSubmit = (profileData) => {
      const updatedUser = { 
        ...currentUser, 
        // Обновляем основную информацию пользователя из анкеты
        name: profileData.name || currentUser.name,
        username: profileData.username || currentUser.username,
        email: profileData.email || currentUser.email,
        phone: profileData.phone || currentUser.phone,
        bio: profileData.bio || currentUser.bio,
        avatar: profileData.avatar || currentUser.avatar,
        // Сохраняем все данные в профиль
        profile: profileData
      };
      
      setCurrentUser(updatedUser);
      setShowClientForm(false);
      
      // Сохраняем обновленные данные
      localStorage.setItem('fitpro_current_user', JSON.stringify(updatedUser));
      
      try {
        StorageManager.saveUser(updatedUser);
      } catch (error) {
        console.log('Профиль сохранен локально:', error.message);
      }
    };

    const handleClientFormCancel = () => {
      console.log('Отмена заполнения анкеты');
      setShowClientForm(false);
      
      // Если пользователь отменил заполнение анкеты, создаем пустой профиль
      // чтобы анкета больше не запрашивалась
      const updatedUser = { 
        ...currentUser, 
        profile: { 
          name: currentUser.name || '',
          email: currentUser.email || '',
          // Пустой профиль, но он существует
        }
      };
      
      setCurrentUser(updatedUser);
      localStorage.setItem('fitpro_current_user', JSON.stringify(updatedUser));
      
      try {
        StorageManager.saveUser(updatedUser);
      } catch (error) {
        console.log('Профиль сохранен локально:', error.message);
      }
    };

    if (!currentUser) {
      return (
        <div className="min-h-screen bg-[var(--bg-light)] mobile-safe-area" data-name="app" data-file="app.js">
          <Header />
          <div className="mobile-container">
            <AuthForm onLogin={handleLogin} />
          </div>
        </div>
      );
    }

    // Показываем объединенную форму профиля при первом входе
    if (showClientForm) {
      return (
        <div className="min-h-screen bg-[var(--bg-light)] mobile-safe-area" data-name="app" data-file="app.js">
          <Header user={currentUser} onLogout={handleLogout} />
          <div className="mobile-container">
            <UnifiedProfileForm 
              onSave={handleClientFormSubmit} 
              onCancel={handleClientFormCancel}
            />
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[var(--bg-light)] mobile-safe-area" data-name="app" data-file="app.js">
        <Header user={currentUser} onLogout={handleLogout} />
        <div className="mobile-container">
          <UserRole role={userRole} user={currentUser} />
        </div>
      </div>
    );
  } catch (error) {
    console.error('App component error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);