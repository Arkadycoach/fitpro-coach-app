function ClientProfile({ user, onEditProfile }) {
  try {
    const [showEditForm, setShowEditForm] = React.useState(false);
    const [profileData, setProfileData] = React.useState(user.profile || null);

    const handleSaveProfile = (data) => {
      setProfileData(data);
      setShowEditForm(false);
      // Сохраняем в localStorage
      const updatedUser = { ...user, profile: data };
      localStorage.setItem('fitpro_current_user', JSON.stringify(updatedUser));
      console.log('Профиль сохранен:', data);
    };

    const formatHealthConditions = (conditions) => {
      if (!conditions || conditions.length === 0) return 'Нет';
      return conditions.join(', ');
    };

    const formatActivityLevel = (level) => {
      const levels = {
        'sedentary': 'Малоподвижный (офисная работа)',
        'light': 'Легкая активность (1-3 раза в неделю)',
        'moderate': 'Умеренная активность (3-5 раз в неделю)',
        'active': 'Высокая активность (6-7 раз в неделю)',
        'extreme': 'Очень высокая (2 раза в день, интенсивные тренировки)'
      };
      return levels[level] || level;
    };

    const formatGoal = (goal) => {
      const goals = {
        'weight-loss': 'Снижение веса',
        'muscle-gain': 'Набор мышечной массы',
        'maintenance': 'Поддержание формы',
        'endurance': 'Повышение выносливости',
        'strength': 'Увеличение силы',
        'rehabilitation': 'Реабилитация'
      };
      return goals[goal] || goal;
    };

    const formatExperience = (experience) => {
      const experiences = {
        'beginner': 'Новичок (менее 6 месяцев)',
        'intermediate': 'Средний (6 месяцев - 2 года)',
        'advanced': 'Продвинутый (более 2 лет)',
        'professional': 'Профессиональный уровень'
      };
      return experiences[experience] || experience;
    };

    if (showEditForm) {
      return (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Редактирование профиля
            </h2>
            <button
              onClick={() => setShowEditForm(false)}
              className="btn-secondary"
            >
              Отмена
            </button>
          </div>
          <ClientForm 
            onClientAdd={handleSaveProfile}
            initialData={profileData}
            isEdit={true}
          />
        </div>
      );
    }

    if (!profileData) {
      return (
        <div className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <div className="icon-user text-2xl text-gray-400"></div>
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
            Анкета не заполнена
          </h3>
          <p className="text-gray-600 mb-6">
            Заполните анкету для персонализации тренировок
          </p>
          <button
            onClick={() => setShowEditForm(true)}
            className="btn-primary"
          >
            Заполнить анкету
          </button>
        </div>
      );
    }

    return (
      <div className="max-w-4xl mx-auto" data-name="client-profile" data-file="components/ClientProfile.js">
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-[var(--secondary-color)]">
                <div className="icon-user text-xl text-white"></div>
              </div>
              <div>
                <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  Мой профиль
                </h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Персональные данные и цели тренировок
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowEditForm(true)}
              className="btn-secondary"
            >
              <div className="icon-edit text-lg mr-2"></div>
              Редактировать
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Имя и фамилия
                </label>
                <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {profileData.name}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Возраст
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.age} лет
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Пол
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.gender === 'male' ? 'Мужской' : 'Женский'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Рост и вес
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.height} см, {profileData.weight} кг
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Уровень активности
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {formatActivityLevel(profileData.activityLevel)}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Цель тренировок
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {formatGoal(profileData.goal)}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Опыт тренировок
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {formatExperience(profileData.experience)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Состояние здоровья
              </label>
              <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                {formatHealthConditions(profileData.healthConditions)}
              </p>
            </div>

            {profileData.medications && (
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Принимаемые лекарства
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.medications}
                </p>
              </div>
            )}

            {profileData.allergies && (
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Аллергии и ограничения
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.allergies}
                </p>
              </div>
            )}

            {profileData.injuries && (
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Травмы и ограничения
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.injuries}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ClientProfile component error:', error);
    return null;
  }
}

window.ClientProfile = ClientProfile;
