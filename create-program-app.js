// Mobile and Android back button support utilities
const MobileUtils = {
  setupAndroidBackButton: function() {
    if ('history' in window && 'pushState' in window.history) {
      // Add state for proper back button handling
      if (!window.history.state) {
        window.history.replaceState({ page: 'create-program' }, '', window.location.href);
      }
      
      window.addEventListener('popstate', function(e) {
        e.preventDefault();
        window.location.href = 'index.html';
      });
    }
  },
  
  setupMobileOptimizations: function() {
    document.body.style.touchAction = 'manipulation';
    document.body.classList.add('android-back-support', 'mobile-safe-area');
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
        <div className="min-h-screen flex items-center justify-center mobile-container">
          <div className="text-center px-4">
            <h1 className="text-xl font-bold text-red-600 mb-4">Что-то пошло не так</h1>
            <p className="text-gray-600 mb-4">Извините, произошла непредвиденная ошибка.</p>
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

function CreateProgramApp() {
  try {
    const [user, setUser] = React.useState(null);

    React.useEffect(() => {
      // Setup mobile optimizations
      MobileUtils.setupAndroidBackButton();
      MobileUtils.setupMobileOptimizations();
      
      const savedUser = StorageManager.getUser();
      if (!savedUser || savedUser.role !== 'trainer') {
        window.location.href = 'index.html';
        return;
      }
      setUser(savedUser);
    }, []);

    if (!user) {
      return (
        <div className="min-h-screen flex items-center justify-center mobile-container">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[var(--bg-light)] mobile-safe-area">
        <Header user={user} onLogout={() => {
          StorageManager.clearUser();
          window.location.href = 'index.html';
        }} />
        <div className="container mx-auto px-4 py-6">
          <ProgramCreator />
        </div>
      </div>
    );
  } catch (error) {
    console.error('CreateProgramApp error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <CreateProgramApp />
  </ErrorBoundary>
);