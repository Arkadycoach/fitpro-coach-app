function AuthForm({ onLogin }) {
  try {
    const [mode, setMode] = React.useState('login');
    const [formData, setFormData] = React.useState({
      email: '',
      username: '',
      password: '',
      name: '',
      phone: '',
      age: '',
      gender: '',
      role: 'client'
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      try {
        if (mode === 'register') {
          const result = await AuthManager.register(formData);
          if (result && result.success) {
            alert('Регистрация успешна! Теперь вы можете войти.');
            setMode('login');
          } else {
            alert(result?.message || 'Ошибка регистрации');
          }
        } else {
          const loginField = formData.email || formData.username;
          const result = await AuthManager.login(loginField, formData.password);
          if (result && result.success) {
            onLogin(result.user);
          } else {
            alert(result?.message || 'Ошибка входа');
          }
        }
      } catch (error) {
        console.error('Ошибка обработки формы:', error);
        alert('Произошла ошибка. Попробуйте еще раз.');
      }
    };

    const resetForm = () => {
      setFormData({
        email: '',
        password: '',
        name: '',
        role: 'client'
      });
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--bg-light)] to-gray-100 flex items-center justify-center mobile-container" data-name="auth-form" data-file="components/AuthForm.js">
        <div className="w-full max-w-sm sm:max-w-lg">
          <div className="text-center mb-6 sm:mb-10">
            <div className="mx-auto h-16 w-16 sm:h-20 sm:w-20 bg-gradient-to-br from-[var(--primary-color)] to-[var(--accent-color)] rounded-2xl flex items-center justify-center shadow-xl mb-4 sm:mb-6">
              <div className="icon-dumbbell text-2xl sm:text-3xl text-white"></div>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-gradient mb-2 sm:mb-3">
              FitPro Coach
            </h1>
          </div>
          
          <div className="card">
            <div className="flex mb-4 sm:mb-6">
              <button
                onClick={() => { setMode('login'); resetForm(); }}
                className={`flex-1 py-3 px-4 rounded-l-lg touch-friendly font-medium transition-colors ${mode === 'login' ? 'bg-[var(--primary-color)] text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Вход
              </button>
              <button
                onClick={() => { setMode('register'); resetForm(); }}
                className={`flex-1 py-3 px-4 rounded-r-lg touch-friendly font-medium transition-colors ${mode === 'register' ? 'bg-[var(--primary-color)] text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Регистрация
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Полное имя
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Фамилия Имя Отчество"
                      autoComplete="name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Имя пользователя
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={formData.username}
                      onChange={(e) => setFormData({...formData, username: e.target.value.toLowerCase()})}
                      placeholder="username"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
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

                    <div>
                      <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                        Возраст
                      </label>
                      <input
                        type="number"
                        min="10"
                        max="100"
                        className="input-field"
                        value={formData.age}
                        onChange={(e) => setFormData({...formData, age: e.target.value})}
                        placeholder="25"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Пол
                    </label>
                    <select
                      className="input-field"
                      value={formData.gender}
                      onChange={(e) => setFormData({...formData, gender: e.target.value})}
                    >
                      <option value="">Выберите пол</option>
                      <option value="Мужской">Мужской</option>
                      <option value="Женский">Женский</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                  {mode === 'login' ? 'Email или имя пользователя' : 'Email'}
                </label>
                <input
                  type={mode === 'login' ? "text" : "email"}
                  required
                  className="input-field"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder={mode === 'login' ? "email или username" : "your@email.com"}
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                  Пароль
                </label>
                <input
                  type="password"
                  required
                  className="input-field"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="Введите пароль"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Роль
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    <label className={`cursor-pointer p-3 sm:p-4 rounded-lg border-2 touch-friendly transition-colors ${formData.role === 'client' ? 'border-[var(--accent-color)] bg-blue-50' : 'border-gray-300'}`}>
                      <input
                        type="radio"
                        name="role"
                        value="client"
                        checked={formData.role === 'client'}
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                        className="sr-only"
                      />
                      <div className="text-center">
                        <div className="icon-user text-lg sm:text-xl mb-1 sm:mb-2 text-[var(--accent-color)]"></div>
                        <div className="text-sm sm:text-base font-medium">Клиент</div>
                      </div>
                    </label>
                    
                    <label className={`cursor-pointer p-3 sm:p-4 rounded-lg border-2 touch-friendly transition-colors ${formData.role === 'trainer' ? 'border-[var(--accent-color)] bg-blue-50' : 'border-gray-300'}`}>
                      <input
                        type="radio"
                        name="role"
                        value="trainer"
                        checked={formData.role === 'trainer'}
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                        className="sr-only"
                      />
                      <div className="text-center">
                        <div className="icon-user-check text-lg sm:text-xl mb-1 sm:mb-2 text-[var(--accent-color)]"></div>
                        <div className="text-sm sm:text-base font-medium">Тренер</div>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full btn-primary mt-6 touch-friendly"
              >
                {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('AuthForm component error:', error);
    return null;
  }
}
