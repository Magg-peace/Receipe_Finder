import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { FaUser, FaSignOutAlt, FaCalendar, FaTrophy, FaBars, FaTimes, FaSun, FaMoon } from 'react-icons/fa';

const Header = () => {
  const { currentUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    setShowDropdown(false);
  };

  if (!currentUser) {
    return (
      <header className="bg-gradient-to-r from-pink-100 via-purple-100 to-blue-100 backdrop-blur-sm shadow-lg sticky top-0 z-50 border-b-2 border-purple-200">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/login" className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
            🍳 RecipeFinder
          </Link>
          <div className="flex gap-4">
            <Link to="/login" className="px-4 py-2 text-purple-700 hover:text-pink-600 font-medium">Login</Link>
            <Link to="/signup" className="px-4 py-2 bg-gradient-to-r from-pink-400 to-purple-400 text-white rounded-lg hover:from-pink-500 hover:to-purple-500 shadow-md">Sign Up</Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-gradient-to-r from-pink-100 via-purple-100 to-blue-100 backdrop-blur-sm shadow-lg sticky top-0 z-50 border-b-2 border-purple-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent flex items-center gap-2">
            🍳 RecipeFinder
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <NavLink to="/" className={({ isActive }) => `text-purple-700 hover:text-pink-600 transition font-medium ${isActive ? 'font-bold text-pink-600' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/favorites" className={({ isActive }) => `text-purple-700 hover:text-pink-600 transition font-medium ${isActive ? 'font-bold text-pink-600' : ''}`}>
              Favorites
            </NavLink>
            <NavLink to="/meal-planner" className={({ isActive }) => `flex items-center gap-1 text-purple-700 hover:text-pink-600 transition font-medium ${isActive ? 'font-bold text-pink-600' : ''}`}>
              <FaCalendar /> Meal Planner
            </NavLink>
            <NavLink to="/pantry" className={({ isActive }) => `text-purple-700 hover:text-pink-600 transition font-medium ${isActive ? 'font-bold text-pink-600' : ''}`}>
              Pantry
            </NavLink>
            <NavLink to="/shopping-list" className={({ isActive }) => `text-purple-700 hover:text-pink-600 transition font-medium ${isActive ? 'font-bold text-pink-600' : ''}`}>
              Shopping List
            </NavLink>
            <NavLink to="/challenges" className={({ isActive }) => `flex items-center gap-1 text-purple-700 hover:text-pink-600 transition font-medium ${isActive ? 'font-bold text-pink-600' : ''}`}>
              <FaTrophy /> Challenges
            </NavLink>
          </nav>

          {/* User Menu & Theme Toggler */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="text-purple-600 dark:text-purple-300 hover:text-pink-600 dark:hover:text-pink-400 transition p-2 rounded-lg hover:bg-purple-200/50"
            >
              {theme === 'light' ? <FaMoon size={20} /> : <FaSun size={20} />}
            </button>
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 text-purple-700 dark:text-purple-200 hover:text-pink-600 transition"
              >
                {currentUser?.photoURL ? (
                  <img src={currentUser.photoURL} alt="" className="w-8 h-8 rounded-full border-2 border-purple-300" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 flex items-center justify-center text-white font-semibold shadow-md">
                    {currentUser?.displayName?.[0] || 'U'}
                  </div>
                )}
                <span className="font-medium">{currentUser?.displayName || 'User'}</span>
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl py-2">
                  <Link
                    to="/profile"
                    onClick={() => setShowDropdown(false)}
                    className="block px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-gray-700 flex items-center gap-2"
                  >
                    <FaUser /> Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-gray-700 flex items-center gap-2"
                  >
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="md:hidden text-gray-600 text-2xl"
          >
            {showMobileMenu ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <nav className="md:hidden mt-4 space-y-2 pb-4">
            <NavLink to="/" onClick={() => setShowMobileMenu(false)} className="block py-2 text-gray-600 hover:text-orange-500">
              Home
            </NavLink>
            <NavLink to="/favorites" onClick={() => setShowMobileMenu(false)} className="block py-2 text-gray-600 hover:text-orange-500">
              Favorites
            </NavLink>
            <NavLink to="/meal-planner" onClick={() => setShowMobileMenu(false)} className="block py-2 text-gray-600 hover:text-orange-500">
              Meal Planner
            </NavLink>
            <NavLink to="/pantry" onClick={() => setShowMobileMenu(false)} className="block py-2 text-gray-600 hover:text-orange-500">
              Pantry
            </NavLink>
            <NavLink to="/shopping-list" onClick={() => setShowMobileMenu(false)} className="block py-2 text-gray-600 hover:text-orange-500">
              Shopping List
            </NavLink>
            <NavLink to="/challenges" onClick={() => setShowMobileMenu(false)} className="block py-2 text-gray-600 hover:text-orange-500">
              Challenges
            </NavLink>
            <NavLink to="/profile" onClick={() => setShowMobileMenu(false)} className="block py-2 text-gray-600 hover:text-orange-500">
              Profile
            </NavLink>
            <button onClick={() => { handleLogout(); setShowMobileMenu(false); }} className="block w-full text-left py-2 text-red-600">
              Logout
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
