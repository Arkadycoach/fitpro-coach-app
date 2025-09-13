function MyProgramsApp() {
  try {
    const [user, setUser] = React.useState(null);

    React.useEffect(() => {
      const savedUser = StorageManager.getUser();
      if (!savedUser) {
        window.location.href = 'index.html';
        return;
      }
      
      setUser(savedUser);
    }, []);

    const handleLogout = () => {
      StorageManager.clearUser();
      window.location.href = 'index.html';
    };

    if (!user) {
      return <div>Загрузка...</div>;
    }

    return (
      <div className="min-h-screen bg-[var(--bg-light)]">
        <Header user={user} onLogout={handleLogout} />
        <div className="mobile-header">
          <h1 className="heading-responsive font-semibold text-[var(--text-primary)]">
            Программы
          </h1>
        </div>
        <div className="mobile-container">
          <AllProgramsManager />
        </div>
      </div>
    );
  } catch (error) {
    console.error('MyProgramsApp error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<MyProgramsApp />);