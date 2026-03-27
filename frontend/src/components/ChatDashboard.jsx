import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Send, Hash } from 'lucide-react';
import Sidebar from './Sidebar';

const ChatDashboard = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const [activeRoom, setActiveRoom] = useState('general');
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Fetch past messages when room changes
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'https://chat-backend-j8fd.onrender.com';
        const res = await fetch(`${API_URL}/api/messages/${activeRoom}`);
        const data = await res.json();
        setMessages(data);
        scrollToBottom();
      } catch (err) {
        console.error('Failed to fetch messages', err);
      }
    };

    fetchMessages();
    setTypingUsers([]); // reset typing users on room change

    if (socket) {
      socket.emit('join_room', activeRoom);
    }

    return () => {
      if (socket) {
        socket.emit('leave_room', activeRoom);
      }
    };
  }, [activeRoom, socket]);

  // Socket listeners for real-time messages & typing
  useEffect(() => {
    if (!socket) return;

    const handleMessage = (msg) => {
      if (msg.room === activeRoom) {
        setMessages(prev => [...prev, msg]);
        scrollToBottom();
      }
    };

    const handleTyping = ({ username, isTyping }) => {
      setTypingUsers(prev => {
        if (isTyping && !prev.includes(username)) return [...prev, username];
        if (!isTyping) return prev.filter(u => u !== username);
        return prev;
      });
    };

    socket.on('receive_message', handleMessage);
    socket.on('typing_status', handleTyping);

    return () => {
      socket.off('receive_message', handleMessage);
      socket.off('typing_status', handleTyping);
    };
  }, [socket, activeRoom]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputVal.trim() || !socket) return;

    socket.emit('send_message', {
      roomId: activeRoom,
      senderId: user._id,
      content: inputVal
    });

    socket.emit('stop_typing', { roomId: activeRoom, username: user.username });
    setInputVal('');
  };

  const handleTyping = (e) => {
    setInputVal(e.target.value);
    
    if (socket) {
      socket.emit('typing', { roomId: activeRoom, username: user.username });
      
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing', { roomId: activeRoom, username: user.username });
      }, 2000);
    }
  };

  return (
    <div style={styles.container}>
      <Sidebar activeRoom={activeRoom} setActiveRoom={setActiveRoom} />
      
      <div style={styles.chatArea}>
        <div style={styles.chatHeader}>
          <h2><Hash size={24} style={{ marginRight: '8px', verticalAlign: 'middle', color: 'var(--text-muted)' }}/> {activeRoom}</h2>
        </div>
        
        <div style={styles.messagesContainer}>
          {messages.map((msg, idx) => {
            const isOwn = msg.sender?._id === user._id || msg.sender === user._id;
            const senderName = msg.sender?.username || 'Unknown';
            const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div key={msg._id || idx} style={{...styles.messageWrapper, alignSelf: isOwn ? 'flex-end' : 'flex-start'}}>
                {!isOwn && <div style={styles.messageSender}>{senderName}</div>}
                <div style={{...styles.messageBubble, background: isOwn ? 'var(--own-message)' : 'var(--other-message)'}}>
                  <p>{msg.content}</p>
                  <span style={styles.messageTime}>{time}</span>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {typingUsers.length > 0 && (
          <div style={styles.typingIndicator}>
            {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
          </div>
        )}

        <form onSubmit={handleSend} style={styles.inputArea}>
          <input
            type="text"
            placeholder={`Message #${activeRoom}...`}
            value={inputVal}
            onChange={handleTyping}
            style={styles.input}
          />
          <button type="submit" style={styles.sendButton} disabled={!inputVal.trim()}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    backgroundColor: 'var(--bg-dark)'
  },
  chatArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative'
  },
  chatHeader: {
    padding: '20px 24px',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-panel)',
    display: 'flex',
    alignItems: 'center',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
  },
  messagesContainer: {
    flex: 1,
    padding: '24px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  messageWrapper: {
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '70%'
  },
  messageSender: {
    fontSize: '13px',
    color: 'var(--text-muted)',
    marginBottom: '4px',
    marginLeft: '4px'
  },
  messageBubble: {
    padding: '12px 16px',
    borderRadius: '16px',
    position: 'relative',
    color: '#fff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    wordBreak: 'break-word',
    marginTop: '2px'
  },
  messageTime: {
    fontSize: '11px',
    opacity: 0.7,
    display: 'block',
    textAlign: 'right',
    marginTop: '6px'
  },
  typingIndicator: {
    padding: '0 24px 8px',
    fontSize: '13px',
    color: 'var(--text-muted)',
    fontStyle: 'italic'
  },
  inputArea: {
    padding: '20px 24px',
    backgroundColor: 'var(--bg-panel)',
    borderTop: '1px solid var(--border-color)',
    display: 'flex',
    gap: '12px'
  },
  input: {
    flex: 1,
    padding: '16px',
    borderRadius: '12px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-dark)',
    color: 'white',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.2s'
  },
  sendButton: {
    padding: '0 20px',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: 'var(--primary)',
    color: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  }
};

export default ChatDashboard;
