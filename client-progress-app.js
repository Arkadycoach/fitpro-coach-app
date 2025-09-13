class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Client Progress App Error:', error, errorInfo);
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
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    console.log('🔍 Проверяем авторизацию для страницы статистики клиента');
    const userData = localStorage.getItem('fitpro_user');
    console.log('📄 Данные пользователя из localStorage:', userData);
    
    if (userData) {
      const user = JSON.parse(userData);
      console.log('👤 Пользователь:', user);
      if (user.role === 'client') {
        console.log('✅ Клиент авторизован, показываем статистику');
        setUser(user);
        setLoading(false);
        return;
      }
    }
    
    console.log('❌ Пользователь не авторизован или не клиент, перенаправляем');
    // Если пользователь не авторизован или не клиент, перенаправляем на главную
    window.location.href = 'index.html';
  };

  const handleLogout = () => {
    localStorage.removeItem('fitpro_user');
    localStorage.removeItem('fitpro_current_user');
    window.location.href = 'index.html';
  };

  const handleBack = () => {
    window.location.href = 'index.html';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-light)] flex items-center justify-center">
        <div className="text-center">
          <div className="icon-loader text-4xl text-[var(--primary-color)] mb-4 animate-spin"></div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            Загрузка...
          </h2>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--bg-light)] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-4">
            Доступ запрещен
          </h1>
          <p className="text-[var(--text-secondary)] mb-6">
            Эта страница доступна только для клиентов
          </p>
          <button 
            onClick={() => window.location.href = 'index.html'}
            className="btn-primary"
          >
            На главную
          </button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[var(--bg-light)] mobile-safe-area" data-name="client-progress-app" data-file="client-progress-app.js">
        <Header user={user} onLogout={handleLogout} />
        
        <main className="mobile-container max-w-6xl mx-auto pt-8">
          <ClientProgress user={user} onBack={handleBack} />
        </main>
      </div>
    </ErrorBoundary>
  );
}

// Инициализация
ReactDOM.render(<App />, document.getElementById('root'));
