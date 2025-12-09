import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FaEdit, FaSave, FaTimes, FaTrophy, FaStar, FaFire } from 'react-icons/fa';

const Profile = () => {
  const { userProfile, updateUserProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: userProfile?.displayName || '',
    dietaryPreferences: userProfile?.dietaryPreferences || [],
    allergies: userProfile?.allergies || [],
    healthGoals: userProfile?.healthGoals || [],
    cuisinePreferences: userProfile?.cuisinePreferences || [],
    skillLevel: userProfile?.skillLevel || 'beginner'
  });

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
  };

  const handleCancel = () => {
    setFormData({
      displayName: userProfile?.displayName || '',
      dietaryPreferences: userProfile?.dietaryPreferences || [],
      allergies: userProfile?.allergies || [],
      healthGoals: userProfile?.healthGoals || [],
      cuisinePreferences: userProfile?.cuisinePreferences || [],
      skillLevel: userProfile?.skillLevel || 'beginner'
    });
    setIsEditing(false);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-center">
              {userProfile?.photoURL ? (
                <img src={userProfile.photoURL} alt="" className="w-32 h-32 rounded-full mx-auto mb-4" />
              ) : (
                <div className="w-32 h-32 rounded-full bg-orange-500 flex items-center justify-center text-white text-4xl font-bold mx-auto mb-4">
                  {userProfile?.displayName?.[0] || 'U'}
                </div>
              )}
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{userProfile?.displayName}</h2>
              <p className="text-gray-600 mb-4">{userProfile?.email}</p>
              
              <div className="flex justify-center gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-500">Level {userProfile?.level || 1}</div>
                  <div className="text-sm text-gray-600">Level</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">{userProfile?.points || 0}</div>
                  <div className="text-sm text-gray-600">Points</div>
                </div>
              </div>

              {/* Badges */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Badges Earned</h3>
                <div className="flex flex-wrap justify-center gap-2">
                  {userProfile?.badges && userProfile.badges.length > 0 ? (
                    userProfile.badges.map((badge, idx) => (
                      <div key={idx} className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white shadow-lg">
                        <FaTrophy />
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 text-sm">No badges yet. Start cooking!</p>
                  )}
                </div>
              </div>

              {/* Member Since */}
              <div className="mt-6 text-sm text-gray-600">
                Member since {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString() : 'N/A'}
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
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
                <span className="text-gray-600">Total Favorites</span>
                <span className="font-semibold">{userProfile?.totalFavorites || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
