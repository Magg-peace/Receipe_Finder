import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FaUser, FaSignOutAlt, FaCalendar, FaTrophy, FaBars, FaTimes } from 'react-icons/fa';

const Header = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    setShowDropdown(false);
  };

  if (!currentUser) {
    return (
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/login" className="text-2xl font-bold text-orange-500">
            🍳 RecipeFinder
          </Link>
          <div className="flex gap-4">
            <Link to="/login" className="px-4 py-2 text-gray-700 hover:text-orange-500">Login</Link>
            <Link to="/signup" className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600">Sign Up</Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-orange-500 flex items-center gap-2">
            🍳 RecipeFinder
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <NavLink to="/" className={({ isActive }) => `text-gray-600 hover:text-orange-500 transition ${isActive ? 'font-semibold text-orange-500' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/favorites" className={({ isActive }) => `text-gray-600 hover:text-orange-500 transition ${isActive ? 'font-semibold text-orange-500' : ''}`}>
              Favorites
            </NavLink>
            <NavLink to="/meal-planner" className={({ isActive }) => `flex items-center gap-1 text-gray-600 hover:text-orange-500 transition ${isActive ? 'font-semibold text-orange-500' : ''}`}>
              <FaCalendar /> Meal Planner
            </NavLink>
            <NavLink to="/pantry" className={({ isActive }) => `text-gray-600 hover:text-orange-500 transition ${isActive ? 'font-semibold text-orange-500' : ''}`}>
              Pantry
            </NavLink>
            <NavLink to="/shopping-list" className={({ isActive }) => `text-gray-600 hover:text-orange-500 transition ${isActive ? 'font-semibold text-orange-500' : ''}`}>
              Shopping List
            </NavLink>
            <NavLink to="/challenges" className={({ isActive }) => `flex items-center gap-1 text-gray-600 hover:text-orange-500 transition ${isActive ? 'font-semibold text-orange-500' : ''}`}>
              <FaTrophy /> Challenges
            </NavLink>
          </nav>

          {/* User Menu */}
          <div className="hidden md:flex items-center gap-4">
            <div className="text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <span className="font-semibold">Level {userProfile?.level || 1}</span>
                <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-full text-xs font-semibold">
                  {userProfile?.points || 0} pts
                </span>
              </div>
            </div>
            
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 text-gray-700 hover:text-orange-500 transition"
              >
                {userProfile?.photoURL ? (
                  <img src={userProfile.photoURL} alt="" className="w-8 h-8 rounded-full" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-semibold">
                    {userProfile?.displayName?.[0] || 'U'}
                  </div>
                )}
                <span className="font-medium">{userProfile?.displayName || 'User'}</span>
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-2">
                  <Link
                    to="/profile"
                    onClick={() => setShowDropdown(false)}
                    className="block px-4 py-2 text-gray-700 hover:bg-orange-50 flex items-center gap-2"
                  >
                    <FaUser /> Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-orange-50 flex items-center gap-2"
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
