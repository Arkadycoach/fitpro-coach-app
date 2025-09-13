function WorkoutApp() {
  try {
    const [user, setUser] = React.useState(null);
    const [program, setProgram] = React.useState(null);
    const [currentView, setCurrentView] = React.useState('loading'); // loading, workout, complete
    const [workoutResult, setWorkoutResult] = React.useState(null);

    React.useEffect(() => {
      const savedUser = StorageManager.getUser();
      if (!savedUser || savedUser.role !== 'client') {
        window.location.href = 'index.html';
        return;
      }
      setUser(savedUser);
      loadProgramFromUrl();
    }, []);

    const loadProgramFromUrl = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const programId = urlParams.get('programId') || urlParams.get('program');
        let dayIndex = parseInt(urlParams.get('day') || '-1', 10);
        
        if (!programId) {
          setCurrentView('no-program');
          return;
        }

        // Если день не указан в URL, берем из прогресса
        if (dayIndex === -1) {
          const progressKey = 'fitpro_workout_progress';
          const savedProgress = localStorage.getItem(progressKey);
          const progress = savedProgress ? JSON.parse(savedProgress) : {};
          const programProgress = progress[programId] || { currentDay: 0 };
          dayIndex = programProgress.currentDay || 0;
          
          // Обновляем URL с выбранным днем
          const newUrl = new URL(window.location);
          newUrl.searchParams.set('day', dayIndex.toString());
          window.history.replaceState({}, '', newUrl);
        }

        // Загружаем программу по ID из базы данных (включая шаблоны)
        const savedUser = StorageManager.getUser();
        const programs = await StorageManager.getPrograms(savedUser);
        console.log('All programs:', programs);
        console.log('Looking for programId:', programId);
        
        const foundProgram = programs.find(p => {
          const id = p.objectId || p.id;
          console.log('Checking program ID:', id, 'against:', programId);
          return id === programId;
        });

        console.log('Found program:', foundProgram);

        if (foundProgram) {
          const programData = foundProgram.objectData || foundProgram;
          console.log('Program data:', programData);
          console.log('Program days:', programData.days);
          console.log('Program days length:', programData.days?.length);
          
          // Обеспечиваем правильную структуру данных программы
          const program = {
            id: foundProgram.objectId || foundProgram.id,
            name: programData.name || programData.programName,
            days: (programData.days || programData.workoutDays || []).map(day => {
              console.log('Processing day:', day.name, 'exercises:', day.exercises?.length || 0);
              
              // Проверяем разные возможные структуры упражнений
              let exercises = day.exercises || day.warmup || day.main || day.cooldown || [];
              
              // Если упражнения разделены по секциям, объединяем их
              if (!day.exercises && (day.warmup || day.main || day.cooldown)) {
                exercises = [
                  ...(day.warmup || []).map(ex => ({ ...ex, section: 'warmup' })),
                  ...(day.main || []).map(ex => ({ ...ex, section: 'main' })),
                  ...(day.cooldown || []).map(ex => ({ ...ex, section: 'cooldown' }))
                ];
              }
              
              const processedExercises = exercises.map(exercise => ({
                id: exercise.id || Math.random().toString(36).substr(2, 9),
                name: exercise.name || exercise.exerciseName || 'Упражнение без названия',
                type: exercise.type || 'strength',
                section: exercise.section || 'main',
                sets: exercise.sets || 1,
                reps: exercise.reps || '1',
                weight: exercise.weight || 'Собственный вес',
                rest: exercise.rest || exercise.restTime || 60,
                duration: exercise.duration || 0,
                intensity: exercise.intensity || 5,
                notes: exercise.notes || exercise.instructions || '',
                exerciseStyle: exercise.exerciseStyle || 'normal',
                instructions: exercise.instructions || exercise.notes || '',
                ...exercise
              }));
              
              console.log('Processed exercises for day:', day.name, processedExercises.length);
              
              // Группируем упражнения по секциям для удобства
              const warmupExercises = processedExercises.filter(ex => ex.section === 'warmup');
              const mainExercises = processedExercises.filter(ex => ex.section === 'main');
              const cooldownExercises = processedExercises.filter(ex => ex.section === 'cooldown');
              
              // Если нет упражнений в секциях, помещаем все в основную часть
              if (warmupExercises.length === 0 && mainExercises.length === 0 && cooldownExercises.length === 0 && processedExercises.length > 0) {
                processedExercises.forEach(ex => ex.section = 'main');
                return {
                  ...day,
                  exercises: processedExercises,
                  warmup: [],
                  main: processedExercises,
                  cooldown: []
                };
              }
              
              return {
                ...day,
                exercises: processedExercises,
                warmup: warmupExercises,
                main: mainExercises.length > 0 ? mainExercises : processedExercises, // Fallback к всем упражнениям если нет основных
                cooldown: cooldownExercises
              };
            }),
            trainerId: programData.trainerId,
            clientName: programData.clientName,
            currentDay: dayIndex,
            ...programData
          };
          
          console.log('Processed program with exercises:', program);
          
          // Проверяем, есть ли упражнения в программе
          const totalExercises = program.days.reduce((total, day) => total + (day.exercises?.length || 0), 0);
          console.log('Total exercises in program:', totalExercises);
          
          if (totalExercises === 0) {
            console.warn('No exercises found in program');
          }
          
          setProgram(program);
          setCurrentView('workout');
          
          // Отправляем событие для установки начального дня
          window.dispatchEvent(new CustomEvent('fitpro_set_initial_day', { 
            detail: { dayIndex } 
          }));
        } else {
          console.error('Program not found with ID:', programId);
          setCurrentView('program-not-found');
        }
      } catch (error) {
        console.error('Ошибка загрузки программы:', error);
        setCurrentView('error');
      }
    };

    const handleWorkoutComplete = (result) => {
      // Обновляем прогресс программы
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const programId = urlParams.get('programId') || urlParams.get('program');
        const dayIndex = parseInt(urlParams.get('day') || '0', 10);
        
        if (programId) {
          const progressKey = 'fitpro_workout_progress';
          const savedProgress = localStorage.getItem(progressKey);
          const progress = savedProgress ? JSON.parse(savedProgress) : {};
          
          const programProgress = progress[programId] || { currentDay: 0, completedDays: [] };
          const completedDays = [...programProgress.completedDays];
          
          if (!completedDays.includes(dayIndex)) {
            completedDays.push(dayIndex);
          }
          
          // Обновляем текущий день на следующий (если есть)
          const totalDays = program?.days?.length || 0;
          const nextDay = dayIndex < totalDays - 1 ? dayIndex + 1 : programProgress.currentDay;
          
          progress[programId] = {
            currentDay: nextDay,
            completedDays: completedDays
          };
          
          localStorage.setItem(progressKey, JSON.stringify(progress));
          
          // Сохраняем журнал тренировки
          const workoutLog = {
            programId: programId,
            dayIndex: dayIndex,
            dayName: program?.days?.[dayIndex]?.name || `День ${dayIndex + 1}`,
            completedAt: new Date().toISOString(),
            feedback: result.feedback || ''
          };
          
          const logsKey = 'fitpro_workout_logs';
          const savedLogs = localStorage.getItem(logsKey);
          const logs = savedLogs ? JSON.parse(savedLogs) : [];
          logs.push(workoutLog);
          localStorage.setItem(logsKey, JSON.stringify(logs));
        }
        
      } catch (error) {
        console.error('Ошибка сохранения прогресса:', error);
      }
      
      setWorkoutResult(result);
      setCurrentView('complete');
    };

    const handleBackToPrograms = () => {
      window.location.href = 'my-programs.html';
    };

    if (currentView === 'loading') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
          <div className="text-center text-white">
            <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold">Загрузка тренировки...</h2>
          </div>
        </div>
      );
    }

    if (currentView === 'no-program' || currentView === 'program-not-found') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
          <div className="text-center text-white p-8 max-w-md">
            <div className="icon-search text-6xl mb-6 opacity-50"></div>
            <h2 className="text-2xl font-bold mb-4">
              {currentView === 'no-program' ? 'Программа не выбрана' : 'Программа не найдена'}
            </h2>
            <p className="mb-6 opacity-80">
              {currentView === 'no-program' 
                ? 'Выберите программу тренировок для начала'
                : 'Запрашиваемая программа не существует'
              }
            </p>
            <button
              onClick={handleBackToPrograms}
              className="btn-workout-primary"
            >
              <div className="icon-list text-lg mr-2"></div>
              Мои программы
            </button>
          </div>
        </div>
      );
    }

    if (currentView === 'error') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-red-900 to-gray-900 flex items-center justify-center">
          <div className="text-center text-white p-8 max-w-md">
            <div className="icon-alert-circle text-6xl mb-6 opacity-50"></div>
            <h2 className="text-2xl font-bold mb-4">Ошибка загрузки</h2>
            <p className="mb-6 opacity-80">Произошла ошибка при загрузке программы тренировок</p>
            <button
              onClick={handleBackToPrograms}
              className="btn-workout-primary"
            >
              <div className="icon-home text-lg mr-2"></div>
              На главную
            </button>
          </div>
        </div>
      );
    }

    if (currentView === 'workout' && program) {
      return (
        <WorkoutSession
          program={program}
          onComplete={handleWorkoutComplete}
          onBack={handleBackToPrograms}
        />
      );
    }

    if (currentView === 'complete' && workoutResult) {
      return (
        <WorkoutComplete
          workoutData={workoutResult}
          onFinish={handleBackToPrograms}
          onBackToPrograms={handleBackToPrograms}
        />
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 flex items-center justify-center">
        <div className="text-center text-white p-8">
          <div className="icon-loader text-6xl mb-4 animate-spin"></div>
          <h2 className="text-xl font-semibold">Загрузка...</h2>
        </div>
      </div>
    );
  } catch (error) {
    console.error('WorkoutApp error:', error);
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center">
        <div className="text-center text-red-600 p-8">
          <div className="icon-alert-circle text-6xl mb-4"></div>
          <h2 className="text-2xl font-bold mb-4">Критическая ошибка</h2>
          <button onClick={() => window.location.href = 'index.html'} className="btn-workout-primary">
            На главную
          </button>
        </div>
      </div>
    );
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<WorkoutApp />);
