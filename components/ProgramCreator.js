// Главный компонент создания программы - управляет состоянием и координирует работу всех подкомпонентов
function ProgramCreator({ program = null, onProgramCreated, onBack }) {
    const [programName, setProgramName] = React.useState(program?.name || '');
    const [clientName, setClientName] = React.useState(program?.clientName || '');
    const [weeks, setWeeks] = React.useState(1);
    const [daysPerWeek, setDaysPerWeek] = React.useState(3);
    const [workoutDays, setWorkoutDays] = React.useState(program?.days || []);
    const [exerciseLibrary, setExerciseLibrary] = React.useState([]);
    const [isExerciseModalOpen, setIsExerciseModalOpen] = React.useState(false);
    const [selectedDayId, setSelectedDayId] = React.useState(null);
    const [selectedExercise, setSelectedExercise] = React.useState(null);
    const [isEditing] = React.useState(!!program);

    // Загрузка библиотеки упражнений при инициализации
    const generateDaysForWeeks = (weekCount, daysCount = 3) => {
      const newDays = [];
      const baseTimestamp = Date.now();
      let counter = 0;
      
      for (let week = 1; week <= weekCount; week++) {
        for (let day = 1; day <= daysCount; day++) {
          newDays.push({
            id: `week-${week}-day-${day}-${baseTimestamp}-${counter}`,
            name: `Неделя ${week}, День ${day}`,
            exercises: [],
            week: week,
            dayOfWeek: day
          });
          counter++;
        }
      }
      setWorkoutDays(newDays);
    };

    // Создаем fallback данные для упражнений
    const getFallbackExercises = () => {
      return [
        {
          id: 'fallback-1',
          name: 'Приседания',
          description: 'Базовое упражнение для ног и ягодиц',
          type: 'strength',
          targetMuscles: ['Квадрицепсы', 'Ягодицы', 'Икры']
        },
        {
          id: 'fallback-2', 
          name: 'Отжимания',
          description: 'Упражнение для грудных мышц и трицепсов',
          type: 'strength',
          targetMuscles: ['Грудные', 'Трицепсы', 'Плечи']
        },
        {
          id: 'fallback-3',
          name: 'Планка',
          description: 'Статическое упражнение для укрепления кора',
          type: 'strength',
          targetMuscles: ['Пресс', 'Спина', 'Плечи']
        },
        {
          id: 'fallback-4',
          name: 'Бег на месте',
          description: 'Кардио упражнение для разминки',
          type: 'cardio',
          targetMuscles: ['Ноги', 'Сердечно-сосудистая система']
        },
        {
          id: 'fallback-5',
          name: 'Подтягивания',
          description: 'Упражнение для спины и бицепсов',
          type: 'strength',
          targetMuscles: ['Широчайшие', 'Бицепсы', 'Предплечья']
        },
        {
          id: 'fallback-6',
          name: 'Жим лежа',
          description: 'Базовое упражнение для грудных мышц',
          type: 'strength',
          targetMuscles: ['Грудные', 'Трицепсы', 'Плечи']
        },
        {
          id: 'fallback-7',
          name: 'Становая тяга',
          description: 'Комплексное упражнение для всего тела',
          type: 'strength',
          targetMuscles: ['Спина', 'Ягодицы', 'Ноги']
        },
        {
          id: 'fallback-8',
          name: 'Прыжки на скакалке',
          description: 'Кардио упражнение высокой интенсивности',
          type: 'cardio',
          targetMuscles: ['Ноги', 'Сердечно-сосудистая система']
        }
      ];
    };

    const loadExerciseLibrary = async () => {
      try {
        console.log('Загружаем библиотеку упражнений...');
        let exercises = [];
        
        // Пытаемся загрузить из StorageManager
        try {
          exercises = await StorageManager.getExercises();
          console.log('Загружено упражнений из StorageManager:', exercises?.length || 0);
        } catch (error) {
          console.log('Ошибка загрузки из StorageManager:', error);
        }
        
        // Если упражнений мало или нет, дополняем fallback данными
        if (!exercises || exercises.length < 5) {
          console.log('Дополняем fallback упражнениями');
          const fallbackExercises = getFallbackExercises();
          
          // Объединяем существующие и fallback упражнения
          const combinedExercises = [...(exercises || []), ...fallbackExercises];
          
          // Удаляем дубликаты по имени
          const uniqueExercises = combinedExercises.filter((exercise, index, self) =>
            index === self.findIndex(e => e.name === exercise.name)
          );
          
          setExerciseLibrary(uniqueExercises);
          console.log('Итого упражнений после объединения:', uniqueExercises.length);
          
          // Сохраняем обновленный список
          try {
            if (typeof StorageManager.saveExercises === 'function') {
              await StorageManager.saveExercises(uniqueExercises);
            } else {
              localStorage.setItem('fitpro_exercises', JSON.stringify(uniqueExercises));
            }
          } catch (saveError) {
            console.log('Не удалось сохранить упражнения:', saveError);
            localStorage.setItem('fitpro_exercises', JSON.stringify(uniqueExercises));
          }
        } else {
          setExerciseLibrary(exercises);
          console.log('Используем загруженные упражнения:', exercises.length);
        }
      } catch (error) {
        console.error('Критическая ошибка загрузки библиотеки упражнений:', error);
        const fallbackExercises = getFallbackExercises();
        setExerciseLibrary(fallbackExercises);
        console.log('Используем только fallback упражнения:', fallbackExercises.length);
      }
    };

    React.useEffect(() => {
      loadExerciseLibrary();
      
      // Если редактируем программу, инициализируем данные
      if (isEditing && program) {
        console.log('Инициализируем данные программы для редактирования:', program);
        if (program.days && program.days.length > 0) {
          setWorkoutDays(program.days);
        } else {
          generateDaysForWeeks(1, 3);
        }
      } else {
        generateDaysForWeeks(1, 3);
      }
    }, [isEditing, program]);

    const addDay = () => {
      const uniqueId = `day-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newDay = {
        id: uniqueId,
        name: `День ${workoutDays.length + 1}`,
        exercises: []
      };
      setWorkoutDays([...workoutDays, newDay]);
    };

    const addExercise = (dayIndex, sectionKey, exercise) => {
      setWorkoutDays(days => days.map((day, index) => {
        if (index === dayIndex) {
          const uniqueId = `${day.id}-exercise-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          const newExercise = {
            id: uniqueId,
            ...exercise,
            section: sectionKey,
            sets: exercise.type === 'strength' ? 3 : 1,
            reps: exercise.type === 'strength' ? 10 : '',
            duration: exercise.type === 'cardio' ? 30 : '',
            weight: '',
            rest: 60,
            notes: '',
            exerciseStyle: 'normal'
          };
          return {
            ...day,
            exercises: [...day.exercises, newExercise]
          };
        }
        return day;
      }));
    };

    const updateExercise = (dayIndex, exerciseId, field, value) => {
      setWorkoutDays(days => days.map((day, index) => {
        if (index === dayIndex) {
          return {
            ...day,
            exercises: day.exercises.map(ex => 
              ex.id === exerciseId ? { ...ex, [field]: value } : ex
            )
          };
        }
        return day;
      }));
    };

    const removeExercise = (dayIndex, exerciseId) => {
      setWorkoutDays(days => days.map((day, index) => {
        if (index === dayIndex) {
          return {
            ...day,
            exercises: day.exercises.filter(ex => ex.id !== exerciseId)
          };
        }
        return day;
      }));
    };

    const openExerciseModal = (dayIndex, sectionKey) => {
      setSelectedDayId(dayIndex);
      setSelectedExercise({ section: sectionKey });
      setIsExerciseModalOpen(true);
    };

    const selectExercise = (exercise) => {
      if (selectedDayId !== null && selectedExercise && exercise) {
        addExercise(selectedDayId, selectedExercise.section, exercise);
        setIsExerciseModalOpen(false);
        setSelectedDayId(null);
        setSelectedExercise(null);
      }
    };

    // Функция для добавления упражнения напрямую из библиотеки
    const handleDirectExerciseAdd = (exercise, dayIndex, section) => {
      if (exercise && dayIndex !== undefined && section) {
        addExercise(dayIndex, section, exercise);
      }
    };

    const saveProgram = async () => {
      if (!programName.trim()) {
        alert('Введите название программы');
        return;
      }

      try {
        const user = StorageManager.getUser();
        if (!user) {
          alert('Пользователь не авторизован');
          window.location.href = 'index.html';
          return;
        }

        const programData = {
          id: isEditing ? program.id : Date.now().toString(),
          name: programName,
          clientName: clientName || 'Без назначения',
          trainerId: user.id,
          trainerName: user.name,
          days: workoutDays,
          status: isEditing ? program.status : 'active',
          createdAt: isEditing ? program.createdAt : new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        if (isEditing) {
          await StorageManager.updateProgram(program.id, programData);
          alert('Программа успешно обновлена!');
        } else {
          await StorageManager.saveProgram(programData);
          alert('Программа успешно создана!');
        }
        
        if (onProgramCreated) {
          onProgramCreated();
        } else {
          window.location.href = 'my-programs.html';
        }
      } catch (error) {
        console.error('Ошибка сохранения программы:', error);
        alert('Ошибка при сохранении программы');
      }
    };

    const saveAsTemplate = async () => {
      if (!programName.trim()) {
        alert('Введите название программы');
        return;
      }

      try {
        const template = {
          id: Date.now().toString(),
          name: programName,
          days: workoutDays,
          createdAt: new Date().toISOString()
        };

        await StorageManager.saveProgramTemplate(template);
        alert('Шаблон успешно сохранен!');
      } catch (error) {
        console.error('Ошибка сохранения шаблона:', error);
        alert('Ошибка при сохранении шаблона');
      }
    };

    return (
      <div className="min-h-screen bg-[var(--bg-light)]">
        <div className="p-4 sm:p-6 lg:p-8">
          <ProgramBuilder
            programName={programName}
            setProgramName={setProgramName}
            clientName={clientName}
            setClientName={setClientName}
            weeks={weeks}
            setWeeks={setWeeks}
            daysPerWeek={daysPerWeek}
            setDaysPerWeek={setDaysPerWeek}
            workoutDays={workoutDays}
            onAddDay={addDay}
            onAddExercise={addExercise}
            onUpdateExercise={updateExercise}
            onRemoveExercise={removeExercise}
            onSaveProgram={saveProgram}
            onSaveAsTemplate={saveAsTemplate}
            onOpenExerciseModal={openExerciseModal}
            generateDaysForWeeks={generateDaysForWeeks}
            isEditing={isEditing}
            exerciseLibrary={exerciseLibrary}
            onRefreshLibrary={loadExerciseLibrary}
            onExerciseSelect={selectExercise}
            onDirectAdd={handleDirectExerciseAdd}
          />
        </div>

        {isExerciseModalOpen && (
          <ExerciseModal
            exercises={exerciseLibrary}
            onSelect={selectExercise}
            onClose={() => {
              setIsExerciseModalOpen(false);
              setSelectedDayId(null);
            }}
          />
        )}
      </div>
    );
}