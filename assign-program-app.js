function AssignProgramApp() {
  try {
    const [user, setUser] = React.useState(null);

    React.useEffect(() => {
      const savedUser = StorageManager.getUser();
      if (!savedUser || savedUser.role !== 'trainer') {
        window.location.href = 'index.html';
        return;
      }
      setUser(savedUser);
    }, []);

    if (!user) {
      return <div>Загрузка...</div>;
    }

    return (
      <div className="min-h-screen bg-[var(--bg-light)]">
        <Header user={user} onLogout={() => {
          StorageManager.clearUser();
          window.location.href = 'index.html';
        }} />
        <AssignProgram user={user} />
      </div>
    );
  } catch (error) {
    console.error('AssignProgramApp error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<AssignProgramApp />);