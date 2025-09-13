function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Подтверждение действия',
  message = 'Вы уверены, что хотите выполнить это действие?',
  confirmText = 'Подтвердить',
  cancelText = 'Отмена',
  type = 'warning' // warning, danger, info
}) {
  try {
    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    };

    const getTypeStyles = () => {
      switch (type) {
        case 'danger':
          return {
            icon: 'alert-triangle',
            iconColor: 'text-red-500',
            confirmButton: 'bg-red-600 hover:bg-red-700 text-white'
          };
        case 'info':
          return {
            icon: 'info',
            iconColor: 'text-blue-500',
            confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white'
          };
        default:
          return {
            icon: 'alert-circle',
            iconColor: 'text-yellow-500',
            confirmButton: 'bg-yellow-600 hover:bg-yellow-700 text-white'
          };
      }
    };

    const styles = getTypeStyles();

    return (
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={handleOverlayClick}
      >
        <div className="bg-white rounded-xl max-w-md w-full p-6">
          <div className="text-center">
            <div className={`mx-auto mb-4 w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center`}>
              <div className={`icon-${styles.icon} text-2xl ${styles.iconColor}`}></div>
            </div>
            
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
              {title}
            </h3>
            
            <p className="text-[var(--text-secondary)] mb-6">
              {message}
            </p>

            <div className="flex gap-3 justify-center">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-[var(--border-color)] text-[var(--text-primary)] rounded-lg hover:bg-gray-50 transition-colors"
              >
                {cancelText}
              </button>
              <button
                onClick={onConfirm}
                className={`px-4 py-2 rounded-lg transition-colors ${styles.confirmButton}`}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ConfirmModal component error:', error);
    return null;
  }
}