import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  // 'plum' is the signature Midnight Plum + Warm Porcelain alternating editorial contrast
  // 'porcelain' provides a brighter Warm Porcelain-led reading surface toggle
  const [surfaceMode, setSurfaceMode] = useState(
    () => localStorage.getItem('us_surface_mode') || 'plum'
  );

  useEffect(() => {
    localStorage.setItem('us_surface_mode', surfaceMode);
    if (surfaceMode === 'porcelain') {
      document.body.classList.add('theme-porcelain');
    } else {
      document.body.classList.remove('theme-porcelain');
    }
  }, [surfaceMode]);

  const toggleSurfaceMode = () => {
    setSurfaceMode((prev) => (prev === 'plum' ? 'porcelain' : 'plum'));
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
