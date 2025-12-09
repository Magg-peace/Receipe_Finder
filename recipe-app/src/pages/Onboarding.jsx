import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight, FaArrowLeft, FaCheck } from 'react-icons/fa';

const Onboarding = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [preferences, setPreferences] = useState({
    dietaryPreferences: [],
    allergies: [],
    healthGoals: [],
    cuisinePreferences: [],
    skillLevel: 'beginner',
    flavorProfile: { spice: 'medium', salt: 'medium', sweet: 'medium' }
  });

  const steps = [
    {
      title: "Welcome to RecipeFinder! 👋",
      description: "Smart Cooking Starts Here",
      icon: "🍳",
      type: 'welcome',
      content: (
        <div className="text-center space-y-6">
          <div className="text-6xl mb-4">🍳</div>
          <h2 className="text-3xl font-bold text-orange-600">Smart Cooking Starts Here</h2>
          <p className="text-lg text-gray-600">Discover thousands of recipes tailored to your taste and dietary needs</p>
        </div>
      )
    },
    {
      title: "Search Recipes Easily",
      description: "Find exactly what you're looking for",
      icon: "🔍",
      type: 'feature',
      content: (
        <div className="text-center space-y-6">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-lg text-gray-600">Search by ingredients, cuisine, or dietary preferences with voice support</p>
        </div>
      )
    },
    {
      title: "Scan Ingredients",
      description: "Use your camera to identify ingredients",
      icon: "📸",
      type: 'feature',
      content: (
        <div className="text-center space-y-6">
          <div className="text-6xl mb-4">📸</div>
          <p className="text-lg text-gray-600">Scan barcodes or use AI to recognize ingredients from your pantry</p>
        </div>
      )
    },
    {
      title: "AI Meal Planner",
      description: "Smart weekly meal planning",
      icon: "📅",
      type: 'feature',
      content: (
        <div className="text-center space-y-6">
          <div className="text-6xl mb-4">📅</div>
          <p className="text-lg text-gray-600">Auto-generate meal plans based on your health goals and pantry items</p>
        </div>
      )
    },
    {
      title: "Smart Cooking Assistant",
      description: "Step-by-step voice guidance",
      icon: "🗣️",
      type: 'feature',
      content: (
        <div className="text-center space-y-6">
          <div className="text-6xl mb-4">🗣️</div>
          <p className="text-lg text-gray-600">Hands-free cooking mode with voice commands and timers</p>
        </div>
      )
    },
    {
      title: "What's your dietary preference?",
      description: "Select all that apply",
      icon: "🥗",
      content: (
        <DietaryPreferences 
          selected={preferences.dietaryPreferences}
          onChange={(items) => setPreferences({...preferences, dietaryPreferences: items})}
        />
      )
    },
    {
      title: "Any allergies or restrictions?",
      description: "We'll help you avoid these ingredients",
      icon: "⚠️",
      content: (
        <AllergiesInput 
          value={preferences.allergies}
          onChange={(items) => setPreferences({...preferences, allergies: items})}
        />
      )
    },
    {
      title: "What are your health goals?",
      description: "We'll suggest recipes accordingly",
      icon: "🎯",
      content: (
        <HealthGoals 
          selected={preferences.healthGoals}
          onChange={(items) => setPreferences({...preferences, healthGoals: items})}
        />
      )
    },
    {
      title: "Favorite cuisines?",
      description: "We'll show you more of what you love",
      icon: "🌍",
      content: (
        <CuisinePreferences 
          selected={preferences.cuisinePreferences}
          onChange={(items) => setPreferences({...preferences, cuisinePreferences: items})}
        />
      )
    },
    {
      title: "Your cooking skill level?",
      description: "This helps us recommend appropriate recipes",
      icon: "👨‍🍳",
      content: (
        <SkillLevel 
          value={preferences.skillLevel}
          onChange={(level) => setPreferences({...preferences, skillLevel: level})}
        />
      )
    },
    {
      title: "Flavor preferences?",
      description: "Customize your taste profile",
      icon: "🌶️",
      content: (
        <FlavorProfile 
          value={preferences.flavorProfile}
          onChange={(profile) => setPreferences({...preferences, flavorProfile: profile})}
        />
      )
    },
    {
      title: "Daily Calorie Target",
      description: "Set your daily calorie goal",
      icon: "🔥",
      content: (
        <CalorieTarget 
          value={preferences.calorieTarget || 2000}
          onChange={(target) => setPreferences({...preferences, calorieTarget: target})}
        />
      )
    },
    {
      title: "All Set! 🎉",
      description: "You're ready to start cooking amazing recipes",
      icon: "✨",
      type: 'complete',
      content: (
        <div className="text-center space-y-6">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-green-600">Your Profile is Ready!</h2>
          <div className="bg-orange-50 rounded-xl p-6 text-left">
            <h3 className="font-bold mb-3 text-orange-700">Your Preferences:</h3>
            <ul className="space-y-2 text-sm">
              {preferences.dietaryPreferences.length > 0 && (
                <li>🥗 Diet: {preferences.dietaryPreferences.join(', ')}</li>
              )}
              {preferences.allergies.length > 0 && (
                <li>⚠️ Allergies: {preferences.allergies.join(', ')}</li>
              )}
              {preferences.healthGoals.length > 0 && (
                <li>🎯 Goals: {preferences.healthGoals.join(', ')}</li>
              )}
              {preferences.calorieTarget && (
                <li>🔥 Daily Target: {preferences.calorieTarget} calories</li>
              )}
              <li>👨‍🍳 Skill: {preferences.skillLevel}</li>
            </ul>
          </div>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      localStorage.setItem('hasSeenOnboarding', 'true');
      localStorage.setItem('onboardingPreferences', JSON.stringify(preferences));
      navigate('/signup');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Step {currentStep + 1} of {steps.length}</span>
            <button onClick={handleSkip} className="text-sm text-orange-500 hover:underline">
              Skip
            </button>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-orange-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl shadow-xl p-8"
          >
            <div className="text-center mb-8">
              <div className="text-7xl mb-4">{steps[currentStep].icon}</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                {steps[currentStep].title}
              </h2>
              <p className="text-gray-600">{steps[currentStep].description}</p>
            </div>

            <div className="min-h-[300px]">
              {steps[currentStep].content}
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center mt-8">
              <button
                onClick={handleBack}
                disabled={currentStep === 0}
                className="flex items-center gap-2 px-6 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaArrowLeft /> Back
              </button>
              
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-semibold"
              >
                {currentStep === steps.length - 1 ? (
                  <>Get Started <FaCheck /></>
                ) : (
                  <>Next <FaArrowRight /></>
                )}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// Sub-components
const DietaryPreferences = ({ selected, onChange }) => {
  const options = [
    'Vegetarian', 'Vegan', 'Pescatarian', 'Keto', 'Paleo',
    'Gluten-Free', 'Dairy-Free', 'Low-Carb', 'Low-Fat', 'Halal', 'Kosher'
  ];

  const toggle = (option) => {
    if (selected.includes(option)) {
      onChange(selected.filter(item => item !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {options.map(option => (
        <button
          key={option}
          onClick={() => toggle(option)}
          className={`px-4 py-3 rounded-lg font-medium transition ${
            selected.includes(option)
              ? 'bg-orange-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
};

const AllergiesInput = ({ value, onChange }) => {
  const [input, setInput] = useState('');

  const addAllergy = () => {
    if (input.trim() && !value.includes(input.trim())) {
      onChange([...value, input.trim()]);
      setInput('');
    }
  };

  const removeAllergy = (allergy) => {
    onChange(value.filter(item => item !== allergy));
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addAllergy()}
          placeholder="Enter an allergy (e.g., Peanuts)"
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
        />
        <button
          onClick={addAllergy}
          className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
        >
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {value.map((allergy, idx) => (
          <span
            key={idx}
            className="px-4 py-2 bg-red-100 text-red-700 rounded-full flex items-center gap-2"
          >
            {allergy}
            <button onClick={() => removeAllergy(allergy)} className="text-red-500 hover:text-red-700">
              ×
            </button>
          </span>
        ))}
      </div>
      {value.length === 0 && (
        <p className="text-gray-400 text-sm mt-2">No allergies added. Click "Add" to include any.</p>
      )}
    </div>
  );
};

const HealthGoals = ({ selected, onChange }) => {
  const options = [
    'Weight Loss', 'Muscle Gain', 'Heart Health', 'Diabetes Management',
    'Energy Boost', 'Better Digestion', 'General Wellness', 'Athletic Performance'
  ];

  const toggle = (option) => {
    if (selected.includes(option)) {
      onChange(selected.filter(item => item !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map(option => (
        <button
          key={option}
          onClick={() => toggle(option)}
          className={`px-4 py-3 rounded-lg font-medium transition ${
            selected.includes(option)
              ? 'bg-green-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
};

const CuisinePreferences = ({ selected, onChange }) => {
  const options = [
    'Italian', 'Chinese', 'Indian', 'Mexican', 'Japanese', 'Thai',
    'French', 'Mediterranean', 'American', 'Korean', 'Middle Eastern', 'Caribbean'
  ];

  const toggle = (option) => {
    if (selected.includes(option)) {
      onChange(selected.filter(item => item !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {options.map(option => (
        <button
          key={option}
          onClick={() => toggle(option)}
          className={`px-4 py-3 rounded-lg font-medium transition ${
            selected.includes(option)
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
};

const SkillLevel = ({ value, onChange }) => {
  const levels = [
    { value: 'beginner', label: 'Beginner', desc: 'Just starting out', icon: '🌱' },
    { value: 'intermediate', label: 'Intermediate', desc: 'Comfortable cooking', icon: '👨‍🍳' },
    { value: 'advanced', label: 'Advanced', desc: 'Experienced cook', icon: '⭐' },
    { value: 'expert', label: 'Expert', desc: 'Master chef', icon: '👑' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {levels.map(level => (
        <button
          key={level.value}
          onClick={() => onChange(level.value)}
          className={`p-6 rounded-xl border-2 transition ${
            value === level.value
              ? 'border-orange-500 bg-orange-50'
              : 'border-gray-200 hover:border-orange-300'
          }`}
        >
          <div className="text-4xl mb-2">{level.icon}</div>
          <div className="font-bold text-gray-900">{level.label}</div>
          <div className="text-sm text-gray-600">{level.desc}</div>
        </button>
      ))}
    </div>
  );
};

const FlavorProfile = ({ value, onChange }) => {
  const updateProfile = (key, val) => {
    onChange({ ...value, [key]: val });
  };

  return (
    <div className="space-y-6">
      {/* Spice Level */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Spice Level</label>
        <div className="flex gap-2">
          {['mild', 'medium', 'spicy', 'very spicy'].map(level => (
            <button
              key={level}
              onClick={() => updateProfile('spice', level)}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition capitalize ${
                value.spice === level
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Salt Preference */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Salt Preference</label>
        <div className="flex gap-2">
          {['low', 'medium', 'high'].map(level => (
            <button
              key={level}
              onClick={() => updateProfile('salt', level)}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition capitalize ${
                value.salt === level
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Sweetness Preference */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Sweetness Preference</label>
        <div className="flex gap-2">
          {['low', 'medium', 'high'].map(level => (
            <button
              key={level}
              onClick={() => updateProfile('sweet', level)}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition capitalize ${
                value.sweet === level
                  ? 'bg-pink-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const CalorieTarget = ({ value, onChange }) => {
  const presets = [
    { value: 1500, label: 'Weight Loss', desc: '1500 cal/day', icon: '📉' },
    { value: 2000, label: 'Maintenance', desc: '2000 cal/day', icon: '⚖️' },
    { value: 2500, label: 'Muscle Gain', desc: '2500 cal/day', icon: '💪' },
    { value: 3000, label: 'Athletic', desc: '3000 cal/day', icon: '🏃' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {presets.map(preset => (
          <button
            key={preset.value}
            onClick={() => onChange(preset.value)}
            className={`p-6 rounded-xl border-2 transition ${
              value === preset.value
                ? 'border-orange-500 bg-orange-50'
                : 'border-gray-200 hover:border-orange-300'
            }`}
          >
            <div className="text-4xl mb-2">{preset.icon}</div>
            <div className="font-bold text-gray-900">{preset.label}</div>
            <div className="text-sm text-gray-600">{preset.desc}</div>
          </button>
        ))}
      </div>
      
      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Or set custom target
        </label>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value) || 2000)}
          min="1000"
          max="5000"
          step="100"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
        />
      </div>
    </div>
  );
};

export default Onboarding;
