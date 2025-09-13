function WorkoutTimer({ isActive, onStart, onPause, onReset, duration = 0, restTime = 0, onRestComplete }) {
  try {
    const [time, setTime] = React.useState(duration);
    const [isResting, setIsResting] = React.useState(false);
    const [restTimer, setRestTimer] = React.useState(restTime);
    
    React.useEffect(() => {
      let interval = null;
      
      if (isActive && !isResting) {
        interval = setInterval(() => {
          setTime(prevTime => prevTime + 1);
        }, 1000);
      } else if (isResting && restTimer > 0) {
        interval = setInterval(() => {
          setRestTimer(prevTime => {
            if (prevTime <= 1) {
              setIsResting(false);
              if (onRestComplete) onRestComplete();
              return 0;
            }
            return prevTime - 1;
          });
        }, 1000);
      }
      
      return () => clearInterval(interval);
    }, [isActive, isResting, restTimer]);

    const formatTime = (seconds) => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;
      
      if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      }
      return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const startRest = (seconds) => {
      setRestTimer(seconds);
      setIsResting(true);
    };

    const resetRest = () => {
      setIsResting(false);
      setRestTimer(0);
    };

    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = isResting ? 
      `${((restTime - restTimer) / restTime) * circumference} ${circumference}` :
      `${circumference} ${circumference}`;

    return (
      <div className="text-center" data-name="workout-timer" data-file="components/WorkoutTimer.js">
        <div className="relative inline-block mb-6">
          <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 144 144">
            <circle
              cx="72"
              cy="72"
              r={radius}
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="8"
              fill="none"
            />
            {isResting && (
              <circle
                cx="72"
                cy="72"
                r={radius}
                stroke="#f59e0b"
                strokeWidth="8"
                fill="none"
                strokeDasharray={strokeDasharray}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="timer-display">
              {isResting ? formatTime(restTimer) : formatTime(time)}
            </div>
            <div className="text-white text-sm opacity-80 mt-1">
              {isResting ? 'Отдых' : 'Тренировка'}
            </div>
          </div>
        </div>

        <div className="flex justify-center space-x-4">
          {!isActive && !isResting ? (
            <button onClick={onStart} className="btn-workout-primary">
              <div className="icon-play text-xl mr-2"></div>
              Начать тренировку
            </button>
          ) : (
            <>
              <button 
                onClick={isActive ? onPause : onStart}
                className="btn-workout-secondary"
                disabled={isResting}
              >
                <div className={`icon-${isActive ? 'pause' : 'play'} text-lg mr-2`}></div>
                {isActive ? 'Пауза' : 'Продолжить'}
              </button>
              
              <button 
                onClick={() => {
                  onReset();
                  resetRest();
                }} 
                className="btn-workout-secondary"
              >
                <div className="icon-rotate-ccw text-lg mr-2"></div>
                Сброс
              </button>
              
              {!isResting ? (
                <button 
                  onClick={() => startRest(90)}
                  className="btn-workout-secondary"
                >
                  <div className="icon-clock text-lg mr-2"></div>
                  Отдых 90с
                </button>
              ) : (
                <button 
                  onClick={resetRest}
                  className="btn-workout-secondary"
                >
                  <div className="icon-x text-lg mr-2"></div>
                  Остановить отдых
                </button>
              )}
            </>
          )}
        </div>
        
        {isResting && restTimer <= 10 && restTimer > 0 && (
          <div className="mt-4 text-yellow-300 font-bold text-xl animate-pulse">
            Готовьтесь! {restTimer}
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('WorkoutTimer component error:', error);
    return null;
  }
}