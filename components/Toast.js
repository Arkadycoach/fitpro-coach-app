function Toast({ message, type = 'info', onClose, isVisible }) {
  React.useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const getToastStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500 text-white';
      case 'error':
        return 'bg-red-500 text-white';
      case 'warning':
        return 'bg-orange-500 text-white';
      default:
        return 'bg-blue-500 text-white';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return 'check-circle';
      case 'error':
        return 'x-circle';
      case 'warning':
        return 'alert-triangle';
      default:
        return 'info';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 animate-fade-in">
      <div className={`${getToastStyles()} rounded-lg shadow-lg p-4 min-w-80 max-w-md`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className={`icon-${getIcon()} text-xl mr-3`}></div>
            <span className="font-medium">{message}</span>
          </div>
          <button 
            onClick={onClose}
            className="ml-4 text-white hover:text-gray-200 transition-colors"
          >
            <div className="icon-x text-lg"></div>
          </button>
        </div>
      </div>
    </div>
  );
}