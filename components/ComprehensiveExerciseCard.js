// Полная карточка упражнения с описанием, техникой и встроенным видеоплеером
function ComprehensiveExerciseCard({ exercise }) {
  try {
    const [showVideo, setShowVideo] = React.useState(false);
    const [activeTab, setActiveTab] = React.useState('overview');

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

    const getDifficultyColor = (difficulty) => {
      switch (difficulty?.toLowerCase()) {
        case 'легкий': return 'bg-green-100 text-green-800';
        case 'средний': return 'bg-yellow-100 text-yellow-800';
        case 'сложный': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    const tabs = [
      { id: 'overview', label: 'Обзор', icon: 'info' },
      { id: 'technique', label: 'Техника', icon: 'book-open' },
      { id: 'video', label: 'Видео', icon: 'play' }
    ];

    return (
      <div className="card max-w-4xl mx-auto" data-name="comprehensive-exercise-card" data-file="components/ComprehensiveExerciseCard.js">
        {/* Заголовок упражнения */}
        <div className="mb-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h2 className="text-4xl font-bold text-[var(--text-primary)] mb-3">
                {exercise.name}
              </h2>
              <div className="flex items-center space-x-3 mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  exercise.type === 'strength' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {exercise.type === 'strength' ? '💪 Силовое' : '🏃 Кардио'}
                </span>
                
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(exercise.difficulty)}`}>
                  {exercise.difficulty}
                </span>
                
                {hasVideo && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-600">
                    🎥 Видео
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Основные параметры */}
          {exercise.type === 'strength' && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-6">
              <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                Рекомендуемые параметры
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{exercise.sets}</div>
                  <div className="text-sm text-[var(--text-secondary)]">Подходов</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{exercise.reps}</div>
                  <div className="text-sm text-[var(--text-secondary)]">Повторений</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{exercise.weight}кг</div>
                  <div className="text-sm text-[var(--text-secondary)]">Вес</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{exercise.rest}с</div>
                  <div className="text-sm text-[var(--text-secondary)]">Отдых</div>
                </div>
              </div>
            </div>
          )}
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
          <div className="space-y-6">
            {/* Описание */}
            <div>
              <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-3">
                Описание упражнения
              </h3>
              <p className="text-[var(--text-secondary)] leading-relaxed text-lg">
                {exercise.description}
              </p>
            </div>

            {/* Целевые мышцы */}
            {exercise.targetMuscles && (
              <div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-3">
                  Целевые мышцы
                </h3>
                <div className="flex flex-wrap gap-2">
                  {exercise.targetMuscles.map((muscle, index) => (
                    <span key={index} className="px-3 py-2 bg-green-100 text-green-800 rounded-lg text-sm font-medium">
                      {muscle}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Оборудование */}
            {exercise.equipment && (
              <div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-3">
                  Необходимое оборудование
                </h3>
                <p className="text-[var(--text-secondary)] bg-gray-50 p-4 rounded-lg">
                  {exercise.equipment}
                </p>
              </div>
            )}

            {/* Заметки тренера */}
            {exercise.notes && (
              <div className="bg-amber-50 border-l-4 border-amber-400 p-6 rounded-lg">
                <div className="flex items-start space-x-3">
                  <div className="icon-alert-triangle text-amber-600 text-xl mt-1"></div>
                  <div>
                    <h4 className="font-semibold text-amber-800 mb-2">Важные замечания</h4>
                    <p className="text-amber-700">{exercise.notes}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'technique' && (
          <div>
            <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-4">
              Техника выполнения
            </h3>
            <div className="bg-blue-50 rounded-xl p-6">
              <pre className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap font-sans">
                {exercise.technique}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'video' && (
          <div>
            <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-4">
              Видео-инструкция
            </h3>
            
            {hasVideo ? (
              <div>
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
            ) : (
              <div className="bg-gray-50 rounded-xl p-8 text-center">
                <div className="icon-video-off text-4xl text-gray-400 mb-4"></div>
                <p className="text-[var(--text-secondary)]">
                  Видео-инструкция для этого упражнения пока недоступна
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('ComprehensiveExerciseCard component error:', error);
    return null;
  }
}