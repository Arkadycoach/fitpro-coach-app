function ClientForm({ onClientAdd, initialData = null, isEdit = false }) {
  try {
    const [formData, setFormData] = React.useState(initialData || {
      name: '',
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
      const client = {
        ...formData,
        id: initialData?.id || Date.now(),
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      onClientAdd(client);
      
      if (!isEdit) {
        setFormData({
          name: '', age: '', gender: '', height: '', weight: '', activityLevel: '',
          goal: '', healthConditions: [], medications: '', allergies: '', injuries: '', experience: ''
        });
        alert('Анкета клиента успешно сохранена!');
      } else {
        alert('Анкета клиента успешно обновлена!');
      }
    };

    const handleHealthConditionChange = (condition) => {
      const updated = formData.healthConditions.includes(condition)
        ? formData.healthConditions.filter(c => c !== condition)
        : [...formData.healthConditions, condition];
      setFormData({ ...formData, healthConditions: updated });
    };

    return (
      <div className="max-w-4xl mx-auto" data-name="client-form" data-file="components/ClientForm.js">
        <div className="card">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-[var(--secondary-color)]">
              <div className="icon-user-plus text-xl text-white"></div>
            </div>
            <div>
              <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {isEdit ? 'Редактирование анкеты' : 'Анкета клиента'}
              </h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                {isEdit ? 'Обновите данные для персонализации программы' : 'Заполните данные для персонализации программы'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

            <div>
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

            <div className="flex justify-end">
              <button type="submit" className="btn-primary">
                {isEdit ? 'Обновить анкету' : 'Сохранить анкету'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ClientForm component error:', error);
    return null;
  }
}

window.ClientForm = ClientForm;
