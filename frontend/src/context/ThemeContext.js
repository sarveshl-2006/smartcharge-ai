import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    localStorage.setItem('theme', theme);
    const root = document.documentElement;
    if (theme === 'light') {
      root.style.setProperty('--bg', '#f0f4f8');
      root.style.setProperty('--card', '#ffffff');
      root.style.setProperty('--card2', '#f8fafc');
      root.style.setProperty('--text', '#1a202c');
      root.style.setProperty('--text2', '#4a5568');
      root.style.setProperty('--border', 'rgba(0,191,255,0.25)');
      root.style.setProperty('--glass', 'rgba(255,255,255,0.9)');
      document.body.style.background = '#f0f4f8';
    } else {
      root.style.setProperty('--bg', '#0B1120');
      root.style.setProperty('--card', '#162033');
      root.style.setProperty('--card2', '#1a2640');
      root.style.setProperty('--text', '#ffffff');
      root.style.setProperty('--text2', '#B0BEC5');
      root.style.setProperty('--border', 'rgba(0,191,255,0.15)');
      root.style.setProperty('--glass', 'rgba(22,32,51,0.8)');
      document.body.style.background = '#0B1120';
    }
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
