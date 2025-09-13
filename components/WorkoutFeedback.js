function WorkoutFeedback({ onSubmit, onCancel }) {
  try {
    const [selectedMood, setSelectedMood] = React.useState('');
    const [comments, setComments] = React.useState('');
    const [difficulty, setDifficulty] = React.useState(3);
    const [energy, setEnergy] = React.useState(3);

    const moods = [
      { emoji: '😫', value: 'exhausted', label: 'Очень тяжело' },
      { emoji: '😓', value: 'tired', label: 'Устал' },
      { emoji: '😊', value: 'good', label: 'Хорошо' },
      { emoji: '💪', value: 'great', label: 'Отлично' },
      { emoji: '🔥', value: 'amazing', label: 'Супер!' }
    ];

    const handleSubmit = (e) => {
      e.preventDefault();
      
      if (!selectedMood) {
        alert('Пожалуйста, выберите оценку тренировки');
        return;
      }

      const feedbackData = {
        mood: selectedMood,
        comments: comments.trim(),
        difficulty: difficulty,
        energy: energy,
        timestamp: new Date().toISOString()
      };

      onSubmit(feedbackData);
    };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="text-center mb-6">
            <div className="icon-check-circle text-6xl text-green-500 mb-4"></div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Тренировка завершена!</h2>
            <p className="text-gray-600">Поделитесь впечатлениями о тренировке</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-lg font-semibold text-gray-800 mb-3">
                Как прошла тренировка?
              </label>
              <div className="grid grid-cols-5 gap-2">
                {moods.map((mood) => (
                  <button
                    key={mood.value} type="button"
                    onClick={() => setSelectedMood(mood.value)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 text-center hover:scale-105 ${
                      selectedMood === mood.value
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="text-3xl mb-1">{mood.emoji}</div>
                    <div className="text-xs font-medium text-gray-600">{mood.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-lg font-semibold text-gray-800 mb-3">
                Комментарии (необязательно)
              </label>
              <textarea
                value={comments} onChange={(e) => setComments(e.target.value)}
                placeholder="Поделитесь впечатлениями о тренировке..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 resize-none"
                rows="4" maxLength="500"
              />
            </div>

            <div className="flex space-x-4">
              <button type="button" onClick={onCancel} 
                className="flex-1 px-6 py-3 border-2 border-gray-200 text-gray-600 rounded-xl font-medium hover:border-gray-300 transition-colors">
                Пропустить
              </button>
              <button type="submit"
                className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors">
                Отправить отзыв
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
  } catch (error) {
    console.error('WorkoutFeedback component error:', error);
    return null;
  }
}