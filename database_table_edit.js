// Создание схемы для хранения упражнений
const createExerciseSchema = async () => {
  try {
    await trickleCreateObject('exercise', {
      name: '',
      description: '',
      technique: '',
      video_url: '',
      type: 'strength', // strength или cardio
      params: '{}' // JSON строка с параметрами упражнения
    });
  } catch (error) {
    console.error('Ошибка создания схемы упражнений:', error);
  }
};

// Инициализация при загрузке страницы
if (typeof window !== 'undefined') {
  window.addEventListener('load', createExerciseSchema);
}