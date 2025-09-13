const AuthManager = {
  // Простое хеширование пароля (в реальном приложении используйте bcrypt)
  hashPassword: (password) => {
    return btoa(password + 'fitpro_salt');
  },

  // Регистрация нового пользователя
  register: async (userData) => {
    try {
      // Генерируем уникальный ID
      const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      // Хешируем пароль
      const passwordHash = AuthManager.hashPassword(userData.password);
      
      // Сохраняем локально сначала
      const localUsers = JSON.parse(localStorage.getItem('fitpro_users') || '[]');
      const existingUser = localUsers.find(u => u.email === userData.email.toLowerCase());
      
      if (existingUser) {
        return { success: false, message: 'Пользователь с таким email уже существует' };
      }
      
      const newUser = {
        id: userId,
        email: userData.email.toLowerCase(),
        username: userData.username || userData.email.split('@')[0],
        password_hash: passwordHash,
        role: userData.role,
        name: userData.name,
        phone: userData.phone || '',
        age: userData.age || '',
        gender: userData.gender || '',
        bio: userData.bio || '',
        avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&size=200&background=1a365d&color=fff`,
        created_at: new Date().toISOString()
      };
      
      localUsers.push(newUser);
      localStorage.setItem('fitpro_users', JSON.stringify(localUsers));

      // В автономном режиме создаем только локальную запись
      console.log('Пользователь создан в автономном режиме');

      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Ошибка регистрации. Проверьте данные и попробуйте снова.' };
    }
  },

  // Вход в систему
  login: async (loginField, password) => {
    try {
      const passwordHash = AuthManager.hashPassword(password);
      
      // Сначала проверяем локальных пользователей
      const localUsers = JSON.parse(localStorage.getItem('fitpro_users') || '[]');
      const localUser = localUsers.find(u => 
        (u.email === loginField.toLowerCase() || u.username === loginField.toLowerCase()) && 
        u.password_hash === passwordHash
      );

      if (localUser) {
        const userData = {
          id: localUser.id,
          email: localUser.email,
          name: localUser.name,
          username: localUser.username,
          role: localUser.role,
          phone: localUser.phone || '',
          age: localUser.age || '',
          gender: localUser.gender || '',
          bio: localUser.bio || '',
          avatar: localUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(localUser.name || 'User')}&size=200&background=1a365d&color=fff`
        };
        return { success: true, user: userData };
      }

      // В автономном режиме не пытаемся обращаться к API
      console.log('Работаем в полностью автономном режиме - API отключен');

      return { success: false, message: 'Неверный email или пароль' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Ошибка входа в систему' };
    }
  },

  // Получить текущего пользователя
  getCurrentUser: () => {
    const user = localStorage.getItem('fitpro_current_user');
    return user ? JSON.parse(user) : null;
  },

  // Обновить профиль пользователя
  updateProfile: async (profileData) => {
    try {
      const currentUser = AuthManager.getCurrentUser();
      if (!currentUser) {
        throw new Error('Пользователь не авторизован');
      }

      const updatedUser = {
        ...currentUser,
        ...profileData,
        updated_at: new Date().toISOString()
      };

      // Обновляем локальные данные
      const localUsers = JSON.parse(localStorage.getItem('fitpro_users') || '[]');
      const userIndex = localUsers.findIndex(u => u.id === currentUser.id);
      if (userIndex !== -1) {
        localUsers[userIndex] = updatedUser;
        localStorage.setItem('fitpro_users', JSON.stringify(localUsers));
      }

      // Обновляем текущего пользователя
      localStorage.setItem('fitpro_current_user', JSON.stringify(updatedUser));

      return updatedUser;
    } catch (error) {
      console.error('Ошибка обновления профиля:', error);
      throw error;
    }
  },

  // Выход из системы
  logout: () => {
    localStorage.removeItem('fitpro_current_user');
  }
};
