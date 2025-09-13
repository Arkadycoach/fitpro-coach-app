function UnifiedProfileForm({ onSave, onCancel, initialData = null, isEdit = false }) {
  try {
    const [formData, setFormData] = React.useState(initialData || {
      // Основная информация
      name: '',
      username: '',
      email: '',
      phone: '',
      bio: '',
      avatar: '',
      
      // Анкетные данные
      age: '',
      gender: '',
      height: '',
      weight: '',
      activityLevel: '',
      goal: '',
      healthConditions: [],
      medications: '',
      allergies: '',
      injuries: '',
      experience: ''
    });

    const healthOptions = [
      'Диабет', 'Гипертония', 'Проблемы с сердцем', 'Проблемы со спиной',
      'Проблемы с суставами', 'Астма', 'Щитовидная железа', 'Другие'
    ];

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave(formData);
    };

    const handleHealthConditionChange = (condition) => {
      const updated = formData.healthConditions.includes(condition)
        ? formData.healthConditions.filter(c => c !== condition)
        : [...formData.healthConditions, condition];
      setFormData({ ...formData, healthConditions: updated });
    };

    const handleAvatarChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        // Проверяем размер файла (максимум 5MB)
        if (file.size > 5 * 1024 * 1024) {
          alert('Размер файла не должен превышать 5MB');
          return;
        }

        // Проверяем тип файла
        if (!file.type.startsWith('image/')) {
          alert('Пожалуйста, выберите изображение');
          return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          setFormData({ ...formData, avatar: event.target.result });
        };
        reader.readAsDataURL(file);
      }
    };

    const removeAvatar = () => {
      setFormData({ ...formData, avatar: '' });
    };

    return (
      <div className="max-w-4xl mx-auto" data-name="unified-profile-form" data-file="components/UnifiedProfileForm.js">
        <div className="card">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-[var(--secondary-color)]">
              <div className="icon-user-plus text-xl text-white"></div>
            </div>
            <div>
              <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {isEdit ? 'Редактирование профиля' : 'Заполнение профиля'}
              </h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                {isEdit ? 'Обновите данные профиля' : 'Заполните данные для персонализации программы'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Фото профиля */}
            <div>
              <h3 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Фото профиля
              </h3>
              <div className="flex items-center space-x-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                    {formData.avatar ? (
                      <img 
                        src={formData.avatar} 
                        alt="Фото профиля" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img 
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || 'User')}&size=96&background=1a365d&color=fff`}
                        alt="Аватар по умолчанию"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  {formData.avatar && (
                    <button
                      type="button"
                      onClick={removeAvatar}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm hover:bg-red-600 transition-colors"
                    >
                      <div className="icon-x"></div>
                    </button>
                  )}
                </div>
                
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Загрузить фото
                  </label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                      id="avatar-upload"
                    />
                    <label
                      htmlFor="avatar-upload"
                      className="btn-secondary cursor-pointer"
                    >
                      <div className="icon-camera text-lg mr-2"></div>
                      Выбрать фото
                    </label>
                    <span className="text-sm text-gray-500">
                      JPG, PNG до 5MB
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Основная информация */}
            <div>
              <h3 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Основная информация
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Имя и фамилия *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Введите имя и фамилию"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Имя пользователя *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    placeholder="Введите имя пользователя"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    className="input-field"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="Введите email"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Телефон
                  </label>
                  <input
                    type="tel"
                    className="input-field"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="Введите номер телефона"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    О себе
                  </label>
                  <textarea
                    className="input-field resize-none"
                    rows="3"
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    placeholder="Расскажите о себе"
                  />
                </div>
              </div>
            </div>

            {/* Анкетные данные */}
            <div>
              <h3 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Анкетные данные
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Возраст *
                  </label>
                  <input
                    type="number"
                    required
                    min="16"
                    max="100"
                    className="input-field"
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: e.target.value})}
                    placeholder="Возраст в годах"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Пол *
                  </label>
                  <select
                    required
                    className="input-field"
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  >
                    <option value="">Выберите пол</option>
                    <option value="male">Мужской</option>
                    <option value="female">Женский</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Рост (см) *
                  </label>
                  <input
                    type="number"
                    required
                    min="100"
                    max="250"
                    className="input-field"
                    value={formData.height}
                    onChange={(e) => setFormData({...formData, height: e.target.value})}
                    placeholder="Рост в сантиметрах"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Вес (кг) *
                  </label>
                  <input
                    type="number"
                    required
                    min="30"
                    max="300"
                    className="input-field"
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    placeholder="Текущий вес"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Уровень активности *
                  </label>
                  <select
                    required
                    className="input-field"
                    value={formData.activityLevel}
                    onChange={(e) => setFormData({...formData, activityLevel: e.target.value})}
                  >
                    <option value="">Выберите уровень</option>
                    <option value="sedentary">Малоподвижный (офисная работа)</option>
                    <option value="light">Легкая активность (1-3 раза в неделю)</option>
                    <option value="moderate">Умеренная активность (3-5 раз в неделю)</option>
                    <option value="active">Высокая активность (6-7 раз в неделю)</option>
                    <option value="extreme">Очень высокая (2 раза в день, интенсивные тренировки)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Цель тренировок *
                  </label>
                  <select
                    required
                    className="input-field"
                    value={formData.goal}
                    onChange={(e) => setFormData({...formData, goal: e.target.value})}
                  >
                    <option value="">Выберите цель</option>
                    <option value="weight-loss">Снижение веса</option>
                    <option value="muscle-gain">Набор мышечной массы</option>
                    <option value="maintenance">Поддержание формы</option>
                    <option value="endurance">Повышение выносливости</option>
                    <option value="strength">Увеличение силы</option>
                    <option value="rehabilitation">Реабилитация</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Опыт тренировок
                  </label>
                  <select
                    className="input-field"
                    value={formData.experience}
                    onChange={(e) => setFormData({...formData, experience: e.target.value})}
                  >
                    <option value="">Выберите опыт</option>
                    <option value="beginner">Новичок (менее 6 месяцев)</option>
                    <option value="intermediate">Средний (6 месяцев - 2 года)</option>
                    <option value="advanced">Продвинутый (более 2 лет)</option>
                    <option value="professional">Профессиональный уровень</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Состояние здоровья */}
            <div>
              <h3 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Состояние здоровья
              </h3>
              <div>
                <label className="block text-sm font-medium mb-3" style={{ color: 'var(--text-primary)' }}>
                  Состояние здоровья (отметьте все подходящие)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {healthOptions.map(condition => (
                    <label key={condition} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded"
                        checked={formData.healthConditions.includes(condition)}
                        onChange={() => handleHealthConditionChange(condition)}
                      />
                      <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{condition}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Принимаемые лекарства
                  </label>
                  <textarea
                    className="input-field resize-none"
                    rows="3"
                    value={formData.medications}
                    onChange={(e) => setFormData({...formData, medications: e.target.value})}
                    placeholder="Укажите принимаемые лекарства или оставьте пустым"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Аллергии и ограничения
                  </label>
                  <textarea
                    className="input-field resize-none"
                    rows="3"
                    value={formData.allergies}
                    onChange={(e) => setFormData({...formData, allergies: e.target.value})}
                    placeholder="Укажите аллергии или ограничения в питании"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                  Травмы и ограничения по физической активности
                </label>
                <textarea
                  className="input-field resize-none"
                  rows="3"
                  value={formData.injuries}
                  onChange={(e) => setFormData({...formData, injuries: e.target.value})}
                  placeholder="Опишите травмы или ограничения"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              {onCancel && (
                <button 
                  type="button" 
                  onClick={onCancel}
                  className="btn-secondary"
                >
                  Отмена
                </button>
              )}
              <button type="submit" className="btn-primary">
                {isEdit ? 'Обновить профиль' : 'Сохранить профиль'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  } catch (error) {
    console.error('UnifiedProfileForm component error:', error);
    return null;
  }
}

window.UnifiedProfileForm = UnifiedProfileForm;
