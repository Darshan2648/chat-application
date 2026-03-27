import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MessageSquare } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    
    setLoading(true);
    try {
     const API_URL = import.meta.env.VITE_API_URL || 'https://chat-backend-j8fd.onrender.com';
     const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim() })
      });
      const data = await res.json();
      if (res.ok) {
        login(data);
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (err) {
      alert('Server error connecting to backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.iconContainer}>
            <MessageSquare size={32} color="white" />
          </div>
          <h1 style={styles.title}>Real-Time Chat</h1>
          <p style={styles.subtitle}>Enter a username to join the conversation.</p>
        </div>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            placeholder="Your username..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
            disabled={loading}
            autoFocus
          />
          <button type="submit" disabled={loading || !username.trim()} style={styles.button}>
            {loading ? 'Joining...' : 'Join Chat'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, var(--bg-dark), #1e1b4b)',
    padding: '20px'
  },
  card: {
    background: 'rgba(30, 41, 59, 0.7)',
    backdropFilter: 'blur(16px)',
    borderRadius: '24px',
    padding: '48px',
    width: '100%',
    maxWidth: '440px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px var(--border-color)',
    textAlign: 'center'
  },
  header: {
    marginBottom: '32px'
  },
  iconContainer: {
    background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
    width: '64px',
    height: '64px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px auto',
    boxShadow: '0 10px 15px -3px rgba(99, 102, 241, 0.5)'
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: 'var(--text-main)',
    marginBottom: '8px'
  },
  subtitle: {
    color: 'var(--text-muted)',
    fontSize: '15px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  input: {
    width: '100%',
    padding: '16px 20px',
    borderRadius: '12px',
    border: '1px solid var(--border-color)',
    background: 'rgba(15, 23, 42, 0.6)',
    color: 'white',
    fontSize: '16px',
    outline: 'none',
    transition: 'all 0.2s'
  },
  button: {
    width: '100%',
    padding: '16px',
    borderRadius: '12px',
    border: 'none',
    background: 'var(--primary)',
    color: 'white',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.3)'
  }
};

export default Login;
