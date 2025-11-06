import React, { useState } from 'react';
import { useTheme } from '../App';
import './ThemeToggle.css';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const [isAnimating, setIsAnimating] = useState(false);

  const handleToggle = () => {
    setIsAnimating(true);
    toggleTheme();
    setTimeout(() => setIsAnimating(false), 300);
  };

  return (
    <button
      className={`theme-toggle ${theme} ${isAnimating ? 'animating' : ''}`}
      onClick={handleToggle}
      aria-label="تغییر تم"
    >
      <div className="theme-toggle-icon">
        {theme === 'light' ? '🌙' : '☀️'}
      </div>
      <span className="theme-toggle-text">
        {theme === 'light' ? 'تم تاریک' : 'تم روشن'}
      </span>
    </button>
  );
};

export default ThemeToggle;

