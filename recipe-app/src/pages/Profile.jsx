import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  FaEdit, FaSave, FaTimes, FaTrophy, FaStar, FaFire, 
  FaUser, FaCog, FaBell, FaMoon, FaSun, FaDownload, 
  FaTrash, FaLock, FaGlobe, FaUtensils, FaHeart
} from 'react-icons/fa';

const Profile = () => {
  const { userProfile, updateUserProfile, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [formData, setFormData] = useState({
    displayName: userProfile?.displayName || '',
    dietaryPreferences: userProfile?.dietaryPreferences || [],
    allergies: userProfile?.allergies || [],
    healthGoals: userProfile?.healthGoals || [],
    cuisinePreferences: userProfile?.cuisinePreferences || [],
    skillLevel: userProfile?.skillLevel || 'beginner',
    calorieTarget: userProfile?.calorieTarget || 2000,
    flavorProfile: userProfile?.flavorProfile || 'balanced'
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('appSettings');
    return saved ? JSON.parse(saved) : {
      notifications: {
        mealReminders: true,
        cookingTimers: true,
        newRecipes: true,
        challenges: true,
        mealPlanUpdates: true
      },
      privacy: {
        shareActivity: false,
        showInLeaderboard: true,
        publicProfile: false
      },
      preferences: {
        measurementSystem: 'metric',
        language: 'en',
        defaultServings: 4,
        autoSaveRecipes: true
      }
    };
  });

  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings]);

  const dietaryOptions = [
    'Vegetarian', 'Vegan', 'Pescatarian', 'Keto', 'Paleo', 
    'Gluten-Free', 'Dairy-Free', 'Low-Carb', 'Low-Fat', 'Halal', 'Kosher'
  ];

  const healthGoalOptions = [
    'Weight Loss', 'Muscle Gain', 'Heart Health', 'Diabetes Management',
    'Energy Boost', 'Better Digestion', 'General Wellness'
  ];

  const cuisineOptions = [
    'Italian', 'Chinese', 'Indian', 'Mexican', 'Japanese', 'Thai',
    'French', 'Mediterranean', 'American', 'Korean', 'Middle Eastern'
  ];

  const flavorProfiles = [
    { value: 'mild', label: 'Mild & Simple', emoji: '🥛' },
    { value: 'balanced', label: 'Balanced', emoji: '⚖️' },
    { value: 'bold', label: 'Bold & Spicy', emoji: '🌶️' },
    { value: 'adventurous', label: 'Adventurous', emoji: '🌟' }
  ];

  const tabs = [
    { id: 'profile', label: 'Profile', icon: FaUser },
    { id: 'preferences', label: 'Preferences', icon: FaUtensils },
    { id: 'notifications', label: 'Notifications', icon: FaBell },
    { id: 'settings', label: 'Settings', icon: FaCog },
    { id: 'account', label: 'Account', icon: FaLock }
  ];

  const toggleArrayItem = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  const handleSave = async () => {
    await updateUserProfile(formData);
    setIsEditing(false);
    toast.success('Profile updated successfully!');
  };

  const handleCancel = () => {
    setFormData({
      displayName: userProfile?.displayName || '',
      dietaryPreferences: userProfile?.dietaryPreferences || [],
      allergies: userProfile?.allergies || [],
      healthGoals: userProfile?.healthGoals || [],
      cuisinePreferences: userProfile?.cuisinePreferences || [],
      skillLevel: userProfile?.skillLevel || 'beginner',
      calorieTarget: userProfile?.calorieTarget || 2000,
      flavorProfile: userProfile?.flavorProfile || 'balanced'
    });
    setIsEditing(false);
  };

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
    toast.success('Setting updated!');
  };

  const exportData = () => {
    const data = {
      profile: userProfile,
      settings: settings,
      favorites: JSON.parse(localStorage.getItem('favorites') || '[]'),
      mealPlans: JSON.parse(localStorage.getItem('mealPlans') || '{}'),
      shoppingList: JSON.parse(localStorage.getItem('shoppingList') || '[]'),
      pantry: JSON.parse(localStorage.getItem('pantryItems') || '[]'),
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recipe-app-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Data exported successfully!');
  };

  const handleDeleteAccount = async () => {
    try {
      // Clear all local storage
      localStorage.clear();
      await logout();
      navigate('/');
      toast.success('Account deleted successfully');
    } catch (error) {
      toast.error('Error deleting account');
    }
  };

  const resetAllData = () => {
    if (window.confirm('Are you sure? This will clear all your meal plans, shopping lists, and pantry items.')) {
      localStorage.removeItem('mealPlans');
      localStorage.removeItem('shoppingList');
      localStorage.removeItem('pantryItems');
      toast.success('All data cleared successfully');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header with Tab Navigation */}
      <div className="bg-white rounded-xl shadow-lg mb-6 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-4">
            {userProfile?.photoURL ? (
              <img src={userProfile.photoURL} alt="" className="w-16 h-16 rounded-full" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-orange-500 flex items-center justify-center text-white text-2xl font-bold">
                {userProfile?.displayName?.[0] || 'U'}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{userProfile?.displayName}</h1>
              <p className="text-gray-600">{userProfile?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-xl font-bold text-orange-500">Level {userProfile?.level || 1}</div>
              <div className="text-sm text-gray-600">Level</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-green-500">{userProfile?.points || 0}</div>
              <div className="text-sm text-gray-600">Points</div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b overflow-x-auto">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-orange-500 border-b-2 border-orange-500'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="text-lg" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar - Stats & Badges */}
        <div className="lg:col-span-1 space-y-6">
          {/* Activity Stats */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Activity Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 flex items-center gap-2">
                  <FaStar className="text-yellow-500" /> Recipes Tried
                </span>
                <span className="font-semibold">{userProfile?.recipesTried || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 flex items-center gap-2">
                  <FaFire className="text-red-500" /> Cooking Streak
                </span>
                <span className="font-semibold">{userProfile?.streak || 0} days</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 flex items-center gap-2">
                  <FaHeart className="text-pink-500" /> Total Favorites
                </span>
                <span className="font-semibold">{userProfile?.totalFavorites || 0}</span>
              </div>
            </div>
          </div>

          {/* Badges */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Badges Earned</h3>
            <div className="flex flex-wrap gap-2">
              {userProfile?.badges && userProfile.badges.length > 0 ? (
                userProfile.badges.map((badge, idx) => (
                  <div 
                    key={idx} 
                    className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white shadow-lg"
                    title={badge}
                  >
                    <FaTrophy />
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-sm">No badges yet. Start cooking!</p>
              )}
            </div>
          </div>

          {/* Member Since */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Member Since</h3>
            <p className="text-gray-900">
              {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              }) : 'N/A'}
            </p>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-2">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
                  >
                    <FaEdit /> Edit Profile
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                    >
                      <FaSave /> Save
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                    >
                      <FaTimes /> Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Display Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.displayName}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  ) : (
                    <p className="text-gray-900">{userProfile?.displayName}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <p className="text-gray-900">{userProfile?.email}</p>
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>

                {/* Skill Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cooking Skill Level</label>
                  {isEditing ? (
                    <select
                      value={formData.skillLevel}
                      onChange={(e) => setFormData({ ...formData, skillLevel: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="expert">Expert</option>
                    </select>
                  ) : (
                    <p className="text-gray-900 capitalize">{userProfile?.skillLevel}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Dietary & Cooking Preferences</h2>
              
              <div className="space-y-6">
                {/* Dietary Preferences */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Dietary Preferences</label>
                  <div className="flex flex-wrap gap-2">
                    {dietaryOptions.map(option => (
                      <button
                        key={option}
                        type="button"
                        disabled={!isEditing}
                        onClick={() => isEditing && toggleArrayItem('dietaryPreferences', option)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                          formData.dietaryPreferences.includes(option)
                            ? 'bg-orange-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        } ${!isEditing && 'cursor-default'}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Allergies */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Allergies & Restrictions</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.allergies.join(', ')}
                      onChange={(e) => setFormData({ ...formData, allergies: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                      placeholder="e.g., Peanuts, Shellfish, Soy"
                    />
                  ) : (
                    <p className="text-gray-900">{userProfile?.allergies?.join(', ') || 'None specified'}</p>
                  )}
                </div>

                {/* Health Goals */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Health Goals</label>
                  <div className="flex flex-wrap gap-2">
                    {healthGoalOptions.map(option => (
                      <button
                        key={option}
                        type="button"
                        disabled={!isEditing}
                        onClick={() => isEditing && toggleArrayItem('healthGoals', option)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                          formData.healthGoals.includes(option)
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        } ${!isEditing && 'cursor-default'}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cuisine Preferences */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Favorite Cuisines</label>
                  <div className="flex flex-wrap gap-2">
                    {cuisineOptions.map(option => (
                      <button
                        key={option}
                        type="button"
                        disabled={!isEditing}
                        onClick={() => isEditing && toggleArrayItem('cuisinePreferences', option)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                          formData.cuisinePreferences.includes(option)
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        } ${!isEditing && 'cursor-default'}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Calorie Target */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Calorie Target: {formData.calorieTarget} kcal
                  </label>
                  {isEditing ? (
                    <input
                      type="range"
                      min="1200"
                      max="4000"
                      step="100"
                      value={formData.calorieTarget}
                      onChange={(e) => setFormData({ ...formData, calorieTarget: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  ) : (
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-orange-500 h-2 rounded-full" 
                        style={{ width: `${((formData.calorieTarget - 1200) / 2800) * 100}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Flavor Profile */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Flavor Profile</label>
                  <div className="grid grid-cols-2 gap-3">
                    {flavorProfiles.map(profile => (
                      <button
                        key={profile.value}
                        type="button"
                        disabled={!isEditing}
                        onClick={() => isEditing && setFormData({ ...formData, flavorProfile: profile.value })}
                        className={`p-4 rounded-lg border-2 text-center transition ${
                          formData.flavorProfile === profile.value
                            ? 'border-orange-500 bg-orange-50'
                            : 'border-gray-200 hover:border-gray-300'
                        } ${!isEditing && 'cursor-default'}`}
                      >
                        <div className="text-3xl mb-2">{profile.emoji}</div>
                        <div className="font-medium text-gray-900">{profile.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-2 pt-4">
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                    >
                      <FaSave /> Save Preferences
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                    >
                      <FaTimes /> Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Notification Settings</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Meal Reminders</h3>
                    <p className="text-sm text-gray-600">Get reminded about planned meals</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.notifications.mealReminders}
                      onChange={(e) => updateSetting('notifications', 'mealReminders', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Cooking Timers</h3>
                    <p className="text-sm text-gray-600">Alerts when cooking timers complete</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.notifications.cookingTimers}
                      onChange={(e) => updateSetting('notifications', 'cookingTimers', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">New Recipes</h3>
                    <p className="text-sm text-gray-600">Notifications about new recipe suggestions</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.notifications.newRecipes}
                      onChange={(e) => updateSetting('notifications', 'newRecipes', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Challenges & Achievements</h3>
                    <p className="text-sm text-gray-600">Updates on challenges and new badges</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.notifications.challenges}
                      onChange={(e) => updateSetting('notifications', 'challenges', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Meal Plan Updates</h3>
                    <p className="text-sm text-gray-600">Notifications about your weekly meal plans</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.notifications.mealPlanUpdates}
                      onChange={(e) => updateSetting('notifications', 'mealPlanUpdates', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">App Settings</h2>
              
              <div className="space-y-6">
                {/* Theme */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {theme === 'dark' ? <FaMoon className="text-gray-700" /> : <FaSun className="text-orange-500" />}
                      <div>
                        <h3 className="font-medium text-gray-900">Theme</h3>
                        <p className="text-sm text-gray-600">Choose your preferred theme</p>
                      </div>
                    </div>
                    <button
                      onClick={toggleTheme}
                      className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
                    >
                      {theme === 'dark' ? 'Light' : 'Dark'} Mode
                    </button>
                  </div>
                </div>

                {/* Measurement System */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Measurement System
                  </label>
                  <select
                    value={settings.preferences.measurementSystem}
                    onChange={(e) => updateSetting('preferences', 'measurementSystem', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="metric">Metric (g, ml, °C)</option>
                    <option value="imperial">Imperial (oz, cups, °F)</option>
                  </select>
                </div>

                {/* Language */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    <FaGlobe className="inline mr-2" />
                    Language
                  </label>
                  <select
                    value={settings.preferences.language}
                    onChange={(e) => updateSetting('preferences', 'language', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                    <option value="it">Italiano</option>
                    <option value="pt">Português</option>
                  </select>
                </div>

                {/* Default Servings */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Default Servings: {settings.preferences.defaultServings}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="12"
                    value={settings.preferences.defaultServings}
                    onChange={(e) => updateSetting('preferences', 'defaultServings', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>

                {/* Auto-save */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Auto-save Recipes</h3>
                    <p className="text-sm text-gray-600">Automatically save viewed recipes to history</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.preferences.autoSaveRecipes}
                      onChange={(e) => updateSetting('preferences', 'autoSaveRecipes', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                  </label>
                </div>

                {/* Privacy Settings */}
                <div className="border-t pt-6 mt-6">
                  <h3 className="font-medium text-gray-900 mb-4">Privacy Settings</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">Share Activity</h4>
                        <p className="text-sm text-gray-600">Allow others to see your cooking activity</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.privacy.shareActivity}
                          onChange={(e) => updateSetting('privacy', 'shareActivity', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">Show in Leaderboard</h4>
                        <p className="text-sm text-gray-600">Appear in challenges leaderboard</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.privacy.showInLeaderboard}
                          onChange={(e) => updateSetting('privacy', 'showInLeaderboard', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">Public Profile</h4>
                        <p className="text-sm text-gray-600">Make your profile visible to others</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.privacy.publicProfile}
                          onChange={(e) => updateSetting('privacy', 'publicProfile', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Account Tab */}
          {activeTab === 'account' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Account Management</h2>
              
              <div className="space-y-6">
                {/* Export Data */}
                <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                        <FaDownload className="text-blue-600" />
                        Export Your Data
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Download a complete copy of your profile, favorites, meal plans, shopping lists, and pantry items.
                      </p>
                      <button
                        onClick={exportData}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                      >
                        Download Data
                      </button>
                    </div>
                  </div>
                </div>

                {/* Change Password */}
                <div className="p-6 bg-gray-50 border border-gray-200 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                    <FaLock className="text-gray-600" />
                    Change Password
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Update your password to keep your account secure.
                  </p>
                  <button
                    onClick={() => toast.info('Password change feature coming soon!')}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                  >
                    Change Password
                  </button>
                </div>

                {/* Clear Data */}
                <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                    <FaTrash className="text-yellow-600" />
                    Clear All Data
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Remove all meal plans, shopping lists, and pantry items. This will not delete your account.
                  </p>
                  <button
                    onClick={resetAllData}
                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
                  >
                    Clear Data
                  </button>
                </div>

                {/* Delete Account */}
                <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                    <FaTrash className="text-red-600" />
                    Delete Account
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                  {!showDeleteConfirm ? (
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                    >
                      Delete Account
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-red-700 font-medium">Are you absolutely sure?</p>
                      <div className="flex gap-2">
                        <button
                          onClick={handleDeleteAccount}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                        >
                          Yes, Delete My Account
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(false)}
                          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
