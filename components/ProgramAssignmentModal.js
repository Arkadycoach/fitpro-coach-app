function ProgramAssignmentModal({ client, onClose, onAssign }) {
  try {
    const [programs, setPrograms] = React.useState([]);
    const [selectedProgramId, setSelectedProgramId] = React.useState('');
    const [loading, setLoading] = React.useState(true);
    const [saving, setSaving] = React.useState(false);

    React.useEffect(() => {
      loadAvailablePrograms();
    }, []);

    const loadAvailablePrograms = async () => {
      try {
        setLoading(true);
        const allPrograms = await StorageManager.getPrograms();
        
        // Показываем все программы без клиента или шаблоны
        const availablePrograms = allPrograms.filter(p => {
          const programData = p.objectData || p;
          return !programData.clientName || programData.clientName === 'Без назначения' || programData.isTemplate;
        });
        
        setPrograms(availablePrograms);
      } catch (error) {
        console.error('Ошибка загрузки программ:', error);
      } finally {
        setLoading(false);
      }
    };

    const handleAssign = async () => {
      if (!selectedProgramId || !client) return;

      try {
        setSaving(true);
        const selectedProgram = programs.find(p => (p.objectId || p.id) === selectedProgramId);
        
        if (!selectedProgram) {
          alert('Выбранная программа не найдена');
          return;
        }

        // Создаем копию программы для клиента
        const assignedProgram = {
          ...selectedProgram,
          id: `${selectedProgram.id}_${Date.now()}`,
          clientName: client.name,
          clientId: client.id,
          assignedAt: new Date().toISOString(),
          status: 'active'
        };

        // Обновляем данные программы
        if (assignedProgram.objectData) {
          assignedProgram.objectData.client_name = client.name;
          assignedProgram.objectData.clientId = client.id;
        } else {
          assignedProgram.client_name = client.name;
        }

        await StorageManager.saveProgram(assignedProgram);
        
        if (onAssign) onAssign();
        alert('Программа успешно назначена клиенту');
        onClose();
      } catch (error) {
        console.error('Ошибка назначения программы:', error);
        alert('Ошибка при назначении программы');
      } finally {
        setSaving(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Назначить программу</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <div className="icon-x text-xl"></div>
            </button>
          </div>

          <div className="mb-4">
            <p className="text-sm text-[var(--text-secondary)] mb-2">
              Клиент: <span className="font-medium">{client.name}</span>
            </p>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="icon-loader text-2xl text-[var(--primary-color)] animate-spin mb-2"></div>
              <p>Загрузка программ...</p>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Выберите программу:</label>
                <select
                  value={selectedProgramId}
                  onChange={(e) => setSelectedProgramId(e.target.value)}
                  className="input-field"
                >
                  <option value="">-- Выберите программу --</option>
                  {programs.map(program => {
                    const programData = program.objectData || program;
                    return (
                      <option key={program.objectId || program.id} value={program.objectId || program.id}>
                        {programData.name || 'Программа без названия'}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={onClose}
                  className="flex-1 btn-secondary"
                  disabled={saving}
                >
                  Отмена
                </button>
                <button
                  onClick={handleAssign}
                  className="flex-1 btn-primary"
                  disabled={!selectedProgramId || saving}
                >
                  {saving ? 'Назначение...' : 'Назначить'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  } catch (error) {
    console.error('ProgramAssignmentModal error:', error);
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
          <div className="text-center text-red-500">
            <div className="icon-alert-circle text-2xl mb-2"></div>
            <p>Ошибка загрузки модального окна</p>
            <button onClick={onClose} className="btn-primary mt-4">Закрыть</button>
          </div>
        </div>
      </div>
    );
  }
}