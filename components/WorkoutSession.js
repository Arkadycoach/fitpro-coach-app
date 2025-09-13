function WorkoutSession({ program, onComplete, onBack }) {
  try {
    const [currentDay, setCurrentDay] = React.useState(program.currentDay || 0);
    const [allExercises, setAllExercises] = React.useState([]);
    const [exerciseData, setExerciseData] = React.useState({});
    const [isActive, setIsActive] = React.useState(false);
    const [startTime, setStartTime] = React.useState(null);
    const [workoutDuration, setWorkoutDuration] = React.useState(0);
    const [showWorkoutFeedback, setShowWorkoutFeedback] = React.useState(false);

    const day = program.days[currentDay];

    // Слушаем событие установки начального дня
    React.useEffect(() => {
      const handleSetInitialDay = (event) => {
        const { dayIndex } = event.detail;
        setCurrentDay(dayIndex);
        resetWorkoutState();
      };

      window.addEventListener('fitpro_set_initial_day', handleSetInitialDay);
      return () => window.removeEventListener('fitpro_set_initial_day', handleSetInitialDay);
    }, []);

    // Загружаем все упражнения дня
    React.useEffect(() => {
      if (!day) return;
      
      let exercises = [];
      
      if (day.warmup && day.warmup.length > 0) {
        exercises = exercises.concat(day.warmup.map(ex => ({ ...ex, section: 'warmup' })));
      }
      if (day.main && day.main.length > 0) {
        exercises = exercises.concat(day.main.map(ex => ({ ...ex, section: 'main' })));
      }
      if (day.cooldown && day.cooldown.length > 0) {
        exercises = exercises.concat(day.cooldown.map(ex => ({ ...ex, section: 'cooldown' })));
      }
      
      if (exercises.length === 0 && day.exercises && day.exercises.length > 0) {
        exercises = day.exercises.map(ex => ({ ...ex, section: ex.section || 'main' }));
      }
      
      // Если все еще нет упражнений, попробуем найти их в других полях
      if (exercises.length === 0) {
        console.log('No exercises found, checking day structure:', day);
        if (day.exercises) {
          exercises = day.exercises;
        }
      }
      
      console.log('All exercises for day:', exercises);
      console.log('WorkoutSession DEBUG - количество упражнений:', exercises.length);
      console.log('WorkoutSession DEBUG - первое упражнение:', exercises[0]);
      setAllExercises(exercises);
      
      const initialData = {};
      exercises.forEach(exercise => {
        initialData[exercise.id] = {
          sets: Array.from({ length: exercise.sets || 1 }).map(() => ({
            weight: '',
            reps: '',
            completed: false
          }))
        };
      });
      setExerciseData(initialData);
    }, [currentDay, day]);

    const resetWorkoutState = () => {
      setIsActive(false);
      setStartTime(null);
      setWorkoutDuration(0);
      setExerciseData({});
    };

    const goToPrevDay = () => {
      if (currentDay > 0) {
        const newDay = currentDay - 1;
        setCurrentDay(newDay);
        updateDayInUrl(newDay);
        resetWorkoutState();
      }
    };

    const goToNextDay = () => {
      if (currentDay < program.days.length - 1) {
        const newDay = currentDay + 1;
        setCurrentDay(newDay);
        updateDayInUrl(newDay);
        resetWorkoutState();
      }
    };

    const updateDayInUrl = (dayIndex) => {
      const url = new URL(window.location);
      url.searchParams.set('day', dayIndex.toString());
      window.history.pushState({}, '', url);
    };

    React.useEffect(() => {
      let interval = null;
      if (isActive && startTime) {
        interval = setInterval(() => {
          setWorkoutDuration(Math.floor((Date.now() - startTime) / 1000));
        }, 1000);
      }
      return () => clearInterval(interval);
    }, [isActive, startTime]);

    const startWorkout = () => {
      setIsActive(true);
      setStartTime(Date.now());
    };

    const pauseWorkout = () => {
      setIsActive(false);
    };

    const resetWorkout = () => {
      setIsActive(false);
      setStartTime(null);
      setWorkoutDuration(0);
      setExerciseData({});
      console.log('🔄 Тренировка сброшена');
    };

    const handleUpdateSet = (exerciseId, setIndex, field, value) => {
      setExerciseData(prev => ({
        ...prev,
        [exerciseId]: {
          ...prev[exerciseId],
          sets: prev[exerciseId].sets.map((set, index) => 
            index === setIndex ? { ...set, [field]: value } : set
          )
        }
      }));
    };

    const handleToggleSet = (exerciseId, setIndex) => {
      setExerciseData(prev => ({
        ...prev,
        [exerciseId]: {
          ...prev[exerciseId],
          sets: prev[exerciseId].sets.map((set, index) => 
            index === setIndex ? { ...set, completed: !set.completed } : set
          )
        }
      }));
    };

    const handleCompleteWorkout = () => {
      setShowWorkoutFeedback(true);
    };

    const handleWorkoutFeedbackSubmit = async (feedbackData) => {
      try {
        const workoutResult = {
          programId: program.id,
          programName: program.name,
          dayName: day.name,
          dayIndex: currentDay,
          duration: workoutDuration,
          completedAt: new Date().toISOString(),
          exercises: exerciseData,
          feedback: feedbackData
        };

        await StorageManager.saveWorkout(workoutResult);

        // Обновляем прогресс тренировок
        const updatedProgress = StorageManager.updateWorkoutProgress(program.id, currentDay);
        
        if (updatedProgress) {
          // Проверяем, завершены ли все дни программы
          const totalDays = program.days?.length || 0;
          const completedDaysCount = updatedProgress.completedDays.length;
          
          if (completedDaysCount >= totalDays && totalDays > 0) {
            try {
              const statusUpdated = await StorageManager.updateProgramStatus(program.id, 'completed');
              if (statusUpdated) {
                console.log('Программа помечена как завершенная');
              }
            } catch (error) {
              console.log('Не удалось обновить статус программы, но тренировка сохранена:', error);
            }
          }
        }

        if (onComplete) onComplete(workoutResult);
      } catch (error) {
        console.error('Ошибка сохранения тренировки:', error);
        if (onComplete) onComplete({ error: error.message });
      }
    };

    if (!day || !allExercises || allExercises.length === 0) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
          <div className="text-center text-white p-8">
            <div className="icon-alert-circle text-6xl mb-4 opacity-50"></div>
            <h2 className="text-2xl font-bold mb-4">
              {!day ? 'День тренировки не найден' : 'Упражнения не найдены'}
            </h2>
            <button onClick={onBack} className="btn-workout-primary">
              Вернуться назад
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
        {showWorkoutFeedback && (
          <WorkoutFeedback
            onSubmit={handleWorkoutFeedbackSubmit}
            onCancel={() => setShowWorkoutFeedback(false)}
          />
        )}

        <div className="workout-header">
          <button onClick={onBack} className="mb-4 text-white/80 hover:text-white transition-colors">
            <div className="icon-arrow-left text-xl mr-2"></div>
            Назад
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{program.name}</h1>
              <h2 className="text-xl opacity-90">{day.name}</h2>
            </div>
            
            <WorkoutTimer 
              isActive={isActive}
              onStart={startWorkout}
              onPause={pauseWorkout}
              onReset={resetWorkout}
              duration={workoutDuration}
            />
          </div>

          <div className="mt-6 flex items-center justify-between bg-white/10 rounded-xl p-4">
            <button
              onClick={goToPrevDay}
              disabled={currentDay === 0}
              className={`flex items-center px-4 py-2 rounded-lg transition-all ${
                currentDay === 0
                  ? 'bg-white/5 text-white/30 cursor-not-allowed'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              <div className="icon-chevron-left mr-2"></div>
              Предыдущий день
            </button>
            
            <span className="text-white font-semibold">
              День {currentDay + 1} из {program.days.length}
            </span>
            
            <button
              onClick={goToNextDay}
              disabled={currentDay >= program.days.length - 1}
              className={`flex items-center px-4 py-2 rounded-lg transition-all ${
                currentDay >= program.days.length - 1
                  ? 'bg-white/5 text-white/30 cursor-not-allowed'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Следующий день
              <div className="icon-chevron-right ml-2"></div>
            </button>
          </div>
        </div>

        <div className="mobile-container">
          {console.log('WorkoutSession RENDER - allExercises:', allExercises)}
          {allExercises.map((exercise, index) => {
            console.log(`WorkoutSession RENDER - упражнение ${index}:`, exercise);
            return (
              <ExerciseCard
                key={exercise.id || index}
                exercise={exercise}
                exerciseIndex={index}
                exerciseData={exerciseData[exercise.id] || { sets: [] }}
                onUpdateSet={handleUpdateSet}
                onToggleSet={handleToggleSet}
              />
            );
          })}
        </div>

        {!showWorkoutFeedback && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-40">
            <button
              onClick={handleCompleteWorkout}
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-full font-semibold text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 flex items-center"
            >
              <div className="icon-check text-2xl mr-3"></div>
              Завершить тренировку
            </button>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('WorkoutSession component error:', error);
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center">
        <div className="text-center text-red-600 p-8">
          <div className="icon-alert-circle text-6xl mb-4"></div>
          <h2 className="text-2xl font-bold mb-4">Ошибка тренировки</h2>
          <button onClick={onBack} className="btn-workout-primary">
            Вернуться назад
          </button>
        </div>
      </div>
    );
  }
}
