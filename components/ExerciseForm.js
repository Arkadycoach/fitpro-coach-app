function ExerciseForm({ exercise, onSave, onCancel }) {
  try {
    const [formData, setFormData] = React.useState({
      name: exercise?.name || '',
      description: exercise?.description || '',
      technique: exercise?.technique || '',
      videoUrl: exercise?.videoUrl || '',
      type: exercise?.type || 'strength',
      targetMuscles: exercise?.targetMuscles || [],
      classification: exercise?.classification || ''
    });
    const [successModal, setSuccessModal] = React.useState({ isOpen: false });

    const isEditing = !!exercise;

    // Предопределенные группы мышц
    const muscleGroups = [
      'Квадрицепсы', 'Ягодичные', 'Бицепс бедра', 'Икроножные',
      'Грудные', 'Широчайшие', 'Трапеции', 'Ромбовидные',
      'Дельтовидные', 'Бицепсы', 'Трицепсы', 'Предплечья',
      'Кор', 'Пресс', 'Поясница', 'Шея'
    ];

    // Классификация упражнений
    const classifications = [
      { value: 'hip-dominant', label: 'Тазово-доминантные' },
      { value: 'knee-dominant', label: 'Колено-доминантные' },
      { value: 'vertical-push', label: 'Вертикальные жимы' },
      { value: 'vertical-pull', label: 'Вертикальные тяги' },
      { value: 'horizontal-push', label: 'Горизонтальные жимы' },
      { value: 'horizontal-pull', label: 'Горизонтальные тяги' },
      { value: 'core', label: 'Кор' },
      { value: 'calves', label: 'Икры' },
      { value: 'stretch', label: 'Стретч' }
    ];

    const handleMuscleToggle = (muscle) => {
      const newMuscles = formData.targetMuscles.includes(muscle)
        ? formData.targetMuscles.filter(m => m !== muscle)
        : [...formData.targetMuscles, muscle];
      setFormData({...formData, targetMuscles: newMuscles});
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      const exerciseData = {
        id: exercise?.id || Date.now().toString(),
        name: formData.name,
        description: formData.description,
        technique: formData.technique,
        videoUrl: formData.videoUrl,
        type: formData.type,
        targetMuscles: formData.targetMuscles,
        classification: formData.classification,
        createdAt: exercise?.createdAt || new Date().toISOString(),
        updatedAt: isEditing ? new Date().toISOString() : undefined
      };
      
      try {
        await onSave(exerciseData);
        setSuccessModal({
          isOpen: true,
          title: 'Успешно!',
          message: isEditing ? 'Упражнение обновлено' : 'Упражнение создано'
        });
        
        setTimeout(() => {
          onCancel();
        }, 1500);
      } catch (error) {
        console.error('Ошибка сохранения упражнения:', error);
      }
    };

    return (
      <div className="card mb-8" data-name="exercise-form" data-file="components/ExerciseForm.js">
        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6">
          {isEditing ? 'Редактирование упражнения' : 'Создание нового упражнения'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Название упражнения
              </label>
              <input
                type="text"
                required
                className="input-field"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Например: Приседания с штангой"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Тип упражнения
              </label>
              <select
                className="input-field"
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                <option value="strength">Силовое</option>
                <option value="cardio">Кардио</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Описание
            </label>
            <textarea
              className="input-field h-20"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Краткое описание упражнения"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Техника выполнения
            </label>
            <textarea
              className="input-field h-24"
              value={formData.technique}
              onChange={(e) => setFormData({...formData, technique: e.target.value})}
              placeholder="Подробное описание правильной техники"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Ссылка на видео (необязательно)
            </label>
            <input
              type="url"
              className="input-field"
              value={formData.videoUrl}
              onChange={(e) => setFormData({...formData, videoUrl: e.target.value})}
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Классификация упражнения
            </label>
            <select
              className="input-field"
              value={formData.classification}
              onChange={(e) => setFormData({...formData, classification: e.target.value})}
            >
              <option value="">Выберите классификацию</option>
              {classifications.map(classification => (
                <option key={classification.value} value={classification.value}>
                  {classification.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Целевые группы мышц
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {muscleGroups.map(muscle => (
                <label
                  key={muscle}
                  className={`cursor-pointer p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                    formData.targetMuscles.includes(muscle)
                      ? 'border-[var(--accent-color)] bg-blue-50 text-[var(--accent-color)]'
                      : 'border-[var(--border-color)] bg-white text-[var(--text-secondary)] hover:border-[var(--accent-color)]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.targetMuscles.includes(muscle)}
                    onChange={() => handleMuscleToggle(muscle)}
                    className="sr-only"
                  />
                  <div className="text-center">
                    {muscle}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-[var(--bg-light)] p-4 rounded-xl">
            <h4 className="font-medium text-[var(--text-primary)] mb-2">
              Тип упражнения: {formData.type === 'strength' ? 'Силовое' : 'Кардио'}
            </h4>
            <p className="text-sm text-[var(--text-secondary)]">
              {formData.type === 'strength' 
                ? 'Силовые упражнения - подходы, повторения и веса настраиваются при создании программы'
                : 'Кардио упражнения - продолжительность, интенсивность и интервалы настраиваются при создании программы'
              }
            </p>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {isEditing ? 'Сохранить изменения' : 'Создать упражнение'}
            </button>
          </div>
        </form>

        <SuccessModal
          isOpen={successModal.isOpen}
          onClose={() => {
            setSuccessModal({ isOpen: false });
            onCancel();
          }}
          title={successModal.title}
          message={successModal.message}
        />
      </div>
    );
  } catch (error) {
    console.error('ExerciseForm component error:', error);
    return null;
  }
}
