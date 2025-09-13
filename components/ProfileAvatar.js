function ProfileAvatar({ profileData, onAvatarChange }) {
  try {
    const [showAvatarModal, setShowAvatarModal] = React.useState(false);
    
    if (!profileData) {
      return (
        <div className="card text-center">
          <div className="w-32 h-32 mx-auto mb-4 bg-gray-200 rounded-full"></div>
          <p className="text-[var(--text-secondary)]">Загрузка...</p>
        </div>
      );
    }

    const userName = profileData.name || 'User';
    const predefinedAvatars = [
      `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&size=200&background=1a365d&color=fff`,
      `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&size=200&background=3182ce&color=fff`,
      `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&size=200&background=38a169&color=fff`,
      `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&size=200&background=ed8936&color=fff`,
      `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&size=200&background=e53e3e&color=fff`,
      `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&size=200&background=805ad5&color=fff`
    ];

    const handleAvatarSelect = (avatar) => {
      onAvatarChange(avatar);
      setShowAvatarModal(false);
    };

    return (
      <div className="card text-center" data-name="profile-avatar" data-file="components/ProfileAvatar.js">
        <div className="relative inline-block mb-4">
          <img
            src={profileData.avatar || predefinedAvatars[0]}
            alt="Аватар"
            className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-[var(--border-color)]"
            onError={(e) => {
              e.target.src = predefinedAvatars[0];
            }}
          />
          <button
            onClick={() => setShowAvatarModal(true)}
            className="absolute bottom-0 right-0 w-10 h-10 bg-[var(--primary-color)] text-white rounded-full flex items-center justify-center hover:bg-[var(--primary-light)] transition-colors"
          >
            <div className="icon-camera text-sm"></div>
          </button>
        </div>

        <div>
          <h4 className="font-semibold text-[var(--text-primary)]">{profileData.name || 'Пользователь'}</h4>
          <p className="text-[var(--text-secondary)]">@{profileData.username || 'user'}</p>
        </div>

        {showAvatarModal && (
          <Modal onClose={() => setShowAvatarModal(false)}>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Выберите аватар</h3>
              <div className="grid grid-cols-3 gap-4">
                {predefinedAvatars.map((avatar, index) => (
                  <button
                    key={index}
                    onClick={() => handleAvatarSelect(avatar)}
                    className="w-20 h-20 rounded-full overflow-hidden border-2 border-transparent hover:border-[var(--primary-color)] transition-colors"
                  >
                    <img src={avatar} alt={`Аватар ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </Modal>
        )}
      </div>
    );
  } catch (error) {
    console.error('ProfileAvatar component error:', error);
    return null;
  }
}