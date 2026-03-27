import React, { useEffect, useState } from 'react';
import { Users, Hash, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const Sidebar = ({ activeRoom, setActiveRoom }) => {
  const { user, logout } = useAuth();
  const socket = useSocket();
  const [onlineUsers, setOnlineUsers] = useState([]);
  
  const rooms = ['general', 'engineering', 'random'];

  useEffect(() => {
    // Fetch initial online users
    const fetchOnlineUsers = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'https://chat-backend-j8fd.onrender.com';
        const res = await fetch(`${API_URL}/api/auth/users/online`);
        const data = await res.json();
        setOnlineUsers(data);
      } catch (err) {
        console.error('Failed to fetch online users', err);
      }
    };
    fetchOnlineUsers();

    if (socket) {
      socket.on('presence_update', (data) => {
        setOnlineUsers(prev => {
          if (data.status === 'online') {
            if (!prev.find(u => u._id === data.userId)) {
              fetchOnlineUsers();
            }
            return prev.map(u => u._id === data.userId ? { ...u, status: 'online' } : u);
          } else {
            return prev.filter(u => u._id !== data.userId);
          }
        });
      });
    }

    return () => {
      if (socket) {
        socket.off('presence_update');
      }
    };
  }, [socket]);

  return (
    <div style={styles.sidebar}>
      <div style={styles.header}>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>{user?.username.charAt(0).toUpperCase()}</div>
          <span style={styles.username}>{user?.username}</span>
        </div>
        <button onClick={logout} style={styles.logoutBtn} title="Logout">
          <LogOut size={18} />
        </button>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>
          <Hash size={16} /> Rooms
        </h3>
        <ul style={styles.list}>
          {rooms.map(room => (
            <li 
              key={room} 
              style={{ ...styles.listItem, ...(activeRoom === room ? styles.activeItem : {}) }}
              onClick={() => setActiveRoom(room)}
            >
              # {room}
            </li>
          ))}
        </ul>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>
          <Users size={16} /> Online ({onlineUsers.length})
        </h3>
        <ul style={styles.list}>
          {onlineUsers.map(u => (
            <li key={u._id} style={styles.onlineUser}>
              <span style={styles.onlineDot}></span>
              {u.username}
              {u._id === user?._id && ' (You)'}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const styles = {
  sidebar: {
    width: '280px',
    backgroundColor: 'var(--bg-panel)',
    borderRight: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    height: '100%'
  },
  header: {
    padding: '20px',
    borderBottom: '1px solid var(--border-color)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: 'var(--primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '16px'
  },
  username: {
    fontWeight: '600'
  },
  logoutBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '8px',
    transition: 'all 0.2s',
  },
  section: {
    padding: '24px 20px 0 20px'
  },
  sectionTitle: {
    fontSize: '12px',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    fontWeight: '700',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    letterSpacing: '0.05em'
  },
  list: {
    listStyle: 'none'
  },
  listItem: {
    padding: '10px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    color: 'var(--text-muted)',
    transition: 'all 0.2s',
    marginBottom: '4px',
    fontWeight: '500'
  },
  activeItem: {
    backgroundColor: 'var(--bg-hover)',
    color: 'var(--text-main)'
  },
  onlineUser: {
    padding: '8px 12px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    color: 'var(--text-muted)',
    fontSize: '14px'
  },
  onlineDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: 'var(--online-color)',
    boxShadow: '0 0 8px var(--online-color)'
  }
};

export default Sidebar;
