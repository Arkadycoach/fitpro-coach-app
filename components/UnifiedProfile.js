function UnifiedProfile({ user, setUser }) {
  const [activeTab, setActiveTab] = React.useState('profile');
  const [showEditForm, setShowEditForm] = React.useState(false);
  const [profileData, setProfileData] = React.useState(() => {
    console.log('Инициализация объединенных данных профиля для пользователя:', user);
    return {
      // Основная информация (приоритет анкете)
      name: user?.profile?.name || user?.name || 'Пользователь',
      username: user?.profile?.username || user?.username || (user?.email ? user.email.split('@')[0] : 'user'),
      email: user?.profile?.email || user?.email || '',
      phone: user?.profile?.phone || user?.phone || '',
      bio: user?.profile?.bio || user?.bio || '',
      avatar: user?.profile?.avatar || user?.avatar || '',
      
      // Анкетные данные
      age: user?.profile?.age || user?.age || '',
      gender: user?.profile?.gender || user?.gender || '',
      height: user?.profile?.height || '',
      weight: user?.profile?.weight || '',
      activityLevel: user?.profile?.activityLevel || '',
      goal: user?.profile?.goal || '',
      healthConditions: user?.profile?.healthConditions || [],
      medications: user?.profile?.medications || '',
      allergies: user?.profile?.allergies || '',
      injuries: user?.profile?.injuries || '',
      experience: user?.profile?.experience || ''
    };
  });

  console.log('UnifiedProfile компонент загружен с данными:', { user, profileData });

  if (!user) {
    return (
      <div className="card text-center">
        <div className="icon-user text-4xl text-gray-400 mb-4"></div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
          Загрузка профиля...
        </h3>
      </div>
    );
  }

  const handleSaveProfile = async (updatedData) => {
    try {
      console.log('Saving unified profile data:', updatedData);
      
      // Обновляем локальные данные
      const currentUser = JSON.parse(localStorage.getItem('fitpro_current_user'));
      const updatedUser = { 
        ...currentUser, 
        // Обновляем основную информацию пользователя
        name: updatedData.name,
        username: updatedData.username,
        email: updatedData.email,
        phone: updatedData.phone,
        bio: updatedData.bio,
        avatar: updatedData.avatar,
        // Сохраняем все данные в профиль
        profile: {
          // Основная информация
          name: updatedData.name,
          username: updatedData.username,
          email: updatedData.email,
          phone: updatedData.phone,
          bio: updatedData.bio,
          avatar: updatedData.avatar,
          // Анкетные данные
          age: updatedData.age,
          gender: updatedData.gender,
          height: updatedData.height,
          weight: updatedData.weight,
          activityLevel: updatedData.activityLevel,
          goal: updatedData.goal,
          healthConditions: updatedData.healthConditions,
          medications: updatedData.medications,
          allergies: updatedData.allergies,
          injuries: updatedData.injuries,
          experience: updatedData.experience
        }
      };
      
      localStorage.setItem('fitpro_current_user', JSON.stringify(updatedUser));
      setProfileData(updatedData);
      setShowEditForm(false);
      
      // Обновляем состояние пользователя в родительском компоненте
      if (setUser) {
        setUser(updatedUser);
      }
      
      // Показываем сообщение об успехе
      alert('Профиль успешно обновлен!');
    } catch (error) {
      console.error('Ошибка сохранения профиля:', error);
      alert('Ошибка при сохранении профиля');
    }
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
        <UnifiedProfileForm 
          onSave={handleSaveProfile}
          onCancel={() => setShowEditForm(false)}
          initialData={profileData}
          isEdit={true}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto" data-name="unified-profile" data-file="components/UnifiedProfile.js">
      {/* Навигация по вкладкам */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-8">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
            activeTab === 'profile'
              ? 'bg-white text-[var(--primary-color)] shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="icon-user text-lg mr-2"></div>
          Личная информация
        </button>
        <button
          onClick={() => setActiveTab('questionnaire')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
            activeTab === 'questionnaire'
              ? 'bg-white text-[var(--primary-color)] shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="icon-clipboard text-lg mr-2"></div>
          Анкета
        </button>
      </div>

      {/* Личная информация */}
      {activeTab === 'profile' && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-[var(--secondary-color)]">
                <div className="icon-user text-xl text-white"></div>
              </div>
              <div>
                <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  Личная информация
                </h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Основные данные аккаунта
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
                  Фото профиля
                </label>
                <div className="flex items-center space-x-3">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                    {profileData.avatar ? (
                      <img 
                        src={profileData.avatar} 
                        alt="Фото профиля" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img 
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(profileData.name || 'User')}&size=64&background=1a365d&color=fff`}
                        alt="Аватар по умолчанию"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {profileData.avatar ? 'Фото загружено' : 'Фото не загружено'}
                    </p>
                  </div>
                </div>
              </div>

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
                  Email
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.email}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Телефон
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.phone || 'Не указан'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Имя пользователя
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.username}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  О себе
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.bio || 'Не указано'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Анкета */}
      {activeTab === 'questionnaire' && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-[var(--secondary-color)]">
                <div className="icon-clipboard text-xl text-white"></div>
              </div>
              <div>
                <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  Анкета клиента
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
                  Возраст
                </label>
                <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {profileData.age ? `${profileData.age} лет` : 'Не указан'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Пол
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.gender === 'male' ? 'Мужской' : 
                   profileData.gender === 'female' ? 'Женский' : 'Не указан'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Рост и вес
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.height && profileData.weight 
                    ? `${profileData.height} см, ${profileData.weight} кг`
                    : 'Не указаны'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Уровень активности
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.activityLevel ? formatActivityLevel(profileData.activityLevel) : 'Не указан'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Цель тренировок
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.goal ? formatGoal(profileData.goal) : 'Не указана'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Опыт тренировок
                </label>
                <p className="text-lg" style={{ color: 'var(--text-primary)' }}>
                  {profileData.experience ? formatExperience(profileData.experience) : 'Не указан'}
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
      )}
    </div>
  );
}

window.UnifiedProfile = UnifiedProfile;
