import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Login from './components/Login';
import ChatDashboard from './components/ChatDashboard';
import './index.css';

const AppContent = () => {
  const { user } = useAuth();
  return user ? <ChatDashboard /> : <Login />;
};

const App = () => {
  return (
    <AuthProvider>
      <SocketProvider>
        <AppContent />
      </SocketProvider>
    </AuthProvider>
  );
};

export default App;
