// Supabase Storage Manager для FitPro Coach App
class SupabaseStorageManager {
  constructor() {
    this.supabase = null;
    this.isInitialized = false;
    this.init();
  }

  async init() {
    try {
      // Проверяем, загружена ли библиотека Supabase
      if (typeof supabase === 'undefined') {
        console.warn('Supabase не загружен, используем локальное хранилище');
        return;
      }

      // Инициализируем Supabase
      this.supabase = supabase.createClient(
        window.SUPABASE_CONFIG.url,
        window.SUPABASE_CONFIG.anonKey,
        window.SUPABASE_CONFIG.auth
      );

      this.isInitialized = true;
      console.log('✅ Supabase инициализирован');
    } catch (error) {
      console.error('❌ Ошибка инициализации Supabase:', error);
    }
  }

  // Проверка доступности API
  isApiAvailable() {
    return this.isInitialized && this.supabase !== null;
  }

  // Аутентификация
  async login(email, password) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (error) throw error;

      // Получаем данные пользователя
      const user = await this.getUserById(data.user.id);
      
      // Сохраняем в localStorage для совместимости
      localStorage.setItem('fitpro_user', JSON.stringify(user));
      localStorage.setItem('fitpro_current_user', JSON.stringify(user));

      return user;
    } catch (error) {
      console.error('Ошибка входа:', error);
      throw error;
    }
  }

  async register(email, password, userData) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: userData
        }
      });

      if (error) throw error;

      return data.user;
    } catch (error) {
      console.error('Ошибка регистрации:', error);
      throw error;
    }
  }

  async logout() {
    try {
      if (this.isApiAvailable()) {
        await this.supabase.auth.signOut();
      }
      
      localStorage.removeItem('fitpro_user');
      localStorage.removeItem('fitpro_current_user');
    } catch (error) {
      console.error('Ошибка выхода:', error);
    }
  }

  // Получение текущего пользователя
  async getCurrentUser() {
    try {
      if (!this.isApiAvailable()) {
        const userData = localStorage.getItem('fitpro_user');
        return userData ? JSON.parse(userData) : null;
      }

      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) return null;

      return await this.getUserById(user.id);
    } catch (error) {
      console.error('Ошибка получения пользователя:', error);
      return null;
    }
  }

  // Получение пользователя по ID
  async getUserById(userId) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ошибка получения пользователя:', error);
      throw error;
    }
  }

  // Получение профиля клиента
  async getClientProfile(userId) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('client_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Ошибка получения профиля:', error);
      return null;
    }
  }

  // Сохранение профиля клиента
  async saveClientProfile(userId, profileData) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('client_profiles')
        .upsert({
          user_id: userId,
          ...profileData,
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ошибка сохранения профиля:', error);
      throw error;
    }
  }

  // Получение упражнений
  async getExercises() {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('exercises')
        .select('*')
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Ошибка получения упражнений:', error);
      return [];
    }
  }

  // Получение программ тренировок
  async getPrograms(filterByUser = null) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      let query = this.supabase
        .from('workout_programs')
        .select('*');

      if (filterByUser) {
        if (filterByUser.role === 'trainer') {
          query = query.or(`trainer_id.eq.${filterByUser.id},is_template.eq.true`);
        } else if (filterByUser.role === 'client') {
          query = query.or(`client_id.eq.${filterByUser.id},is_template.eq.true`);
        }
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Ошибка получения программ:', error);
      return [];
    }
  }

  // Сохранение программы
  async saveProgram(programData) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('workout_programs')
        .upsert({
          ...programData,
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ошибка сохранения программы:', error);
      throw error;
    }
  }

  // Удаление программы
  async deleteProgram(programId) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { error } = await this.supabase
        .from('workout_programs')
        .delete()
        .eq('id', programId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Ошибка удаления программы:', error);
      throw error;
    }
  }

  // Получение заявок тренерам
  async getTrainerRequests(trainerId) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('trainer_requests')
        .select(`
          *,
          client:users!trainer_requests_client_id_fkey(*)
        `)
        .eq('trainer_id', trainerId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Ошибка получения заявок:', error);
      return [];
    }
  }

  // Отправка заявки тренеру
  async sendTrainerRequest(clientId, trainerId, message = '') {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('trainer_requests')
        .insert({
          client_id: clientId,
          trainer_id: trainerId,
          message: message,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ошибка отправки заявки:', error);
      throw error;
    }
  }

  // Обработка заявки тренера
  async handleTrainerRequest(requestId, status) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('trainer_requests')
        .update({ 
          status: status,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ошибка обработки заявки:', error);
      throw error;
    }
  }

  // Получение клиентов тренера
  async getTrainerClients(trainerId) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('users')
        .select(`
          *,
          profile:client_profiles(*)
        `)
        .eq('role', 'client')
        .eq('trainer_id', trainerId);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Ошибка получения клиентов:', error);
      return [];
    }
  }

  // Сохранение тренировки
  async saveWorkout(workoutData) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('workouts')
        .insert(workoutData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ошибка сохранения тренировки:', error);
      throw error;
    }
  }

  // Получение тренировок пользователя
  async getUserWorkouts(userId) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('workouts')
        .select('*')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Ошибка получения тренировок:', error);
      return [];
    }
  }

  // Сохранение веса
  async saveWeight(userId, weight, date = new Date()) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('weight_tracking')
        .insert({
          user_id: userId,
          weight: weight,
          date: date.toISOString().split('T')[0]
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ошибка сохранения веса:', error);
      throw error;
    }
  }

  // Получение данных веса
  async getWeightData(userId) {
    try {
      if (!this.isApiAvailable()) {
        throw new Error('Supabase недоступен');
      }

      const { data, error } = await this.supabase
        .from('weight_tracking')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Ошибка получения данных веса:', error);
      return [];
    }
  }
}

// Создаем глобальный экземпляр
window.SupabaseStorageManager = new SupabaseStorageManager();
