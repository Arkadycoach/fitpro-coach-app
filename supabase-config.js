// Конфигурация Supabase для FitPro Coach App
const SUPABASE_CONFIG = {
  // Замените эти значения на ваши из Supabase Dashboard
  url: 'YOUR_SUPABASE_URL', // https://your-project.supabase.co
  anonKey: 'YOUR_SUPABASE_ANON_KEY', // Публичный ключ из Settings > API
  
  // Настройки таблиц
  tables: {
    users: 'users',
    clientProfiles: 'client_profiles',
    exercises: 'exercises',
    workoutPrograms: 'workout_programs',
    trainerRequests: 'trainer_requests',
    workouts: 'workouts',
    weightTracking: 'weight_tracking'
  },
  
  // Настройки аутентификации
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
};

// Экспорт для использования в приложении
window.SUPABASE_CONFIG = SUPABASE_CONFIG;
