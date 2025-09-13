function SuccessModal({ 
  isOpen, 
  onClose, 
  title = 'Успешно!',
  message = 'Действие выполнено успешно',
  buttonText = 'Закрыть',
  onAction = null,
  actionText = null
}) {
  try {
    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    };

    return (
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={handleOverlayClick}
      >
        <div className="bg-white rounded-xl max-w-md w-full p-6">
          <div className="text-center">
            <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <div className="icon-check text-2xl text-green-600"></div>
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
                {buttonText}
              </button>
              
              {onAction && actionText && (
                <button
                  onClick={onAction}
                  className="px-4 py-2 bg-[var(--primary-color)] text-white rounded-lg hover:bg-[var(--primary-light)] transition-colors"
                >
                  {actionText}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('SuccessModal component error:', error);
    return null;
  }
}