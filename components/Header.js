function Header({ user, onLogout }) {
  try {
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
    
    const getNavigationLinks = () => {
      if (!user) return [];
      
      if (user.role === 'trainer') {
        return [
          { href: 'index.html', label: 'Главная', icon: 'home' },
          { href: 'create-program.html', label: 'Создать', icon: 'plus-circle' },
          { href: 'my-programs.html', label: 'Программы', icon: 'list' },
          { href: 'clients-management.html', label: 'Клиенты', icon: 'users' },
          { href: 'exercise-library.html', label: 'Упражнения', icon: 'dumbbell' }
        ];
      } else {
        return [
          { href: 'index.html', label: 'Главная', icon: 'home' },
          { href: 'my-programs.html', label: 'Программы', icon: 'list' },
          { href: 'find-trainer.html', label: 'Тренер', icon: 'search' }
        ];
      }
    };

    const navigationLinks = getNavigationLinks();

    return (
      <>
        <header className="mobile-header" data-name="header" data-file="components/Header.js">
          <div className="flex justify-between items-center">
            <div 
              className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => window.location.href = 'index.html'}
            >
              <div className="w-8 h-8 bg-[var(--primary-color)] rounded-lg flex items-center justify-center">
                <div className="icon-dumbbell text-lg text-white"></div>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">FitPro</h1>
            </div>

              {user && (
              <div className="flex items-center space-x-2 sm:space-x-4">
                <div className="flex items-center space-x-2">
                  <img
                    src={user.profile?.avatar || user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.profile?.name || user.name || 'User')}&size=40&background=1a365d&color=fff`}
                    alt="Аватар"
                    className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-[var(--border-color)] object-cover"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.profile?.name || user.name || 'User')}&size=40&background=1a365d&color=fff`;
                    }}
                  />
                  <div className="hidden sm:block">
                    <div className="text-xs sm:text-sm text-[var(--text-primary)] font-medium truncate max-w-24 sm:max-w-32">
                      {user.profile?.name || user.name}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      @{user.username || user.email.split('@')[0]} • {user.role === 'trainer' ? 'Тренер' : 'Клиент'}
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    // Убеждаемся что данные пользователя сохранены перед переходом
                    if (user) {
                      localStorage.setItem('fitpro_current_user', JSON.stringify(user));
                      console.log('Переход к профилю, сохранены данные:', user);
                    }
                    window.location.href = 'profile.html';
                  }}
                  className="hidden sm:block text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-colors"
                  title="Профиль"
                >
                  <div className="icon-user text-lg"></div>
                </button>

                <button
                  onClick={onLogout}
                  className="hidden sm:block btn-secondary"
                >
                  Выйти
                </button>
              </div>
            )}
          </div>


        </header>

        {user && (
          <div className="mobile-nav sm:hidden">
            <div className="flex justify-around">
              {navigationLinks.slice(0, 4).map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  className="mobile-nav-item"
                >
                  <div className={`icon-${link.icon} text-lg mb-1`}></div>
                  <span className="text-xs">{link.label}</span>
                </a>
              ))}
              
              {(window.location.pathname === '/index.html' || window.location.pathname === '/') ? (
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="mobile-nav-item"
                >
                  <div className={`icon-${mobileMenuOpen ? 'x' : 'menu'} text-lg mb-1`}></div>
                  <span className="text-xs">Меню</span>
                </button>
              ) : (
                <button
                  onClick={onLogout}
                  className="mobile-nav-item"
                >
                  <div className="icon-log-out text-lg mb-1"></div>
                  <span className="text-xs">Выйти</span>
                </button>
              )}
            </div>

            {/* Mobile dropdown menu - only on main page */}
            {mobileMenuOpen && (window.location.pathname === '/index.html' || window.location.pathname === '/') && (
              <div className="absolute left-0 right-0 top-full bg-white border-t border-[var(--border-color)] z-50">
                <div className="p-4 space-y-2">
                  <button
                    onClick={() => {
                      if (user) {
                        localStorage.setItem('fitpro_current_user', JSON.stringify(user));
                      }
                      setMobileMenuOpen(false);
                      window.location.href = 'profile.html';
                    }}
                    className="flex items-center space-x-2 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--primary-color)] w-full text-left rounded-lg"
                  >
                    <div className="icon-user text-lg"></div>
                    <span>{user.name} ({user.role === 'trainer' ? 'Тренер' : 'Клиент'})</span>
                  </button>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {navigationLinks.map(link => (
                      <a
                        key={link.href}
                        href={link.href}
                        className="flex flex-col items-center justify-center px-3 py-4 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:bg-gray-50 transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <div className={`icon-${link.icon} text-xl mb-1`}></div>
                        <span className="text-xs">{link.label}</span>
                      </a>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full mt-3 py-2 text-center text-sm text-red-600 hover:text-red-700 border-t border-[var(--border-color)] pt-3"
                  >
                    Выйти
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </>
    );
  } catch (error) {
    console.error('Header component error:', error);
    return null;
  }
}
