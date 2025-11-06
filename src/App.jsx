import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import './App.css';
import Chat from './components/Chat';
import ThemeToggle from './components/ThemeToggle';
import { SocketProvider } from './context/SocketContext';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme || 'light';
  });
  const cursorRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const updateCursor = (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (target.tagName === 'INPUT' || 
          target.tagName === 'TEXTAREA' || 
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.closest('button') ||
          target.closest('a')) {
        cursor.classList.add('active');
      } else {
        cursor.classList.remove('active');
      }
    };

    document.addEventListener('mousemove', updateCursor);
    document.addEventListener('mouseover', handleMouseOver);

    return () => {
      document.removeEventListener('mousemove', updateCursor);
      document.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <SocketProvider>
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <div className="app">
          <div className="custom-cursor" ref={cursorRef}></div>
          <div className="app-container">
            <header className="app-header">
              <h1 className="app-title">💬 چت آنلاین</h1>
              <ThemeToggle />
            </header>
            <Chat />
          </div>
        </div>
      </ThemeContext.Provider>
    </SocketProvider>
  );
}

export default App;

