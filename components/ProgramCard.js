function ProgramCard({ program, onView, onStartWorkout, onDelete, showDeleteButton = false }) {
  try {
    const programData = program.objectData || program;
    
    const formatDate = (dateString) => {
      try {
        return new Date(dateString).toLocaleDateString('ru-RU');
      } catch (e) {
        return 'Недавно';
      }
    };

    const getStatusColor = (status) => {
      switch (status) {
        case 'active': return 'bg-green-500';
        case 'completed': return 'bg-blue-500';
        case 'paused': return 'bg-yellow-500';
        default: return 'bg-green-500';
      }
    };

    const getStatusText = (status) => {
      switch (status) {
        case 'active': return 'Активна';
        case 'completed': return 'Завершена';
        case 'paused': return 'Приостановлена';
        default: return 'Активна';
      }
    };

    const handleDelete = (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (window.confirm(`Вы уверены, что хотите удалить программу "${programData.name}"? Это действие нельзя отменить.`)) {
        if (onDelete) {
          onDelete(program);
        }
      }
    };

    return (
      <div className="card-compact relative">
        {showDeleteButton && !programData.isTemplate && (
          <button 
            onClick={handleDelete}
            className="absolute top-2 right-2 z-10 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-all duration-200 touch-friendly"
            title="Удалить программу"
          >
            <div className="icon-trash text-sm"></div>
          </button>
        )}
        
        {programData.isTemplate && (
          <div className="absolute top-2 right-2 z-10 px-2 py-1 bg-blue-500 text-white rounded-full text-xs font-medium">
            Шаблон
          </div>
        )}
        
        <div className={`h-24 ${getStatusColor(programData.status || 'active')} bg-gradient-to-r rounded-lg mb-4 flex items-center justify-between p-4`}>
          <div>
            <h3 className="text-white text-lg font-semibold mb-1">
              {programData.name}
              {programData.isTemplate && (
                <span className="ml-2 text-blue-200 text-sm">(Шаблонная)</span>
              )}
            </h3>
            <p className="text-white text-sm opacity-90">
              от {programData.trainerName || 'Система'}
            </p>
          </div>
          <span className="bg-white bg-opacity-20 text-white text-xs px-2 py-1 rounded-full font-medium">
            {getStatusText(programData.status)}
          </span>
        </div>

        <div className="space-y-3 mb-4">
          <p className="text-[var(--text-secondary)] text-sm">{programData.description}</p>
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-1">
              <div className="icon-calendar text-[var(--text-secondary)]"></div>
              <span className="text-[var(--text-secondary)]">{programData.totalDays} дней</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="icon-dumbbell text-[var(--text-secondary)]"></div>
              <span className="text-[var(--text-secondary)]">{programData.exerciseCount} упражнений</span>
            </div>
          </div>

          <div className="text-xs text-[var(--text-light)]">
            Создана: {formatDate(programData.createdAt)}
          </div>
        </div>

        <div className="flex space-x-2">
          <button onClick={onView} className="flex-1 btn-secondary text-sm py-2">
            <div className="flex items-center justify-center space-x-1">
              <div className="icon-eye text-sm"></div>
              <span>Просмотр</span>
            </div>
          </button>
          <button 
            onClick={() => {
              const programId = program.objectId || program.id;
              if (programId) {
                window.location.href = `workout.html?programId=${programId}`;
              } else {
                console.error('Program ID not found');
              }
            }} 
            className="flex-1 btn-primary text-sm py-2">
            <div className="flex items-center justify-center space-x-1">
              <div className="icon-play text-sm"></div>
              <span>Начать</span>
            </div>
          </button>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ProgramCard component error:', error);
    return (
      <div className="card-compact">
        <div className="text-center py-4">
          <div className="icon-alert-circle text-2xl text-red-500 mb-2"></div>
          <p className="text-red-600 text-sm">Ошибка отображения программы</p>
        </div>
      </div>
    );
  }
}
