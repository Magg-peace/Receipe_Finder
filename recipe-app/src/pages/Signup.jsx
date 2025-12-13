import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaGoogle, FaEnvelope, FaLock, FaUser, FaBirthdayCake } from 'react-icons/fa';

const Signup = () => {
  const navigate = useNavigate();
  const { signup, loginWithGoogle } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    ageGroup: 'adult',
    dietaryPreferences: [],
    allergies: [],
    healthGoals: [],
    cuisinePreferences: [],
    skillLevel: 'beginner',
    flavorProfile: { spice: 'medium', salt: 'medium', sweet: 'medium' }
  });

  // Load onboarding preferences if available
  useEffect(() => {
    const savedPreferences = localStorage.getItem('onboardingPreferences');
    if (savedPreferences) {
      const prefs = JSON.parse(savedPreferences);
      setFormData(prev => ({ ...prev, ...prefs }));
    }
  }, []);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Auto-detect age group based on age
    if (name === 'age') {
      const ageNum = parseInt(value);
      let group = 'adult';
      if (ageNum > 0 && ageNum <= 12) group = 'kids';
      else if (ageNum > 12 && ageNum <= 19) group = 'teens';
      else if (ageNum > 19 && ageNum <= 35) group = 'women'; // or can customize
      else if (ageNum > 35 && ageNum <= 60) group = 'adult';
      else if (ageNum > 60) group = 'senior';
      
      setFormData(prev => ({ ...prev, [name]: value, ageGroup: group }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const toggleArrayItem = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (step === 1) {
      if (!formData.displayName || !formData.email || !formData.password) {
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        return;
      }
      if (formData.password.length < 6) {
        return;
      }
      setStep(2);
      return;
    }

    setLoading(true);
    try {
      await signup(formData.email, formData.password, formData.displayName, {
        age: formData.age,
        ageGroup: formData.ageGroup,
        dietaryPreferences: formData.dietaryPreferences,
        allergies: formData.allergies,
        healthGoals: formData.healthGoals,
        cuisinePreferences: formData.cuisinePreferences,
        skillLevel: formData.skillLevel
      });
      navigate('/');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getAgeThemeColors = () => {
    const themes = {
      kids: { bg: 'from-pink-100 to-yellow-100', btn: 'from-pink-400 to-yellow-400', emoji: '🧒' },
      teens: { bg: 'from-purple-100 to-blue-100', btn: 'from-purple-400 to-blue-400', emoji: '👦' },
      women: { bg: 'from-pink-100 to-rose-100', btn: 'from-pink-400 to-rose-400', emoji: '👩' },
      adult: { bg: 'from-teal-100 to-green-100', btn: 'from-teal-400 to-green-400', emoji: '👨' },
      senior: { bg: 'from-blue-100 to-cyan-100', btn: 'from-blue-400 to-cyan-400', emoji: '👴' }
    };
    return themes[formData.ageGroup] || themes.adult;
  };

  const themeColors = getAgeThemeColors();

  return (
    <div className={`min-h-screen bg-gradient-to-br ${themeColors.bg} flex items-center justify-center py-12 px-4 transition-all duration-500`}>
      <div className="max-w-2xl w-full bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border-2 border-purple-200">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent mb-2">Create Account</h1>
          <p className="text-purple-700">Join the Recipe Finder community</p>
          {formData.age && (
            <div className="mt-4 inline-block bg-gradient-to-r from-pink-200 to-purple-200 px-6 py-2 rounded-full">
              <p className="text-sm font-semibold text-purple-900">
                {themeColors.emoji} Your Theme: <span className="capitalize">{formData.ageGroup}</span>
              </p>
            </div>
          )}
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all ${step >= 1 ? `bg-gradient-to-r ${themeColors.btn} text-white` : 'bg-gray-200'}`}>
              1
            </div>
            <div className={`w-24 h-1 transition-all ${step >= 2 ? `bg-gradient-to-r ${themeColors.btn}` : 'bg-gray-200'}`}></div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all ${step >= 2 ? `bg-gradient-to-r ${themeColors.btn} text-white` : 'bg-gray-200'}`}>
              2
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <div className="relative">
                  <FaUser className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="text"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <div className="relative">
                  <FaLock className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                    placeholder="••••••••"
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                <div className="relative">
                  <FaLock className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-purple-700 mb-2">🎂 Age (This customizes your theme!)</label>
                <div className="relative">
                  <FaBirthdayCake className="absolute left-3 top-3.5 text-purple-400" />
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                    placeholder="Your age"
                    min="1"
                    max="120"
                    required
                  />
                </div>
                {formData.age && (
                  <div className={`mt-3 p-3 bg-gradient-to-r ${themeColors.bg} rounded-lg border-2 border-purple-200`}>
                    <p className="text-sm font-semibold text-purple-900 flex items-center gap-2">
                      {themeColors.emoji} <span>Your personalized theme: <span className="capitalize">{formData.ageGroup}</span></span>
                    </p>
                    <p className="text-xs text-purple-700 mt-1">
                      {formData.ageGroup === 'kids' && '🎨 Bright & Playful colors'}
                      {formData.ageGroup === 'teens' && '💜 Cool Purple & Blue vibes'}
                      {formData.ageGroup === 'women' && '🌸 Soft Pink & Rose tones'}
                      {formData.ageGroup === 'adult' && '🌿 Fresh Teal & Green shades'}
                      {formData.ageGroup === 'senior' && '☁️ Calm Blue & Cyan palette'}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className={`w-full bg-gradient-to-r ${themeColors.btn} text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all transform hover:scale-105`}
              >
                Continue to Preferences →
              </button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignup}
                className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                <FaGoogle className="text-red-500" />
                Sign up with Google
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Dietary Preferences (Optional)</label>
                <div className="flex flex-wrap gap-2">
                  {dietaryOptions.map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggleArrayItem('dietaryPreferences', option)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                        formData.dietaryPreferences.includes(option)
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Health Goals (Optional)</label>
                <div className="flex flex-wrap gap-2">
                  {healthGoalOptions.map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggleArrayItem('healthGoals', option)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                        formData.healthGoals.includes(option)
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Favorite Cuisines (Optional)</label>
                <div className="flex flex-wrap gap-2">
                  {cuisineOptions.map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggleArrayItem('cuisinePreferences', option)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                        formData.cuisinePreferences.includes(option)
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cooking Skill Level</label>
                <select
                  name="skillLevel"
                  value={formData.skillLevel}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </select>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition disabled:opacity-50"
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </div>
            </div>
          )}
        </form>

        <p className="text-center text-gray-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-orange-500 font-semibold hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
