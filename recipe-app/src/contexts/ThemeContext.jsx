import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

// Age-based pastel color themes
const ageThemes = {
  kids: {
    name: 'kids',
    primary: 'from-pink-200 to-blue-200',
    bg: 'bg-yellow-50',
    text: 'text-purple-900',
    accent: 'bg-pink-300 hover:bg-pink-400'
  },
  teens: {
    name: 'teens',
    primary: 'from-purple-200 to-pink-200',
    bg: 'bg-purple-50',
    text: 'text-purple-800',
    accent: 'bg-purple-300 hover:bg-purple-400'
  },
  women: {
    name: 'women',
    primary: 'from-pink-200 to-rose-200',
    bg: 'bg-rose-50',
    text: 'text-rose-900',
    accent: 'bg-rose-300 hover:bg-rose-400'
  },
  adult: {
    name: 'adult',
    primary: 'from-green-200 to-teal-200',
    bg: 'bg-green-50',
    text: 'text-gray-800',
    accent: 'bg-teal-300 hover:bg-teal-400'
  },
  senior: {
    name: 'senior',
    primary: 'from-blue-200 to-cyan-200',
    bg: 'bg-blue-50',
    text: 'text-gray-900',
    accent: 'bg-blue-300 hover:bg-blue-400'
  }
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme : 'light';
  });

  const [ageGroup, setAgeGroup] = useState(() => {
    const userProfile = localStorage.getItem('userProfile');
    if (userProfile) {
      const profile = JSON.parse(userProfile);
      return profile.ageGroup || 'adult';
    }
    return 'adult';
  });

  const [activeTheme, setActiveTheme] = useState(ageThemes.adult);

  useEffect(() => {
    const userProfile = localStorage.getItem('userProfile');
    if (userProfile) {
      const profile = JSON.parse(userProfile);
      if (profile.ageGroup) {
        setAgeGroup(profile.ageGroup);
        setActiveTheme(ageThemes[profile.ageGroup] || ageThemes.adult);
      }
    }
  }, []);

  useEffect(() => {
    setActiveTheme(ageThemes[ageGroup] || ageThemes.adult);
  }, [ageGroup]);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const changeAgeTheme = (newAgeGroup) => {
    setAgeGroup(newAgeGroup);
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    userProfile.ageGroup = newAgeGroup;
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, ageGroup, changeAgeTheme, activeTheme, ageThemes }}>
      {children}
    </ThemeContext.Provider>
  );
};
