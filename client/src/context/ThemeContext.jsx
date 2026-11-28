import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  // 'porcelain' (Light Warm Porcelain) is the default; 'plum' is Midnight Plum dark mode
  const [surfaceMode, setSurfaceMode] = useState(
    () => localStorage.getItem('us_surface_mode_v2') || 'porcelain'
  );

  useEffect(() => {
    localStorage.setItem('us_surface_mode_v2', surfaceMode);
    if (surfaceMode === 'plum') {
      document.body.classList.add('theme-plum');
    } else {
      document.body.classList.remove('theme-plum');
    }
  }, [surfaceMode]);

  const toggleSurfaceMode = () => {
    setSurfaceMode((prev) => (prev === 'porcelain' ? 'plum' : 'porcelain'));
  };

  return (
    <ThemeContext.Provider value={{ surfaceMode, toggleSurfaceMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
