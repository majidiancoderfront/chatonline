import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../App';
import { useSocket } from '../context/SocketContext';
import EmojiPicker from './EmojiPicker';
import MessageList from './MessageList';
import './Chat.css';

const Chat = () => {
  const { theme } = useTheme();
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [username, setUsername] = useState('');
  const [showUsernameModal, setShowUsernameModal] = useState(true);
  const [typingUsers, setTypingUsers] = useState([]);
  const inputRef = useRef(null);
  const chatContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // تنظیم نام کاربری
  useEffect(() => {
    const savedUsername = localStorage.getItem('chatUsername');
    if (savedUsername) {
      setUsername(savedUsername);
      setShowUsernameModal(false);
      if (socket) {
        socket.emit('setUsername', savedUsername);
      }
    }
  }, [socket]);

  // اتصال به socket و تنظیم event listeners
  useEffect(() => {
    if (!socket) return;

    // دریافت پیام جدید
    socket.on('newMessage', (messageData) => {
      const isOwn = messageData.userId === socket.id;
      setMessages(prev => [...prev, {
        ...messageData,
        isOwn
      }]);
    });

    // دریافت پیام‌های سیستمی (پیوستن/ترک کردن)
    socket.on('userJoined', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        user: 'سیستم',
        text: data.message,
        time: data.time,
        isOwn: false,
        isSystem: true
      }]);
    });

    socket.on('userLeft', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        user: 'سیستم',
        text: data.message,
        time: data.time,
        isOwn: false,
        isSystem: true
      }]);
    });

    // دریافت اطلاعیه تایپ کردن
    socket.on('userTyping', (data) => {
      if (data.isTyping) {
        setTypingUsers(prev => {
          if (!prev.includes(data.username)) {
            return [...prev, data.username];
          }
          return prev;
        });
      } else {
        setTypingUsers(prev => prev.filter(u => u !== data.username));
      }
    });

    return () => {
      socket.off('newMessage');
      socket.off('userJoined');
      socket.off('userLeft');
      socket.off('userTyping');
    };
  }, [socket]);

  // اسکرول خودکار به پایین هنگام دریافت پیام جدید
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleUsernameSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      localStorage.setItem('chatUsername', username.trim());
      setShowUsernameModal(false);
      if (socket) {
        socket.emit('setUsername', username.trim());
      }
    }
  };

  const handleSend = () => {
    if (inputValue.trim() && socket) {
      socket.emit('sendMessage', {
        text: inputValue.trim()
      });
      setInputValue('');
      
      // توقف تایپ کردن
      socket.emit('typing', { isTyping: false });
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    
    if (socket && e.target.value.trim()) {
      socket.emit('typing', { isTyping: true });
      
      // پاک کردن timeout قبلی
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // بعد از 2 ثانیه توقف تایپ کردن
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing', { isTyping: false });
      }, 2000);
    } else if (socket) {
      socket.emit('typing', { isTyping: false });
    }
  };

  const handleEmojiSelect = (emoji) => {
    setInputValue(prev => prev + emoji);
    setShowEmojiPicker(false);
    inputRef.current?.focus();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (showUsernameModal) {
    return (
      <div className={`username-modal ${theme}`}>
        <div className="username-modal-content">
          <h2>🎯 خوش آمدید!</h2>
          <p>لطفاً نام خود را وارد کنید:</p>
          <form onSubmit={handleUsernameSubmit}>
            <input
              type="text"
              className="username-input"
              placeholder="نام شما..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              maxLength={20}
            />
            <button 
              type="submit" 
              className="username-submit-btn"
              disabled={!username.trim()}
            >
              ورود به چت
            </button>
          </form>
          <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? '🟢 متصل' : '🔴 در حال اتصال...'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`chat-container ${theme}`}>
      <div className="chat-header-info">
        <div className={`connection-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
          <span className="status-dot"></span>
          {isConnected ? 'آنلاین' : 'آفلاین'}
        </div>
        {typingUsers.length > 0 && (
          <div className="typing-indicator">
            {typingUsers.join(', ')} در حال تایپ است...
          </div>
        )}
      </div>
      <div className="chat-messages" ref={chatContainerRef}>
        <MessageList messages={messages} />
      </div>
      <div className="chat-input-container">
        <div className="emoji-button-wrapper">
          <button
            className="emoji-button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            aria-label="انتخاب emoji"
          >
            😊
          </button>
          {showEmojiPicker && (
            <EmojiPicker onSelect={handleEmojiSelect} onClose={() => setShowEmojiPicker(false)} />
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          className="chat-input"
          placeholder="پیام خود را بنویسید..."
          value={inputValue}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          disabled={!isConnected}
        />
        <button
          className="send-button"
          onClick={handleSend}
          disabled={!inputValue.trim() || !isConnected}
          aria-label="ارسال پیام"
        >
          <span className="send-icon">📤</span>
        </button>
      </div>
    </div>
  );
};

export default Chat;

