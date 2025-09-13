function ProfileApp() {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    console.log('Инициализация профиля...');
    
    try {
      // Проверяем данные пользователя в localStorage
      const savedUser = localStorage.getItem('fitpro_current_user');
      console.log('Сохраненный пользователь:', savedUser);
      
      if (savedUser) {
        const userData = JSON.parse(savedUser);
        console.log('Парсим данные пользователя:', userData);
        
        if (userData && (userData.email || userData.id)) {
          const processedUser = {
            id: userData.id || userData.email || Date.now().toString(),
            name: userData.name || 'Пользователь',
            email: userData.email || '',
            username: userData.username || (userData.email ? userData.email.split('@')[0] : 'user'),
            role: userData.role || 'client',
            phone: userData.phone || '',
            age: userData.age || '',
            gender: userData.gender || '',
            bio: userData.bio || '',
            avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || 'User')}&size=200&background=1a365d&color=fff`,
            ...userData
          };
          
          console.log('Обработанные данные пользователя:', processedUser);
          setUser(processedUser);
          setLoading(false);
          return;
        }
      }
      
      console.log('Пользователь не авторизован или данные неполные');
      setError('Необходимо войти в систему');
      setLoading(false);
      
    } catch (err) {
      console.error('Ошибка загрузки пользователя:', err);
      setError('Ошибка загрузки профиля');
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('fitpro_current_user');
    window.location.href = 'index.html';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-light)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary-color)] mx-auto mb-4"></div>
          <p className="text-[var(--text-secondary)]">Загрузка профиля...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-light)]">
        <div className="card text-center max-w-md mx-auto">
          <div className="icon-user-x text-4xl text-red-500 mb-4"></div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
            {error || 'Пользователь не найден'}
          </h3>
          <p className="text-[var(--text-secondary)] mb-4">
            Пожалуйста, войдите в систему для доступа к профилю
          </p>
          <button 
            onClick={() => window.location.href = 'index.html'}
            className="btn-primary"
          >
            На главную страницу
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-light)]">
      <Header 
        user={user} 
        onLogout={handleLogout}
        showNav={false}
      />
      
      <main className="mobile-container max-w-6xl mx-auto pt-8">
        <UnifiedProfile user={user} setUser={setUser} />
      </main>
    </div>
  );
}

// Инициализация
try {
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(<ProfileApp />);
} catch (error) {
  console.error('Ошибка инициализации приложения:', error);
  document.getElementById('root').innerHTML = `
    <div class="min-h-screen flex items-center justify-center bg-gray-100">
      <div class="text-center">
        <h2 class="text-xl font-bold text-red-600 mb-2">Ошибка загрузки</h2>
        <p class="text-gray-600">Перезагрузите страницу</p>
      </div>
    </div>
  `;
}
