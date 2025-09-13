function LoginForm({ onLogin }) {
  try {
    const [name, setName] = React.useState('');
    const [role, setRole] = React.useState('client');

    const handleSubmit = (e) => {
      e.preventDefault();
      if (name.trim()) {
        const user = {
          id: Date.now().toString(),
          name: name.trim(),
          role: role
        };
        onLogin(user);
      }
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--bg-light)] to-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8" data-name="login-form" data-file="components/LoginForm.js">
        <div className="max-w-lg w-full">
          <div className="text-center mb-10">
            <div className="mx-auto h-20 w-20 bg-gradient-to-br from-[var(--primary-color)] to-[var(--accent-color)] rounded-2xl flex items-center justify-center shadow-xl mb-6">
              <div className="icon-dumbbell text-3xl text-white"></div>
            </div>
            <h1 className="text-4xl font-bold text-gradient mb-3">
              FitPro Coach
            </h1>
            <p className="text-xl text-[var(--text-secondary)] font-medium">
              Профессиональная платформа для тренеров
            </p>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="card space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--text-primary)] mb-6 text-center">
                  Добро пожаловать
                </h2>
              </div>
              
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-[var(--text-primary)] mb-3 uppercase tracking-wider">
                  Ваше имя
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="input-field text-lg"
                  placeholder="Введите полное имя"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[var(--text-primary)] mb-4 uppercase tracking-wider">
                  Тип аккаунта
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <label className={`cursor-pointer p-6 rounded-xl border-2 transition-all transform hover:scale-105 ${
                    role === 'client' 
                      ? 'border-[var(--accent-color)] bg-blue-50 shadow-lg' 
                      : 'border-[var(--border-color)] hover:border-[var(--accent-color)] hover:shadow-md bg-white'
                  }`}>
                    <input
                      type="radio"
                      name="role"
                      value="client"
                      checked={role === 'client'}
                      onChange={(e) => setRole(e.target.value)}
                      className="sr-only"
                    />
                    <div className="text-center">
                      <div className={`icon-user text-2xl mb-3 ${role === 'client' ? 'text-[var(--accent-color)]' : 'text-[var(--text-secondary)]'}`}></div>
                      <div className="text-base font-semibold text-[var(--text-primary)]">Клиент</div>
                      <div className="text-sm text-[var(--text-secondary)] mt-1">Получать программы</div>
                    </div>
                  </label>
                  
                  <label className={`cursor-pointer p-6 rounded-xl border-2 transition-all transform hover:scale-105 ${
                    role === 'trainer' 
                      ? 'border-[var(--accent-color)] bg-blue-50 shadow-lg' 
                      : 'border-[var(--border-color)] hover:border-[var(--accent-color)] hover:shadow-md bg-white'
                  }`}>
                    <input
                      type="radio"
                      name="role"
                      value="trainer"
                      checked={role === 'trainer'}
                      onChange={(e) => setRole(e.target.value)}
                      className="sr-only"
                    />
                    <div className="text-center">
                      <div className={`icon-user-check text-2xl mb-3 ${role === 'trainer' ? 'text-[var(--accent-color)]' : 'text-[var(--text-secondary)]'}`}></div>
                      <div className="text-base font-semibold text-[var(--text-primary)]">Тренер</div>
                      <div className="text-sm text-[var(--text-secondary)] mt-1">Создавать программы</div>
                    </div>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full btn-primary text-lg py-4 mt-8"
              >
                Войти в систему
              </button>
            </div>
          </form>
          
          <div className="text-center mt-8">
            <p className="text-[var(--text-light)] text-sm">
              © 2025 FitPro Coach. Все права защищены.
            </p>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('LoginForm component error:', error);
    return null;
  }
}