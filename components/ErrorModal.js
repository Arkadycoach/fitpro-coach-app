function ErrorModal({ 
  isOpen, 
  onClose, 
  title = 'Произошла ошибка',
  message = 'Что-то пошло не так. Попробуйте еще раз.',
  buttonText = 'Закрыть',
  onRetry = null,
  retryText = 'Повторить'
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
            <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <div className="icon-alert-circle text-2xl text-red-600"></div>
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
              
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  {retryText}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ErrorModal component error:', error);
    return null;
  }
}