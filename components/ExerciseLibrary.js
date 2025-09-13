function ExerciseLibrary({ user }) {
  try {
    const [exercises, setExercises] = React.useState([]);
    const [showForm, setShowForm] = React.useState(false);
    const [editingExercise, setEditingExercise] = React.useState(null);
    const [viewingExercise, setViewingExercise] = React.useState(null);
    const [selectedCategory, setSelectedCategory] = React.useState('all');
    const [deleteModal, setDeleteModal] = React.useState({ isOpen: false });
    const [successModal, setSuccessModal] = React.useState({ isOpen: false });
    const [errorModal, setErrorModal] = React.useState({ isOpen: false });

    React.useEffect(() => {
      loadExercises();
    }, []);

    const loadExercises = async () => {
      try {
        const exerciseList = await StorageManager.getExercises();
        setExercises(exerciseList);
      } catch (error) {
        console.error('Ошибка загрузки упражнений:', error);
      }
    };

    const handleViewExercise = (exercise) => {
      setViewingExercise(exercise);
    };

    const handleEditExercise = (exercise) => {
      setEditingExercise(exercise);
      setViewingExercise(null);
      setShowForm(true);
    };

    const handleDeleteExercise = (exerciseId) => {
      setDeleteModal({
        isOpen: true,
        exerciseId: exerciseId
      });
    };

    const confirmDelete = async () => {
      try {
        await StorageManager.deleteExercise(deleteModal.exerciseId);
        loadExercises();
        setViewingExercise(null);
        setDeleteModal({ isOpen: false });
        setSuccessModal({
          isOpen: true,
          title: 'Успешно!',
          message: 'Упражнение удалено'
        });
      } catch (error) {
        console.error('Ошибка удаления упражнения:', error);
        setDeleteModal({ isOpen: false });
        setErrorModal({
          isOpen: true,
          title: 'Ошибка',
          message: 'Не удалось удалить упражнение'
        });
      }
    };

    const handleFormClose = () => {
      setShowForm(false);
      setEditingExercise(null);
    };

    const handleBackToList = () => {
      setViewingExercise(null);
    };

    const categories = [
      { value: 'all', label: 'Все упражнения' },
      { value: 'strength', label: 'Силовые' },
      { value: 'cardio', label: 'Кардио' }
    ];

    const filteredExercises = selectedCategory === 'all' 
      ? exercises 
      : exercises.filter(ex => ex.type === selectedCategory);

    return (
      <div className="max-w-7xl mx-auto px-4 py-8" data-name="exercise-library" data-file="components/ExerciseLibrary.js">
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
                Библиотека упражнений
              </h1>
              <p className="text-[var(--text-secondary)]">
                Создавайте и управляйте упражнениями для программ тренировок
              </p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary"
            >
              + Создать упражнение
            </button>
          </div>
        </div>

        <div className="flex space-x-4 mb-6">
          {categories.map(category => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`px-4 py-2 rounded-lg transition-all ${
                selectedCategory === category.value
                  ? 'bg-[var(--primary-color)] text-white'
                  : 'bg-white text-[var(--text-primary)] border border-[var(--border-color)] hover:border-[var(--accent-color)]'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {viewingExercise ? (
          <ExerciseDetailView 
            exercise={viewingExercise}
            onBack={handleBackToList}
            onEdit={() => handleEditExercise(viewingExercise)}
            onDelete={() => handleDeleteExercise(viewingExercise.id)}
          />
        ) : (
          <>
            {showForm && (
              <ExerciseForm 
                exercise={editingExercise}
                onSave={async (exercise) => {
                  await StorageManager.saveExercise(exercise);
                  handleFormClose();
                  loadExercises();
                }}
                onCancel={handleFormClose}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExercises.map(exercise => (
                <ExerciseCard 
                  key={exercise.id} 
                  exercise={exercise}
                  onView={() => handleViewExercise(exercise)}
                  onDelete={() => handleDeleteExercise(exercise.id)}
                />
              ))}
            </div>
          </>
        )}

        {filteredExercises.length === 0 && (
          <div className="text-center py-12">
            <div className="icon-dumbbell text-4xl text-[var(--text-secondary)] mb-4"></div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
              Нет упражнений
            </h3>
            <p className="text-[var(--text-secondary)]">
              Создайте первое упражнение для библиотеки
            </p>
          </div>
        )}

        {/* Модальные окна */}
        <ConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false })}
          onConfirm={confirmDelete}
          title="Удаление упражнения"
          message="Вы уверены, что хотите удалить это упражнение? Это действие нельзя отменить."
          confirmText="Удалить"
          type="danger"
        />

        <SuccessModal
          isOpen={successModal.isOpen}
          onClose={() => setSuccessModal({ isOpen: false })}
          title={successModal.title}
          message={successModal.message}
        />

        <ErrorModal
          isOpen={errorModal.isOpen}
          onClose={() => setErrorModal({ isOpen: false })}
          title={errorModal.title}
          message={errorModal.message}
        />
      </div>
    );
  } catch (error) {
    console.error('ExerciseLibrary component error:', error);
    return null;
  }
}

function ExerciseCard({ exercise, onView, onDelete }) {
  try {
    const getClassificationLabel = (classification) => {
      const labels = {
        'hip-dominant': 'Тазово-доминантные',
        'knee-dominant': 'Колено-доминантные',
        'vertical-push': 'Вертикальные жимы',
        'vertical-pull': 'Вертикальные тяги',
        'horizontal-push': 'Горизонтальные жимы',
        'horizontal-pull': 'Горизонтальные тяги',
        'core': 'Кор',
        'calves': 'Икры',
        'stretch': 'Стретч'
      };
      return labels[classification] || classification;
    };

    return (
      <div 
        className="card-compact cursor-pointer hover:shadow-lg transform hover:scale-105 transition-all duration-200" 
        data-name="exercise-card" 
        data-file="components/ExerciseLibrary.js"
        onClick={onView}
      >
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-[var(--text-primary)]">
            {exercise.name}
          </h3>
          <span className={`px-2 py-1 rounded text-xs font-medium ${
            exercise.type === 'strength' 
              ? 'bg-blue-100 text-blue-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {exercise.type === 'strength' ? 'Силовое' : 'Кардио'}
          </span>
        </div>
        
        <p className="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2">
          {exercise.description || 'Описание отсутствует'}
        </p>

        {exercise.classification && (
          <div className="mb-3">
            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
              {getClassificationLabel(exercise.classification)}
            </span>
          </div>
        )}

        {exercise.targetMuscles && exercise.targetMuscles.length > 0 && (
          <div className="mb-3">
            <div className="flex flex-wrap gap-1">
              {exercise.targetMuscles.slice(0, 3).map((muscle, index) => (
                <span key={index} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                  {muscle}
                </span>
              ))}
              {exercise.targetMuscles.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                  +{exercise.targetMuscles.length - 3}
                </span>
              )}
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div className="text-xs text-[var(--text-light)]">
            Создано: {new Date(exercise.createdAt).toLocaleDateString('ru-RU')}
          </div>
          
          <div className="flex items-center space-x-2">
            {exercise.videoUrl && (
              <div className="icon-play text-sm text-[var(--accent-color)]"></div>
            )}
            <div className="icon-eye text-sm text-[var(--text-secondary)]"></div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ExerciseCard component error:', error);
    return null;
  }
}

function ExerciseDetailView({ exercise, onBack, onEdit, onDelete }) {
  try {
    const [activeTab, setActiveTab] = React.useState('overview');
    const [showVideo, setShowVideo] = React.useState(false);

    const getYouTubeEmbedUrl = (url) => {
      if (!url) return null;
      
      const youtubeRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
      const match = url.match(youtubeRegex);
      
      if (match && match[1]) {
        return `https://www.youtube.com/embed/${match[1]}?enablejsapi=1&origin=${window.location.origin}`;
      }
      return null;
    };

    const embedUrl = getYouTubeEmbedUrl(exercise.videoUrl);
    const hasVideo = Boolean(exercise.videoUrl && exercise.videoUrl.trim());

    const getTargetMuscles = (exerciseName) => {
      const muscleMap = {
        'приседания': ['Квадрицепсы', 'Ягодичные', 'Икроножные', 'Кор'],
        'становая тяга': ['Спина', 'Ягодичные', 'Бицепс бедра', 'Трапеции'],
        'жим штанги': ['Грудные', 'Трицепсы', 'Дельтовидные'],
        'подтягивания': ['Широчайшие', 'Бицепсы', 'Ромбовидные', 'Кор'],
        'отжимания': ['Грудные', 'Трицепсы', 'Дельтовидные', 'Кор'],
        'планка': ['Кор', 'Дельтовидные', 'Ягодичные'],
        'выпады': ['Квадрицепсы', 'Ягодичные', 'Икроножные'],
        'тяга': ['Широчайшие', 'Ромбовидные', 'Бицепсы'],
        'жим': ['Грудные', 'Трицепсы', 'Дельтовидные']
      };
      
      const name = exerciseName.toLowerCase();
      for (const [key, muscles] of Object.entries(muscleMap)) {
        if (name.includes(key)) {
          return muscles;
        }
      }
      return ['Основные группы мышц'];
    };

    const targetMuscles = getTargetMuscles(exercise.name);

    const tabs = [
      { id: 'overview', label: 'Обзор', icon: 'info' },
      { id: 'technique', label: 'Техника', icon: 'book-open' },
      { id: 'muscles', label: 'Мышцы', icon: 'zap' },
      ...(hasVideo ? [{ id: 'video', label: 'Видео', icon: 'play' }] : [])
    ];

    return (
      <div className="max-w-4xl mx-auto" data-name="exercise-detail-view" data-file="components/ExerciseLibrary.js">
        <button
          onClick={onBack}
          className="btn-secondary mb-6"
        >
          ← Назад к библиотеке
        </button>

        <div className="card">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-3">
                {exercise.name}
              </h2>
              <div className="flex items-center space-x-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  exercise.type === 'strength' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {exercise.type === 'strength' ? '💪 Силовое' : '🏃 Кардио'}
                </span>
                {hasVideo && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-600">
                    🎥 Видео
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Табы навигации */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-md font-medium transition-all flex-1 justify-center ${
                  activeTab === tab.id
                    ? 'bg-white text-[var(--primary-color)] shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className={`icon-${tab.icon} text-lg`}></div>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Контент табов */}
          {activeTab === 'overview' && (
            <div>
              <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-4">
                Описание упражнения
              </h3>
              <p className="text-[var(--text-secondary)] leading-relaxed text-lg">
                {exercise.description || 'Эффективное упражнение для развития силы и выносливости. Подходит для различных уровней подготовки.'}
              </p>
            </div>
          )}

          {activeTab === 'technique' && (
            <div>
              <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-4">
                Техника выполнения
              </h3>
              <div className="bg-blue-50 rounded-xl p-6">
                <pre className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap font-sans">
                  {exercise.technique || `1. Примите правильное исходное положение
2. Выполните движение контролируемо и плавно
3. Следите за правильной техникой дыхания
4. Контролируйте темп выполнения
5. Вернитесь в исходное положение`}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'muscles' && (
            <div>
              <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-4">
                Целевые группы мышц
              </h3>
              <div className="flex flex-wrap gap-3 mb-6">
                {(exercise.targetMuscles && exercise.targetMuscles.length > 0 ? exercise.targetMuscles : targetMuscles).map((muscle, index) => (
                  <span key={index} className="px-4 py-3 bg-green-100 text-green-800 rounded-xl text-sm font-medium">
                    {muscle}
                  </span>
                ))}
              </div>
              
              {exercise.classification && (
                <div>
                  <h4 className="text-lg font-semibold text-[var(--text-primary)] mb-3">
                    Классификация упражнения
                  </h4>
                  <div className="bg-purple-50 rounded-xl p-4">
                    <span className="px-4 py-2 bg-purple-100 text-purple-800 rounded-xl text-sm font-medium">
                      {(() => {
                        const labels = {
                          'hip-dominant': 'Тазово-доминантные',
                          'knee-dominant': 'Колено-доминантные',
                          'vertical-push': 'Вертикальные жимы',
                          'vertical-pull': 'Вертикальные тяги',
                          'horizontal-push': 'Горизонтальные жимы',
                          'horizontal-pull': 'Горизонтальные тяги',
                          'core': 'Кор',
                          'calves': 'Икры',
                          'stretch': 'Стретч'
                        };
                        return labels[exercise.classification] || exercise.classification;
                      })()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'video' && hasVideo && (
            <div>
              <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-4">
                Видео-инструкция
              </h3>
              
              {!showVideo ? (
                <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-8 text-center">
                  <div className="icon-play-circle text-6xl text-red-500 mb-4"></div>
                  <h4 className="text-xl font-semibold text-[var(--text-primary)] mb-3">
                    Видео с техникой выполнения
                  </h4>
                  <p className="text-[var(--text-secondary)] mb-6">
                    Посмотрите правильную технику выполнения упражнения
                  </p>
                  <button
                    onClick={() => setShowVideo(true)}
                    className="btn-primary text-lg"
                  >
                    <div className="icon-play text-lg mr-2"></div>
                    Смотреть видео
                  </button>
                </div>
              ) : (
                <div className="bg-black rounded-xl overflow-hidden">
                  <div className="flex justify-between items-center p-4 bg-gray-900">
                    <span className="text-white font-medium">
                      Техника выполнения: {exercise.name}
                    </span>
                    <button
                      onClick={() => setShowVideo(false)}
                      className="text-white hover:text-gray-300 px-3 py-1 rounded"
                    >
                      ✕
                    </button>
                  </div>
                    <iframe
                      src={`${embedUrl}&autoplay=1&modestbranding=1&rel=0&fs=1&cc_load_policy=0&iv_load_policy=3&showinfo=0`}
                      width="100%"
                      height="400"
                      frameBorder="0"
                      allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      title={`Техника выполнения: ${exercise.name}`}
                    ></iframe>
                </div>
              )}
            </div>
          )}

          <div className="text-xs text-[var(--text-light)] mb-8 pt-6 border-t border-[var(--border-color)]">
            Создано: {new Date(exercise.createdAt).toLocaleDateString('ru-RU')}
            {exercise.updatedAt && (
              <span className="ml-4">
                Обновлено: {new Date(exercise.updatedAt).toLocaleDateString('ru-RU')}
              </span>
            )}
          </div>

          <div className="flex justify-between">
            <button
              onClick={onDelete}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all flex items-center"
            >
              <div className="icon-trash-2 text-sm mr-2"></div>
              Удалить упражнение
            </button>
            <button
              onClick={onEdit}
              className="btn-primary flex items-center"
            >
              <div className="icon-edit text-sm mr-2"></div>
              Редактировать упражнение
            </button>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ExerciseDetailView component error:', error);
    return null;
  }
}
