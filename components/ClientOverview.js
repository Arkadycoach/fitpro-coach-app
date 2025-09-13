function ClientOverview({ client, stats }) {
  return (
    <div className="space-y-6">
      {/* Информация о клиенте */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-compact">
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
            Контактная информация
          </h3>
          <div className="space-y-3">
            <div className="flex items-center">
              <div className="icon-mail text-[var(--text-secondary)] mr-3"></div>
              <span>{client.objectData.email}</span>
            </div>
            <div className="flex items-center">
              <div className="icon-phone text-[var(--text-secondary)] mr-3"></div>
              <span>{client.objectData.phone || 'Не указан'}</span>
            </div>
            <div className="flex items-center">
              <div className="icon-hash text-[var(--text-secondary)] mr-3"></div>
              <span className="font-mono text-sm">{client.objectData.client_id}</span>
            </div>
            <div className="flex items-center">
              <div className="icon-calendar text-[var(--text-secondary)] mr-3"></div>
              <span>Клиент с {new Date(client.createdAt).toLocaleDateString('ru-RU')}</span>
            </div>
          </div>
        </div>

        <div className="card-compact">
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
            Статус
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Статус аккаунта:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                client.objectData.status === 'active' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {client.objectData.status === 'active' ? 'Активен' : 'Неактивен'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Быстрая статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-compact text-center">
          <div className="icon-activity text-2xl text-[var(--primary-color)] mb-2"></div>
          <div className="text-2xl font-bold text-[var(--text-primary)]">{stats.totalWorkouts}</div>
          <div className="text-sm text-[var(--text-secondary)]">Всего тренировок</div>
        </div>
        
        <div className="card-compact text-center">
          <div className="icon-clock text-2xl text-[var(--accent-color)] mb-2"></div>
          <div className="text-2xl font-bold text-[var(--text-primary)]">{stats.avgDuration}</div>
          <div className="text-sm text-[var(--text-secondary)]">Средняя длительность (мин)</div>
        </div>
        
        <div className="card-compact text-center">
          <div className="icon-clipboard-list text-2xl text-[var(--success-color)] mb-2"></div>
          <div className="text-2xl font-bold text-[var(--text-primary)]">{stats.activePrograms}</div>
          <div className="text-sm text-[var(--text-secondary)]">Активных программ</div>
        </div>
      </div>
    </div>
  );
}