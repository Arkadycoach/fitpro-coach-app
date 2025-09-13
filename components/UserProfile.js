function UserProfile({ user, setUser }) {
  const [activeTab, setActiveTab] = React.useState('profile');
  const [showEditForm, setShowEditForm] = React.useState(false);
  const [profileData, setProfileData] = React.useState(() => {
    console.log('Инициализация данных профиля для пользователя:', user);
    return {
      name: user?.name || 'Пользователь',
      username: user?.username || (user?.email ? user.email.split('@')[0] : 'user'),
      age: user?.age || '',
      gender: user?.gender || '',
      phone: user?.phone || '',
      email: user?.email || '',
      bio: user?.bio || '',
      avatar: user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&size=200&background=1a365d&color=fff`
    };
  });

  console.log('UserProfile компонент загружен с данными:', { user, profileData });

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
        console.log('Saving profile data:', updatedData);
        
        // Обновляем локальные данные
        const currentUser = JSON.parse(localStorage.getItem('fitpro_current_user'));
        const updatedUser = { ...currentUser, ...updatedData };
        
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
        console.error('Ошибка обновления профиля:', error);
        alert('Ошибка при сохранении профиля');
      }
    };

  return (
    <div className="space-y-8" data-name="user-profile" data-file="components/UserProfile.js">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
          Мой профиль
        </h1>
        <p className="text-[var(--text-secondary)]">
          Управление личной информацией и настройками
        </p>
      </div>

      <div className="flex justify-center mb-8">
        <div className="flex bg-white rounded-xl p-1 shadow-sm border">
          {[
            { key: 'profile', label: 'Профиль', icon: 'user' },
            { key: 'statistics', label: 'Статистика', icon: 'bar-chart-3' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center px-6 py-3 rounded-lg transition-all ${
                activeTab === tab.key
                  ? 'bg-[var(--primary-color)] text-white shadow-md'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <div className={`icon-${tab.icon} text-lg mr-2`}></div>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <ProfileAvatar 
              profileData={profileData}
              onAvatarChange={(avatar) => setProfileData({...profileData, avatar})}
            />
          </div>
          <div className="lg:col-span-2">
            <ProfileInfo 
              profileData={profileData}
              showEditForm={showEditForm}
              setShowEditForm={setShowEditForm}
              onSave={handleSaveProfile}
            />
          </div>
        </div>
      )}

      {activeTab === 'statistics' && (
        <WorkoutStatistics userId={user.id} />
      )}
    </div>
  );
}

function ProfileInfo({ profileData, showEditForm, setShowEditForm, onSave }) {
  if (showEditForm) {
    return (
      <ProfileEditForm
        profileData={profileData}
        onSave={onSave}
        onCancel={() => setShowEditForm(false)}
      />
    );
  }

  return (
    <div className="card" data-name="profile-info" data-file="components/UserProfile.js">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-[var(--text-primary)]">
          Личная информация
        </h3>
        <button
          onClick={() => setShowEditForm(true)}
          className="btn-primary"
        >
          <div className="icon-edit-2 text-sm mr-2"></div>
          Редактировать
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ProfileField label="Полное имя" value={profileData.name} icon="user" />
        <ProfileField label="Имя пользователя" value={profileData.username} icon="at-sign" />
        <ProfileField label="Возраст" value={profileData.age || 'Не указан'} icon="calendar" />
        <ProfileField label="Пол" value={profileData.gender || 'Не указан'} icon="users" />
        <ProfileField label="Телефон" value={profileData.phone || 'Не указан'} icon="phone" />
        <ProfileField label="Email" value={profileData.email} icon="mail" />
        <ProfileField label="О себе" value={profileData.bio || 'Не указано'} icon="info" fullWidth />
      </div>
    </div>
  );
}

function ProfileField({ label, value, icon, fullWidth }) {
  return (
    <div className={fullWidth ? 'md:col-span-2' : ''}>
      <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
        <div className={`icon-${icon} text-lg text-[var(--text-secondary)]`}></div>
        <div className="flex-1">
          <div className="text-sm font-medium text-[var(--text-secondary)]">{label}</div>
          <div className="text-[var(--text-primary)] font-medium">{value}</div>
        </div>
      </div>
    </div>
  );
}