function RestTimer({ duration, onComplete, onSkip }) {
  try {
    const [timeLeft, setTimeLeft] = React.useState(duration);
    const [isActive, setIsActive] = React.useState(true);

    React.useEffect(() => {
      let interval = null;
      
      if (isActive && timeLeft > 0) {
        interval = setInterval(() => {
          setTimeLeft(timeLeft => timeLeft - 1);
        }, 1000);
      } else if (timeLeft === 0) {
        onComplete();
      }
      
      return () => clearInterval(interval);
    }, [isActive, timeLeft, onComplete]);

    const formatTime = (seconds) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const toggleTimer = () => {
      setIsActive(!isActive);
    };

    const progress = ((duration - timeLeft) / duration) * 100;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 text-center">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Отдых</h3>
            <p className="text-gray-600">Время восстановления между подходами</p>
          </div>

          <div className="relative w-48 h-48 mx-auto mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" strokeWidth="6" />
              <circle
                cx="50" cy="50" r="45" fill="none" stroke="#3b82f6" strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {formatTime(timeLeft)}
                </div>
                <div className="text-sm text-gray-500">
                  {isActive ? 'Отдыхаем' : 'Пауза'}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center space-x-4 mb-4">
            <button onClick={toggleTimer} className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors flex items-center">
              <div className={`icon-${isActive ? 'pause' : 'play'} text-xl mr-2`}></div>
              {isActive ? 'Пауза' : 'Продолжить'}
            </button>
            
            <button onClick={onSkip} className="px-6 py-3 bg-gray-500 text-white rounded-xl font-medium hover:bg-gray-600 transition-colors flex items-center">
              <div className="icon-skip-forward text-xl mr-2"></div>
              Пропустить
            </button>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('RestTimer component error:', error);
    return null;
  }
}