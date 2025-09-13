function ProgramTemplates() {
  const [templates, setTemplates] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem('fitpro_user') || '{}');
      
      // Получаем системные шаблонные программы
      const systemTemplates = StorageManager.getTemplatePrograms();
      console.log('Системные шаблоны:', systemTemplates);
      
      // Получаем пользовательские шаблоны
      const userTemplates = await StorageManager.getTemplates();
      console.log('Пользовательские шаблоны:', userTemplates);
      
      // Объединяем системные и пользовательские шаблоны
      const allTemplates = [...systemTemplates, ...userTemplates];
      
      // Фильтруем шаблоны по ID тренера (системные доступны всем)
      const filteredTemplates = allTemplates.filter(t => 
        t.trainerId === user.id || t.trainerId === 'system' || t.isTemplate
      );
      
      console.log('Всего шаблонов для отображения:', filteredTemplates.length);
      setTemplates(filteredTemplates);
    } catch (error) {
      console.error('Ошибка загрузки шаблонов:', error);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUseTemplate = (template) => {
    if (!template || !template.id) {
      alert('Ошибка: шаблон недоступен');
      return;
    }
    
    const params = new URLSearchParams({
      templateId: template.id,
      templateName: template.name || 'Шаблон'
    });
    window.location.href = `create-program.html?${params.toString()}`;
  };

  const handleDeleteTemplate = async (templateId) => {
    if (!templateId) return;
    
    // Проверяем, является ли шаблон системным
    const template = templates.find(t => t.id === templateId);
    if (template && (template.trainerId === 'system' || template.isTemplate)) {
      alert('Системные шаблоны нельзя удалять');
      return;
    }
    
    if (!confirm('Вы уверены, что хотите удалить этот шаблон?')) return;

    try {
      await StorageManager.deleteTemplate(templateId);
      loadTemplates();
    } catch (error) {
      console.error('Ошибка удаления шаблона:', error);
      alert('Ошибка при удалении шаблона');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-light)] flex items-center justify-center">
        <div className="text-center">
          <div className="icon-loader text-4xl text-[var(--primary-color)] mb-4 animate-spin"></div>
          <p className="text-[var(--text-secondary)]">Загрузка шаблонов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-light)]">
      <div className="mobile-header">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Шаблоны программ</h1>
        </div>
      </div>

      <div className="mobile-container">
        <div className="mb-8">
          <div className="card text-center">
            <div className="icon-bookmark text-4xl text-[var(--accent-color)] mb-4"></div>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
              Готовые шаблоны
            </h2>
            <p className="text-[var(--text-secondary)]">
              Используйте готовые шаблоны для быстрого создания программ тренировок
            </p>
          </div>
        </div>

        {templates.length === 0 ? (
          <div className="card text-center">
            <div className="icon-folder text-4xl text-[var(--text-light)] mb-4"></div>
            <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
              Нет шаблонов
            </h3>
            <p className="text-[var(--text-secondary)] mb-4">
              У вас пока нет сохраненных шаблонов программ
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {templates.map((template, index) => (
              <TemplateCard 
                key={template?.id || `template-${index}`}
                template={template}
                onUse={() => handleUseTemplate(template)}
                onDelete={() => handleDeleteTemplate(template?.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TemplateCard({ template, onUse, onDelete }) {
  if (!template) {
    return (
      <div className="card-compact">
        <div className="text-center text-[var(--text-secondary)]">
          <div className="icon-alert-circle text-2xl mb-2"></div>
          <p>Шаблон недоступен</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card-compact">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              {template.name || 'Шаблон без названия'}
            </h3>
            {(template.trainerId === 'system' || template.isTemplate) && (
              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                Системный
              </span>
            )}
          </div>
          <p className="text-[var(--text-secondary)] text-sm">
            {template.description || 'Описание отсутствует'}
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={onUse}
            className="btn-primary text-sm"
            title="Использовать шаблон"
          >
            <div className="icon-play text-sm"></div>
          </button>
          {!(template.trainerId === 'system' || template.isTemplate) && (
            <button
              onClick={onDelete}
              className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Удалить шаблон"
            >
              <div className="icon-trash-2 text-sm"></div>
            </button>
          )}
        </div>
      </div>
      
      <div className="text-sm text-[var(--text-secondary)] mb-4">
        <div className="flex items-center space-x-4">
          <span>
            <div className="icon-calendar text-sm mr-1 inline"></div>
            {template.days?.length || 0} дней
          </span>
          <span>
            <div className="icon-user text-sm mr-1 inline"></div>
            {template.trainerName || 'Неизвестный тренер'}
          </span>
        </div>
      </div>
      
      <div className="text-xs text-[var(--text-light)]">
        Создан: {template.createdAt ? new Date(template.createdAt).toLocaleDateString('ru-RU') : 'Неизвестно'}
      </div>
    </div>
  );
}