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
      description: "Let's personalize your cooking experience",
      icon: "🍳",
      content: null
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
      title: "All Set! 🎉",
      description: "You're ready to start cooking amazing recipes",
      icon: "✨",
      content: null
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

export default Onboarding;
