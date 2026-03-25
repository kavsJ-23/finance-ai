import React, { useState } from 'react';
import Homepage from './Homepage';
import Login from './Login';
import Dashboard from './Dashboard';
import Profile from './Profile';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [user, setUser] = useState(null);

  const navigateTo = (page) => {
    setCurrentPage(page);
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleUpdateUser = (userData) => {
    setUser({ ...user, ...userData });
  };

  const renderPage = () => {
    switch(currentPage) {
      case 'home':
        return <Homepage onNavigate={navigateTo} />;
      case 'login':
        return <Login onNavigate={navigateTo} onLogin={handleLogin} />;
      case 'dashboard':
        return <Dashboard onNavigate={navigateTo} user={user} />;
      case 'profile':
        return <Profile onNavigate={navigateTo} user={user} onUpdateUser={handleUpdateUser} />;
      default:
        return <Homepage onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="App">
      {renderPage()}
    </div>
  );
}

export default App;