// Полностью автономный менеджер хранения данных
const StorageManager = {
  // Проверка доступности API (всегда возвращает false для автономного режима)
  isApiAvailable: () => {
    return false; // Принудительно отключаем все обращения к API
  },

  // Упражнения - полностью локальный режим
  getExercises: async () => {
    console.log('StorageManager.getExercises - загрузка упражнений (автономный режим)');
    
    let localExercises = [];
    try {
      const exercises = localStorage.getItem('fitpro_exercises');
      localExercises = exercises ? JSON.parse(exercises) : [];
      console.log('Локальные упражнения:', localExercises.length);
    } catch (error) {
      console.log('Ошибка чтения локальных упражнений:', error);
      localExercises = [];
    }

    // Если есть локальные данные, возвращаем их
    if (localExercises.length > 0) {
      return localExercises;
    }

    // Инициализируем базовые упражнения
    console.log('Инициализация базовых упражнений');
    const fallbackExercises = StorageManager.getFallbackExercises();
    localStorage.setItem('fitpro_exercises', JSON.stringify(fallbackExercises));
    return fallbackExercises;
  },

  // Программы тренировок - полностью локальный режим
  getPrograms: async (filterByUser = null) => {
    console.log('=== StorageManager.getPrograms ===');
    console.log('Пользователь для фильтрации:', filterByUser);
    console.log('TEST: Функция getPrograms вызвана');
    
    let localPrograms = [];
    try {
      const programs = localStorage.getItem('fitpro_programs');
      localPrograms = programs ? JSON.parse(programs) : [];
      console.log('Локальные программы найдены:', localPrograms.length);
    } catch (error) {
      console.log('Ошибка чтения локальных программ:', error);
      localPrograms = [];
    }

    // Если есть локальные данные, возвращаем их
    if (localPrograms.length > 0) {
      console.log('Найдено локальных программ:', localPrograms.length);
      console.log('Пользователь для фильтрации:', filterByUser);
      
      // Простые логи для отладки
      console.log('DEBUG: Начинаем фильтрацию программ');
      console.log('DEBUG: Роль пользователя:', filterByUser?.role);
      
      // Показываем все программы для отладки
      localPrograms.forEach((program, index) => {
        const programData = program.objectData || program;
        console.log(`Программа ${index + 1}:`, {
          name: programData.name,
          clientName: programData.clientName || programData.client_name,
          trainerId: programData.trainerId,
          isTemplate: programData.isTemplate
        });
      });
      
      if (filterByUser) {
        if (filterByUser.role === 'client') {
          // Для клиента показываем программы назначенные ему + шаблонные программы
          const userPrograms = localPrograms.filter(p => {
            const programData = p.objectData || p;
            const clientName = programData.clientName || programData.client_name || p.clientName || p.client_name;
            const userName = filterByUser.name || filterByUser.email;
            
            const matches = clientName === userName || 
                           clientName === filterByUser.email || 
                           clientName === filterByUser.name ||
                           clientName?.toLowerCase() === userName?.toLowerCase() ||
                           clientName?.toLowerCase() === filterByUser.email?.toLowerCase();
            
            console.log('Checking program for client:', {
              programName: programData.name,
              clientName: clientName,
              userName: userName,
              userEmail: filterByUser.email,
              userRole: filterByUser.role,
              matches: matches
            });
            
            return matches;
          });
          
          console.log('User programs found:', userPrograms.length);
          
          // Добавляем шаблонные программы
          const templatePrograms = StorageManager.getTemplateProgramsForClient();
          console.log('Template programs found:', templatePrograms.length);
          console.log('Template programs:', templatePrograms);
          
          // Показываем каждую шаблонную программу
          templatePrograms.forEach((template, index) => {
            console.log(`Шаблонная программа ${index + 1}:`, {
              name: template.name,
              isTemplate: template.isTemplate,
              days: template.days?.length || 0
            });
          });
          
          const allPrograms = [...userPrograms, ...templatePrograms];
          console.log('DEBUG: Всего программ для клиента:', allPrograms.length);
          console.log('DEBUG: Пользовательских программ:', userPrograms.length);
          console.log('DEBUG: Шаблонных программ:', templatePrograms.length);
          
          return allPrograms;
        } else if (filterByUser.role === 'trainer') {
          // Для тренера показываем его программы + шаблонные программы
          const trainerPrograms = localPrograms.filter(p => {
            const programData = p.objectData || p;
            return programData.trainerId === filterByUser.id || 
                   programData.trainer_id === filterByUser.id ||
                   p.trainerId === filterByUser.id ||
                   p.trainer_id === filterByUser.id;
          });
          
          console.log('Trainer programs found:', trainerPrograms.length);
          
          // Добавляем шаблонные программы для тренера
          const templatePrograms = StorageManager.getTemplatePrograms();
          console.log('Template programs for trainer:', templatePrograms.length);
          
          const allPrograms = [...trainerPrograms, ...templatePrograms];
          console.log('DEBUG: Всего программ для тренера:', allPrograms.length);
          console.log('DEBUG: Программ тренера:', trainerPrograms.length);
          console.log('DEBUG: Шаблонных программ:', templatePrograms.length);
          
          return allPrograms;
        }
      }
      return localPrograms;
    }

    // Инициализируем демо-программы
    console.log('Инициализация демо-программ');
    const demoPrograms = StorageManager.getDemoPrograms();
    localStorage.setItem('fitpro_programs', JSON.stringify(demoPrograms));
    return demoPrograms;
  },

  // Получение шаблонных программ для клиентов
  getTemplateProgramsForClient: () => {
    try {
      let templates = JSON.parse(localStorage.getItem('fitpro_template_programs') || '[]');
      
      // Если шаблонов нет, создаем их
      if (templates.length === 0) {
        console.log('Шаблонные программы не найдены, создаем их');
        templates = StorageManager.getTemplatePrograms();
        localStorage.setItem('fitpro_template_programs', JSON.stringify(templates));
      }
      
      console.log('Загружено шаблонных программ:', templates.length);
      return templates;
    } catch (error) {
      console.error('Ошибка получения шаблонных программ:', error);
      // В случае ошибки возвращаем шаблоны напрямую
      return StorageManager.getTemplatePrograms();
    }
  },

  // Сохранение упражнения - только локально
  saveExercise: async (exercise) => {
    console.log('StorageManager.saveExercise - сохранение упражнения (автономный режим)');
    
    try {
      const newExercise = {
        ...exercise,
        id: 'local_' + Date.now().toString(),
        createdAt: new Date().toISOString(),
        source: 'local'
      };
      
      const exercises = await StorageManager.getExercises();
      const updatedExercises = [...exercises, newExercise];
      
      localStorage.setItem('fitpro_exercises', JSON.stringify(updatedExercises));
      console.log('Упражнение сохранено локально');
      
      return newExercise;
    } catch (error) {
      console.error('Ошибка сохранения упражнения:', error);
      throw new Error('Не удалось сохранить упражнение');
    }
  },

  // Сохранение списка упражнений
  saveExercises: async (exercises) => {
    console.log('StorageManager.saveExercises - сохранение списка упражнений');
    
    try {
      localStorage.setItem('fitpro_exercises', JSON.stringify(exercises));
      console.log('Список упражнений сохранен, количество:', exercises.length);
      return true;
    } catch (error) {
      console.error('Ошибка сохранения списка упражнений:', error);
      throw new Error('Не удалось сохранить упражнения');
    }
  },

  // Сохранение программы - только локально
  saveProgram: async (program) => {
    console.log('StorageManager.saveProgram - сохранение программы (автономный режим)');
    
    try {
      const newProgram = {
        ...program,
        id: 'local_' + Date.now().toString(),
        objectId: 'local_' + Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: 'local'
      };
      
      const programs = await StorageManager.getPrograms();
      const updatedPrograms = [...programs, newProgram];
      
      localStorage.setItem('fitpro_programs', JSON.stringify(updatedPrograms));
      console.log('Программа сохранена локально');
      
      return newProgram;
    } catch (error) {
      console.error('Ошибка сохранения программы:', error);
      throw new Error('Не удалось сохранить программу');
    }
  },

  // Обновление программы
  updateProgram: async (programId, updatedData) => {
    console.log('StorageManager.updateProgram - обновление программы');
    
    try {
      const programs = await StorageManager.getPrograms();
      const programIndex = programs.findIndex(p => p.id === programId || p.objectId === programId);
      
      if (programIndex === -1) {
        throw new Error('Программа не найдена');
      }
      
      programs[programIndex] = {
        ...programs[programIndex],
        ...updatedData,
        updatedAt: new Date().toISOString()
      };
      
      localStorage.setItem('fitpro_programs', JSON.stringify(programs));
      console.log('Программа обновлена');
      
      return programs[programIndex];
    } catch (error) {
      console.error('Ошибка обновления программы:', error);
      throw new Error('Не удалось обновить программу');
    }
  },

  // Удаление программы
  deleteProgram: async (programId) => {
    console.log('=== StorageManager.deleteProgram НАЧАЛО ===');
    console.log('ID для удаления:', programId);
    console.log('Тип ID:', typeof programId);
    
    try {
      const programs = await StorageManager.getPrograms();
      console.log('Всего программ до удаления:', programs.length);
      
      // Показываем все программы для отладки
      programs.forEach((p, index) => {
        console.log(`Программа ${index}:`, {
          name: p.name,
          id: p.id,
          objectId: p.objectId,
          idType: typeof p.id,
          objectIdType: typeof p.objectId
        });
      });
      
      // Фильтруем программы
      const filteredPrograms = programs.filter(p => {
        const pId = p.objectId || p.id;
        const shouldKeep = pId !== programId;
        
        if (!shouldKeep) {
          console.log('*** НАЙДЕНА ПРОГРАММА ДЛЯ УДАЛЕНИЯ ***');
          console.log('Название:', p.name);
          console.log('ID программы:', pId);
          console.log('ID для удаления:', programId);
          console.log('Совпадение:', pId === programId);
        }
        
        return shouldKeep;
      });
      
      console.log('Программ после фильтрации:', filteredPrograms.length);
      
      if (programs.length === filteredPrograms.length) {
        console.error('*** ПРОГРАММА НЕ НАЙДЕНА ДЛЯ УДАЛЕНИЯ ***');
        console.error('ID для поиска:', programId);
        console.error('Доступные программы:');
        programs.forEach(p => {
          console.error(`- ${p.name} (id: ${p.id}, objectId: ${p.objectId})`);
        });
        throw new Error('Программа не найдена');
      }
      
      // Сохраняем обновленный список
      localStorage.setItem('fitpro_programs', JSON.stringify(filteredPrograms));
      console.log('*** ПРОГРАММА УСПЕШНО УДАЛЕНА ***');
      console.log('Осталось программ:', filteredPrograms.length);
      console.log('=== StorageManager.deleteProgram КОНЕЦ ===');
      
      return true;
    } catch (error) {
      console.error('=== ОШИБКА В StorageManager.deleteProgram ===');
      console.error('Ошибка:', error);
      throw error;
    }
  },

  // Базовые упражнения для инициализации
  getFallbackExercises: () => {
    return [
      {
        id: 'fallback_1',
        name: 'Приседания',
        type: 'strength',
        description: 'Базовое упражнение для развития мышц ног и ягодиц',
        muscleGroups: ['quadriceps', 'glutes'],
        equipment: 'Собственный вес',
        difficulty: 'beginner',
        instructions: 'Встаньте прямо, ноги на ширине плеч. Медленно приседайте, отводя таз назад.',
        videoUrl: 'https://www.youtube.com/watch?v=aclHkVaku9U',
        source: 'fallback'
      },
      {
        id: 'fallback_2', 
        name: 'Отжимания',
        type: 'strength',
        description: 'Упражнение для развития грудных мышц, трицепса и плеч',
        muscleGroups: ['chest', 'triceps', 'shoulders'],
        equipment: 'Собственный вес',
        difficulty: 'beginner',
        instructions: 'Примите упор лежа, медленно опускайтесь и поднимайтесь.',
        videoUrl: 'https://www.youtube.com/watch?v=IODxDxX7oi4',
        source: 'fallback'
      },
      {
        id: 'fallback_3',
        name: 'Планка',
        type: 'strength', 
        description: 'Статическое упражнение для укрепления мышц кора',
        muscleGroups: ['core', 'abs'],
        equipment: 'Собственный вес',
        difficulty: 'beginner',
        instructions: 'Примите упор лежа на предплечьях, держите тело прямо.',
        videoUrl: 'https://www.youtube.com/watch?v=pSHjTRCQxIw',
        source: 'fallback'
      },
      {
        id: 'fallback_4',
        name: 'Бег на месте',
        type: 'cardio',
        description: 'Кардио упражнение для разминки и развития выносливости',
        muscleGroups: ['legs', 'cardiovascular'],
        equipment: 'Собственный вес',
        difficulty: 'beginner',
        instructions: 'Бегите на месте, высоко поднимая колени.',
        videoUrl: 'https://www.youtube.com/watch?v=hxjOBdCoexs',
        source: 'fallback'
      }
    ];
  },

  // Проверка и создание демо-данных при первом запуске
  ensureInitialData: () => {
    try {
      // Проверяем наличие пользователей
      const users = localStorage.getItem('fitpro_users');
      if (!users) {
        console.log('Создание демо-пользователей');
        const demoUsers = [
          {
            id: 'demo-trainer-1',
            email: 'trainer@fitpro.ru',
            password_hash: AuthManager.hashPassword('123456'),
            role: 'trainer',
            name: 'Главный тренер',
            created_at: new Date().toISOString()
          },
          {
            id: 'demo-client-1',
            email: 'pavel@mail.ru',
            password_hash: AuthManager.hashPassword('123456'),
            role: 'client', 
            name: 'pavel@mail.ru',
            created_at: new Date().toISOString()
          }
        ];
        localStorage.setItem('fitpro_users', JSON.stringify(demoUsers));
      }

      // Создаем шаблонные программы если их нет
      const templatePrograms = localStorage.getItem('fitpro_template_programs');
      if (!templatePrograms) {
        console.log('Создание шаблонных программ');
        const templates = StorageManager.getTemplatePrograms();
        localStorage.setItem('fitpro_template_programs', JSON.stringify(templates));
        console.log('Шаблонные программы созданы:', templates.length);
      } else {
        console.log('Шаблонные программы уже существуют');
      }
    } catch (error) {
      console.log('Ошибка создания демо-данных:', error);
    }
  },

  // Шаблонные программы для всех клиентов
  getTemplatePrograms: () => {
    return [
      {
        id: 'template-basic',
        objectId: 'template-basic',
        name: 'Базовая программа (1 неделя)',
        clientName: null, // Доступна всем клиентам
        client_name: null,
        trainerId: 'system',
        trainerName: 'Системные программы',
        trainer_name: 'Системные программы',
        status: 'active',
        description: 'Базовая программа тренировок на 7 дней с 6 упражнениями в день',
        totalDays: 7,
        exerciseCount: 42,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: 'template',
        isTemplate: true,
        days: [
          {
            id: 'day-1',
            name: 'День 1 - Грудь и трицепс',
            exercises: [
              {
                id: 'ex-1',
                name: 'Отжимания',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '10-15',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Медленно опускайтесь до касания груди, мощно выжимайтесь вверх',
                muscleGroups: ['chest', 'triceps'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=IODxDxX7oi4'
              },
              {
                id: 'ex-2',
                name: 'Отжимания на брусьях',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '8-12',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Опускайтесь до растяжения в груди, поднимайтесь мощно',
                muscleGroups: ['chest', 'triceps'],
                equipment: 'Брусья',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=2z8JmcrW-As'
              },
              {
                id: 'ex-3',
                name: 'Планка',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '30-60 сек',
                weight: 'Собственный вес',
                rest: 45,
                instructions: 'Держите тело прямо, напрягите пресс',
                muscleGroups: ['core', 'abs'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=pSHjTRCQxIw'
              },
              {
                id: 'ex-4',
                name: 'Отжимания узким хватом',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '8-12',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Руки на ширине плеч, локти прижаты к телу',
                muscleGroups: ['triceps', 'chest'],
                equipment: 'Собственный вес',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=J0DnG1_S92I'
              },
              {
                id: 'ex-5',
                name: 'Разведение рук лежа',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '12-15',
                weight: 'Гантели 2-5 кг',
                rest: 45,
                instructions: 'Лежа на спине, разводите руки в стороны до растяжения',
                muscleGroups: ['chest'],
                equipment: 'Гантели',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=Z57CtFmRMxA'
              },
              {
                id: 'ex-6',
                name: 'Бег на месте',
                type: 'cardio',
                section: 'cooldown',
                sets: 1,
                reps: '3 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Высоко поднимайте колени, держите темп',
                muscleGroups: ['legs', 'cardiovascular'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=hxjOBdCoexs'
              }
            ]
          },
          {
            id: 'day-2',
            name: 'День 2 - Спина и бицепс',
            exercises: [
              {
                id: 'ex-7',
                name: 'Подтягивания',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '5-10',
                weight: 'Собственный вес',
                rest: 90,
                instructions: 'Подтягивайтесь до касания перекладины грудью',
                muscleGroups: ['back', 'biceps'],
                equipment: 'Перекладина',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=eGo4IYlbE5g'
              },
              {
                id: 'ex-8',
                name: 'Обратные отжимания',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '8-12',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Сидя на краю стула, опускайтесь и поднимайтесь',
                muscleGroups: ['triceps', 'back'],
                equipment: 'Стул',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=tKjcgfu44sI'
              },
              {
                id: 'ex-9',
                name: 'Супермен',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '10-15',
                weight: 'Собственный вес',
                rest: 45,
                instructions: 'Лежа на животе, поднимайте грудь и ноги одновременно',
                muscleGroups: ['back', 'glutes'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=ccNTTEWcX9Q'
              },
              {
                id: 'ex-10',
                name: 'Сгибания рук с гантелями',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '12-15',
                weight: 'Гантели 2-5 кг',
                rest: 60,
                instructions: 'Стоя, сгибайте руки в локтях, поднимая гантели',
                muscleGroups: ['biceps'],
                equipment: 'Гантели',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=ykJmrZ5v0Oo'
              },
              {
                id: 'ex-11',
                name: 'Тяга в наклоне',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '10-12',
                weight: 'Гантели 2-5 кг',
                rest: 60,
                instructions: 'В наклоне тяните гантели к поясу, сводя лопатки',
                muscleGroups: ['back', 'rhomboids'],
                equipment: 'Гантели',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=roCP6wCXPqo'
              },
              {
                id: 'ex-12',
                name: 'Велосипед',
                type: 'cardio',
                section: 'cooldown',
                sets: 1,
                reps: '3 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Лежа на спине, имитируйте езду на велосипеде',
                muscleGroups: ['abs', 'legs'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=9FGilxCbdz8'
              }
            ]
          },
          {
            id: 'day-3',
            name: 'День 3 - Ноги и ягодицы',
            exercises: [
              {
                id: 'ex-13',
                name: 'Приседания',
                type: 'strength',
                section: 'main',
                sets: 4,
                reps: '15-20',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Отводите таз назад, приседайте до параллели',
                muscleGroups: ['quadriceps', 'glutes'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=aclHkVaku9U'
              },
              {
                id: 'ex-14',
                name: 'Выпады',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '12-15 на ногу',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Шагните вперед, опуститесь до касания коленом пола',
                muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=QOVaHwm-Q6U'
              },
              {
                id: 'ex-15',
                name: 'Ягодичный мостик',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '15-20',
                weight: 'Собственный вес',
                rest: 45,
                instructions: 'Лежа на спине, поднимайте таз, сжимая ягодицы',
                muscleGroups: ['glutes', 'hamstrings'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=7zdJ1VtX1dI'
              },
              {
                id: 'ex-16',
                name: 'Болгарские приседания',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '10-12 на ногу',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Задняя нога на возвышении, приседайте на передней',
                muscleGroups: ['quadriceps', 'glutes'],
                equipment: 'Стул или скамья',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=2GvHjU8j5bI'
              },
              {
                id: 'ex-17',
                name: 'Подъемы на носки',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '20-25',
                weight: 'Собственный вес',
                rest: 30,
                instructions: 'Поднимайтесь на носки, максимально растягивая икры',
                muscleGroups: ['calves'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=9hV_4r7ou9g'
              },
              {
                id: 'ex-18',
                name: 'Прыжки на месте',
                type: 'cardio',
                section: 'cooldown',
                sets: 1,
                reps: '3 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Прыгайте на месте, мягко приземляясь на носки',
                muscleGroups: ['legs', 'cardiovascular'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=U4QcyW-q1Gc'
              }
            ]
          },
          {
            id: 'day-4',
            name: 'День 4 - Плечи и пресс',
            exercises: [
              {
                id: 'ex-19',
                name: 'Отжимания в стойке на руках',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '5-10',
                weight: 'Собственный вес',
                rest: 90,
                instructions: 'У стены, отжимайтесь в перевернутом положении',
                muscleGroups: ['shoulders', 'triceps'],
                equipment: 'Стена',
                difficulty: 'advanced',
                videoUrl: 'https://www.youtube.com/watch?v=8V4d6yqy2o0'
              },
              {
                id: 'ex-20',
                name: 'Планка на предплечьях',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '45-60 сек',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'На предплечьях, держите тело прямо',
                muscleGroups: ['core', 'shoulders'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=pSHjTRCQxIw'
              },
              {
                id: 'ex-21',
                name: 'Скручивания',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '20-25',
                weight: 'Собственный вес',
                rest: 45,
                instructions: 'Лежа на спине, поднимайте плечи к коленям',
                muscleGroups: ['abs'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=Xyd_fa5zoEU'
              },
              {
                id: 'ex-22',
                name: 'Боковая планка',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '30-45 сек на сторону',
                weight: 'Собственный вес',
                rest: 30,
                instructions: 'На боку, держите тело прямо',
                muscleGroups: ['obliques', 'core'],
                equipment: 'Собственный вес',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=_R4Dxkj8xgs'
              },
              {
                id: 'ex-23',
                name: 'Подъемы ног',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '15-20',
                weight: 'Собственный вес',
                rest: 45,
                instructions: 'Лежа, поднимайте прямые ноги до 90 градусов',
                muscleGroups: ['abs', 'hip flexors'],
                equipment: 'Собственный вес',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=JB2oyawG9KI'
              },
              {
                id: 'ex-24',
                name: 'Горный альпинист',
                type: 'cardio',
                section: 'cooldown',
                sets: 1,
                reps: '3 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'В планке, поочередно подтягивайте колени к груди',
                muscleGroups: ['core', 'legs', 'cardiovascular'],
                equipment: 'Собственный вес',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=nmwgirgXLYM'
              }
            ]
          },
          {
            id: 'day-5',
            name: 'День 5 - Верх тела (комплекс)',
            exercises: [
              {
                id: 'ex-25',
                name: 'Берпи',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '8-12',
                weight: 'Собственный вес',
                rest: 90,
                instructions: 'Присед → планка → отжимание → прыжок',
                muscleGroups: ['full body'],
                equipment: 'Собственный вес',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=TU8QYVW0gDU'
              },
              {
                id: 'ex-26',
                name: 'Отжимания с хлопком',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '5-8',
                weight: 'Собственный вес',
                rest: 90,
                instructions: 'Взрывные отжимания с хлопком в ладоши',
                muscleGroups: ['chest', 'triceps', 'shoulders'],
                equipment: 'Собственный вес',
                difficulty: 'advanced',
                videoUrl: 'https://www.youtube.com/watch?v=1Bjd5n0gq1Y'
              },
              {
                id: 'ex-27',
                name: 'Подтягивания широким хватом',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '5-10',
                weight: 'Собственный вес',
                rest: 90,
                instructions: 'Широкий хват, подтягивайтесь до касания перекладины',
                muscleGroups: ['back', 'biceps'],
                equipment: 'Перекладина',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=eGo4IYlbE5g'
              },
              {
                id: 'ex-28',
                name: 'Отжимания на одной руке',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '3-8 на руку',
                weight: 'Собственный вес',
                rest: 120,
                instructions: 'Одна рука за спиной, отжимайтесь на другой',
                muscleGroups: ['chest', 'triceps', 'core'],
                equipment: 'Собственный вес',
                difficulty: 'advanced',
                videoUrl: 'https://www.youtube.com/watch?v=8sAXv0B3dQ8'
              },
              {
                id: 'ex-29',
                name: 'L-сидение',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '15-30 сек',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Сидя, поднимите ноги параллельно полу',
                muscleGroups: ['abs', 'hip flexors'],
                equipment: 'Собственный вес',
                difficulty: 'advanced',
                videoUrl: 'https://www.youtube.com/watch?v=Wp4BlxcFTkE'
              },
              {
                id: 'ex-30',
                name: 'Бег с высоким подниманием колен',
                type: 'cardio',
                section: 'cooldown',
                sets: 1,
                reps: '3 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Бег на месте с максимально высоким подниманием колен',
                muscleGroups: ['legs', 'cardiovascular'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=hxjOBdCoexs'
              }
            ]
          },
          {
            id: 'day-6',
            name: 'День 6 - Ноги (интенсив)',
            exercises: [
              {
                id: 'ex-31',
                name: 'Приседания с прыжком',
                type: 'strength',
                section: 'main',
                sets: 4,
                reps: '12-15',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Приседайте и выпрыгивайте вверх максимально высоко',
                muscleGroups: ['quadriceps', 'glutes'],
                equipment: 'Собственный вес',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=U4QcyW-q1Gc'
              },
              {
                id: 'ex-32',
                name: 'Пистолетик',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '5-8 на ногу',
                weight: 'Собственный вес',
                rest: 90,
                instructions: 'Приседания на одной ноге, вторая вытянута вперед',
                muscleGroups: ['quadriceps', 'glutes', 'core'],
                equipment: 'Собственный вес',
                difficulty: 'advanced',
                videoUrl: 'https://www.youtube.com/watch?v=1ED09ZV5qjI'
              },
              {
                id: 'ex-33',
                name: 'Болгарские приседания с прыжком',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '10-12 на ногу',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Болгарские приседания с выпрыгиванием',
                muscleGroups: ['quadriceps', 'glutes'],
                equipment: 'Стул или скамья',
                difficulty: 'advanced',
                videoUrl: 'https://www.youtube.com/watch?v=2GvHjU8j5bI'
              },
              {
                id: 'ex-34',
                name: 'Прыжки в планке',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '15-20',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'В планке, подпрыгивайте ногами к рукам и обратно',
                muscleGroups: ['legs', 'core', 'shoulders'],
                equipment: 'Собственный вес',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=U4QcyW-q1Gc'
              },
              {
                id: 'ex-35',
                name: 'Приседания сумо',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '15-20',
                weight: 'Собственный вес',
                rest: 45,
                instructions: 'Широкие приседания с разведенными носками',
                muscleGroups: ['glutes', 'inner thighs'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=aclHkVaku9U'
              },
              {
                id: 'ex-36',
                name: 'Скалолаз',
                type: 'cardio',
                section: 'cooldown',
                sets: 1,
                reps: '3 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'В планке, быстро подтягивайте колени к груди',
                muscleGroups: ['core', 'legs', 'cardiovascular'],
                equipment: 'Собственный вес',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=nmwgirgXLYM'
              }
            ]
          },
          {
            id: 'day-7',
            name: 'День 7 - Кардио и растяжка',
            exercises: [
              {
                id: 'ex-37',
                name: 'Бег на месте',
                type: 'cardio',
                section: 'main',
                sets: 1,
                reps: '5 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Бег на месте в умеренном темпе',
                muscleGroups: ['legs', 'cardiovascular'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=hxjOBdCoexs'
              },
              {
                id: 'ex-38',
                name: 'Прыжки Джека',
                type: 'cardio',
                section: 'main',
                sets: 1,
                reps: '3 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Прыжки с разведением рук и ног',
                muscleGroups: ['full body', 'cardiovascular'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=1TYy_6yq-u8'
              },
              {
                id: 'ex-39',
                name: 'Берпи',
                type: 'cardio',
                section: 'main',
                sets: 1,
                reps: '3 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Присед → планка → отжимание → прыжок',
                muscleGroups: ['full body', 'cardiovascular'],
                equipment: 'Собственный вес',
                difficulty: 'intermediate',
                videoUrl: 'https://www.youtube.com/watch?v=TU8QYVW0gDU'
              },
              {
                id: 'ex-40',
                name: 'Планка',
                type: 'strength',
                section: 'main',
                sets: 1,
                reps: '2 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Держите тело прямо, напрягите пресс',
                muscleGroups: ['core', 'shoulders'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=pSHjTRCQxIw'
              },
              {
                id: 'ex-41',
                name: 'Растяжка ног',
                type: 'flexibility',
                section: 'cooldown',
                sets: 1,
                reps: '5 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Растягивайте мышцы ног, удерживая каждое положение 30 сек',
                muscleGroups: ['legs', 'flexibility'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=4Y2DnKzr4V8'
              },
              {
                id: 'ex-42',
                name: 'Медитация',
                type: 'recovery',
                section: 'cooldown',
                sets: 1,
                reps: '5 мин',
                weight: 'Собственный вес',
                rest: 0,
                instructions: 'Сидя или лежа, дышите глубоко, расслабьтесь',
                muscleGroups: ['mind', 'recovery'],
                equipment: 'Собственный вес',
                difficulty: 'beginner',
                videoUrl: 'https://www.youtube.com/watch?v=ZToicYcHIOU'
              }
            ]
          }
        ]
      }
    ];
  },

  // Демо программы для инициализации
  getDemoPrograms: () => {
    return [
      {
        id: 'demo-1',
        objectId: 'demo-1',
        name: 'Программа для начинающих',
        clientName: 'Демо клиент',
        client_name: 'Демо клиент',
        trainerId: 'demo-trainer',
        trainerName: 'Демо тренер',
        trainer_name: 'Демо тренер',
        status: 'active',
        description: 'Базовая программа тренировок для новичков',
        totalDays: 2,
        exerciseCount: 4,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: 'demo',
        days: [
          {
            id: 'day-1',
            name: 'День 1 - Верх тела',
            exercises: [
              {
                id: 'ex-1',
                name: 'Отжимания',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '8-12',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Медленно опускайтесь и поднимайтесь'
              },
              {
                id: 'ex-2', 
                name: 'Планка',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '30 сек',
                weight: 'Собственный вес',
                rest: 45,
                instructions: 'Держите тело прямо'
              }
            ]
          },
          {
            id: 'day-2',
            name: 'День 2 - Ноги и ягодицы',
            exercises: [
              {
                id: 'ex-3',
                name: 'Приседания',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '12-15',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Отводите таз назад при приседании'
              },
              {
                id: 'ex-4', 
                name: 'Бег на месте',
                type: 'cardio',
                section: 'warmup',
                sets: 1,
                reps: '2 мин',
                weight: 'Собственный вес',
                rest: 30,
                instructions: 'Высоко поднимайте колени'
              }
            ]
          }
        ]
      },
      {
        id: 'pavel-power-program',
        objectId: 'pavel-power-program',
        name: 'Программа тренировок Павел Мощь',
        clientName: 'pavel@mail.ru',
        client_name: 'pavel@mail.ru',
        trainerId: 'demo-trainer-1',
        trainerName: 'Главный тренер',
        trainer_name: 'Главный тренер',
        status: 'active',
        description: 'Силовая программа для набора массы',
        totalDays: 3,
        exerciseCount: 6,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: 'demo',
        days: [
          {
            id: 'pavel-day-1',
            name: 'День 1 - Грудь и трицепс',
            exercises: [
              {
                id: 'pavel-ex-1',
                name: 'Жим штанги лежа',
                type: 'strength',
                section: 'main',
                sets: 4,
                reps: '8-10',
                weight: '80 кг',
                rest: 90,
                instructions: 'Медленно опускайте штангу до груди, мощно выжимайте вверх'
              },
              {
                id: 'pavel-ex-2',
                name: 'Отжимания на брусьях',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '10-12',
                weight: 'Собственный вес',
                rest: 60,
                instructions: 'Опускайтесь до растяжения в груди, поднимайтесь мощно'
              }
            ]
          },
          {
            id: 'pavel-day-2', 
            name: 'День 2 - Спина и бицепс',
            exercises: [
              {
                id: 'pavel-ex-3',
                name: 'Подтягивания',
                type: 'strength',
                section: 'main',
                sets: 4,
                reps: '6-8',
                weight: 'Собственный вес',
                rest: 90,
                instructions: 'Подтягивайтесь до касания перекладины грудью'
              },
              {
                id: 'pavel-ex-4',
                name: 'Тяга штанги в наклоне',
                type: 'strength',
                section: 'main',
                sets: 4,
                reps: '8-10',
                weight: '70 кг',
                rest: 90,
                instructions: 'Тяните штангу к нижней части живота'
              }
            ]
          },
          {
            id: 'pavel-day-3',
            name: 'День 3 - Ноги и плечи',
            exercises: [
              {
                id: 'pavel-ex-5',
                name: 'Приседания со штангой',
                type: 'strength',
                section: 'main',
                sets: 4,
                reps: '10-12',
                weight: '100 кг',
                rest: 120,
                instructions: 'Приседайте до параллели, мощно поднимайтесь'
              },
              {
                id: 'pavel-ex-6',
                name: 'Жим штанги стоя',
                type: 'strength',
                section: 'main',
                sets: 3,
                reps: '8-10',
                weight: '50 кг',
                rest: 90,
                instructions: 'Жмите штангу строго вверх над головой'
              }
            ]
          }
        ]
      }
    ];
  },

  // Инициализация StorageManager
  initialize: async () => {
    console.log('StorageManager.initialize - инициализация системы хранения');
    
    try {
      // Создаем демо-данные
      StorageManager.ensureInitialData();
      
      // Инициализируем упражнения если их нет
      const exercises = await StorageManager.getExercises();
      console.log('Упражнения инициализированы:', exercises.length);
      
      // Инициализируем программы если их нет  
      const programs = await StorageManager.getPrograms();
      console.log('Программы инициализированы:', programs.length);
      
      // Принудительно создаем шаблонные программы
      const templates = StorageManager.getTemplatePrograms();
      localStorage.setItem('fitpro_template_programs', JSON.stringify(templates));
      console.log('Шаблонные программы обновлены:', templates.length);
      
      console.log('StorageManager успешно инициализирован');
      return { success: true, offline: true };
    } catch (error) {
      console.error('Ошибка инициализации StorageManager:', error);
      // Даже при ошибке возвращаем успех, так как работаем в автономном режиме
      return { success: true, offline: true };
    }
  },

  // Получение шаблонов программ
  getTemplates: async () => {
    console.log('StorageManager.getTemplates - загрузка шаблонов (локальный режим)');
    
    try {
      const localTemplates = localStorage.getItem('fitpro_templates');
      if (localTemplates) {
        const templates = JSON.parse(localTemplates);
        console.log('Шаблоны загружены из localStorage:', templates.length);
        return templates;
      }

      // Если нет локальных шаблонов, создаем базовые
      console.log('Инициализация базовых шаблонов');
      const fallbackTemplates = [
        {
          id: 'template-1',
          name: 'Базовая силовая тренировка',
          description: 'Простая программа для начинающих с основными упражнениями',
          trainerId: 'system',
          trainerName: 'Системный тренер',
          days: [
            {
              id: 'day-1',
              name: 'День 1 - Верх тела',
              exercises: [
                {
                  id: 'ex1',
                  name: 'Отжимания',
                  type: 'strength',
                  sets: 3,
                  reps: '10-15',
                  weight: '',
                  rest: 60
                },
                {
                  id: 'ex2', 
                  name: 'Планка',
                  type: 'strength',
                  sets: 3,
                  reps: '30-60 сек',
                  weight: '',
                  rest: 60
                }
              ]
            }
          ],
          createdAt: new Date().toISOString()
        },
        {
          id: 'template-2',
          name: 'Кардио тренировка',
          description: 'Программа для развития выносливости',
          trainerId: 'system',
          trainerName: 'Системный тренер',
          days: [
            {
              id: 'day-1',
              name: 'День 1 - Кардио',
              exercises: [
                {
                  id: 'ex1',
                  name: 'Бег на месте',
                  type: 'cardio',
                  sets: 3,
                  reps: '2 мин',
                  weight: '',
                  rest: 30
                }
              ]
            }
          ],
          createdAt: new Date().toISOString()
        }
      ];

      localStorage.setItem('fitpro_templates', JSON.stringify(fallbackTemplates));
      console.log('Базовые шаблоны созданы:', fallbackTemplates.length);
      return fallbackTemplates;
      
    } catch (error) {
      console.error('Ошибка загрузки шаблонов:', error);
      return [];
    }
  },

  // Сохранение шаблона
  saveTemplate: async (template) => {
    console.log('StorageManager.saveTemplate - сохранение шаблона');
    
    try {
      const templates = await StorageManager.getTemplates();
      const newTemplate = {
        ...template,
        id: 'template_' + Date.now().toString(),
        createdAt: new Date().toISOString(),
        source: 'local'
      };
      
      const updatedTemplates = [...templates, newTemplate];
      localStorage.setItem('fitpro_templates', JSON.stringify(updatedTemplates));
      
      return newTemplate;
    } catch (error) {
      console.error('Ошибка сохранения шаблона:', error);
      throw new Error('Не удалось сохранить шаблон');
    }
  },

  // Получение текущего пользователя
  getUser: () => {
    console.log('StorageManager.getUser - получение данных пользователя');
    
    try {
      const user = localStorage.getItem('fitpro_user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.log('Ошибка загрузки пользователя:', error);
      return null;
    }
  },

  // Сохранение пользователя
  saveUser: (user) => {
    console.log('StorageManager.saveUser - сохранение данных пользователя');
    
    try {
      localStorage.setItem('fitpro_user', JSON.stringify(user));
      return true;
    } catch (error) {
      console.error('Ошибка сохранения пользователя:', error);
      return false;
    }
  },

  // Удаление пользователя (выход из системы)
  removeUser: () => {
    console.log('StorageManager.removeUser - выход из системы');
    
    try {
      localStorage.removeItem('fitpro_user');
      localStorage.removeItem('fitpro_current_user');
      return true;
    } catch (error) {
      console.error('Ошибка выхода из системы:', error);
      return false;
    }
  },

  // Альтернативное имя для совместимости
  clearUser: () => {
    console.log('StorageManager.clearUser - выход из системы');
    return StorageManager.removeUser();
  },

  // Получение клиентов
  getClients: async () => {
    console.log('StorageManager.getClients - загрузка клиентов');
    
    try {
      const clients = localStorage.getItem('fitpro_clients');
      return clients ? JSON.parse(clients) : [];
    } catch (error) {
      console.log('Ошибка загрузки клиентов:', error);
      return [];
    }
  },

  // Сохранение клиента
  saveClient: async (client) => {
    console.log('StorageManager.saveClient - сохранение клиента');
    
    try {
      const clients = await StorageManager.getClients();
      const newClient = {
        ...client,
        id: 'client_' + Date.now().toString(),
        createdAt: new Date().toISOString()
      };
      
      const updatedClients = [...clients, newClient];
      localStorage.setItem('fitpro_clients', JSON.stringify(updatedClients));
      
      return newClient;
    } catch (error) {
      console.error('Ошибка сохранения клиента:', error);
      throw new Error('Не удалось сохранить клиента');
    }
  },

  // Получение тренировок (журнал выполненных тренировок)
  getWorkouts: async () => {
    console.log('StorageManager.getWorkouts - загрузка журнала тренировок');
    
    try {
      const workouts = localStorage.getItem('fitpro_workouts');
      return workouts ? JSON.parse(workouts) : [];
    } catch (error) {
      console.log('Ошибка загрузки тренировок:', error);
      return [];
    }
  },

  // Сохранение записи о тренировке
  saveWorkout: async (workout) => {
    console.log('StorageManager.saveWorkout - сохранение записи о тренировке');
    
    try {
      const workouts = await StorageManager.getWorkouts();
      const newWorkout = {
        ...workout,
        id: 'workout_' + Date.now().toString(),
        createdAt: new Date().toISOString()
      };
      
      const updatedWorkouts = [...workouts, newWorkout];
      localStorage.setItem('fitpro_workouts', JSON.stringify(updatedWorkouts));
      
      return newWorkout;
    } catch (error) {
      console.error('Ошибка сохранения тренировки:', error);
      throw new Error('Не удалось сохранить тренировку');
    }
  },

  // Получение статистики тренировок для пользователя
  getWorkoutStats: async (userId) => {
    console.log('StorageManager.getWorkoutStats - получение статистики тренировок');
    
    try {
      const workouts = await StorageManager.getWorkouts();
      const userWorkouts = workouts.filter(w => w.userId === userId);
      
      return {
        totalWorkouts: userWorkouts.length,
        completedWorkouts: userWorkouts.filter(w => w.status === 'completed').length,
        totalExercises: userWorkouts.reduce((total, w) => total + (w.exercises?.length || 0), 0),
        lastWorkout: userWorkouts.length > 0 ? userWorkouts[userWorkouts.length - 1] : null,
        workoutHistory: userWorkouts.slice(-10) // Последние 10 тренировок
      };
    } catch (error) {
      console.error('Ошибка получения статистики:', error);
      return {
        totalWorkouts: 0,
        completedWorkouts: 0,
        totalExercises: 0,
        lastWorkout: null,
        workoutHistory: []
      };
    }
  },

  // Удаление шаблона
  deleteTemplate: async (templateId) => {
    console.log('StorageManager.deleteTemplate - удаление шаблона');
    
    try {
      const templates = await StorageManager.getTemplates();
      const updatedTemplates = templates.filter(t => t.id !== templateId);
      localStorage.setItem('fitpro_templates', JSON.stringify(updatedTemplates));
      return true;
    } catch (error) {
      console.error('Ошибка удаления шаблона:', error);
      return false;
    }
  },

  // Создание шаблона из программы
  createTemplateFromProgram: async (program) => {
    console.log('StorageManager.createTemplateFromProgram - создание шаблона');
    
    try {
      const template = {
        id: 'template_' + Date.now().toString(),
        name: program.name + ' (Шаблон)',
        description: program.description || 'Шаблон создан из программы',
        trainerId: program.trainerId || program.trainer_id,
        trainerName: program.trainerName || program.trainer_name,
        days: program.days || [],
        createdAt: new Date().toISOString(),
        source: 'local'
      };
      
      const templates = await StorageManager.getTemplates();
      const updatedTemplates = [...templates, template];
      localStorage.setItem('fitpro_templates', JSON.stringify(updatedTemplates));
      
      return template;
    } catch (error) {
      console.error('Ошибка создания шаблона:', error);
      throw new Error('Не удалось создать шаблон');
    }
  },

  // Создание уведомления для тренера
  createTrainerNotification: async (notification) => {
    console.log('StorageManager.createTrainerNotification - создание уведомления');
    
    try {
      const notifications = localStorage.getItem('fitpro_notifications');
      const existingNotifications = notifications ? JSON.parse(notifications) : [];
      
      const newNotification = {
        ...notification,
        id: 'notification_' + Date.now().toString(),
        read: false,
        createdAt: new Date().toISOString()
      };
      
      const updatedNotifications = [...existingNotifications, newNotification];
      localStorage.setItem('fitpro_notifications', JSON.stringify(updatedNotifications));
      
      return newNotification;
    } catch (error) {
      console.error('Ошибка создания уведомления:', error);
      return null; // Не бросаем ошибку, так как это не критично
    }
  },

  // Получение прогресса тренировок для программы
  getWorkoutProgress: (programId) => {
    console.log('StorageManager.getWorkoutProgress - получение прогресса тренировок');
    
    try {
      const progressKey = 'fitpro_workout_progress';
      const savedProgress = localStorage.getItem(progressKey);
      const progress = savedProgress ? JSON.parse(savedProgress) : {};
      return progress[programId] || { currentDay: 0, completedDays: [] };
    } catch (error) {
      console.error('Ошибка получения прогресса:', error);
      return { currentDay: 0, completedDays: [] };
    }
  },

  // Обновление прогресса тренировок
  updateWorkoutProgress: (programId, dayIndex) => {
    console.log('StorageManager.updateWorkoutProgress - обновление прогресса');
    
    try {
      const progressKey = 'fitpro_workout_progress';
      const savedProgress = localStorage.getItem(progressKey);
      const progress = savedProgress ? JSON.parse(savedProgress) : {};
      
      const programProgress = progress[programId] || { currentDay: 0, completedDays: [] };
      const completedDays = [...programProgress.completedDays];
      
      if (!completedDays.includes(dayIndex)) {
        completedDays.push(dayIndex);
      }
      
      progress[programId] = {
        currentDay: dayIndex + 1, // Переходим к следующему дню
        completedDays: completedDays
      };
      
      localStorage.setItem(progressKey, JSON.stringify(progress));
      console.log('Прогресс обновлен для программы:', programId, 'день:', dayIndex);
      
      return progress[programId];
    } catch (error) {
      console.error('Ошибка обновления прогресса:', error);
      return null;
    }
  },

  // Получение уведомлений для тренера
  getTrainerNotifications: async (trainerId) => {
    console.log('StorageManager.getTrainerNotifications - получение уведомлений');
    
    try {
      const notifications = localStorage.getItem('fitpro_notifications');
      if (!notifications) return [];
      
      const allNotifications = JSON.parse(notifications);
      return allNotifications.filter(n => n.trainerId === trainerId);
    } catch (error) {
      console.error('Ошибка получения уведомлений:', error);
      return [];
    }
  },

  // Обновление статуса программы
  updateProgramStatus: async (programId, newStatus) => {
    console.log('StorageManager.updateProgramStatus - обновление статуса программы (только localStorage)');
    
    try {
      // Обновляем только локальный кеш
      const programs = localStorage.getItem('fitpro_programs');
      if (programs) {
        const parsedPrograms = JSON.parse(programs);
        const updatedPrograms = parsedPrograms.map(p => {
          const pId = p.objectId || p.id;
          if (pId === programId) {
            console.log('Обновляем статус программы:', p.name, 'на', newStatus);
            return { ...p, status: newStatus, updatedAt: new Date().toISOString() };
          }
          return p;
        });
        localStorage.setItem('fitpro_programs', JSON.stringify(updatedPrograms));
        console.log('Статус программы обновлен в localStorage');
      }
      
      return true;
    } catch (error) {
      console.error('Ошибка обновления статуса программы:', error);
      return false; // Возвращаем false вместо выбрасывания ошибки
    }
  }
};

// Экспортируем для использования в других файлах
window.StorageManager = StorageManager;