import React, { useState, useEffect } from 'react';
import { FaExchangeAlt, FaLeaf, FaFire, FaSalt, FaInfoCircle } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { getSubstitutions, getSubstitutionsForDiet } from '../services/substitutions';

const RecipeCustomizer = ({ recipe, userPreferences, onCustomize }) => {
  const [customizations, setCustomizations] = useState({
    spiceLevel: 'medium',
    saltLevel: 'normal',
    substitutions: {}
  });
  const [showSubstitutions, setShowSubstitutions] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState(null);

  const spiceLevels = [
    { value: 'mild', label: 'Mild', icon: '🌶️', multiplier: 0.5 },
    { value: 'medium', label: 'Medium', icon: '🌶️🌶️', multiplier: 1 },
    { value: 'hot', label: 'Hot', icon: '🌶️🌶️🌶️', multiplier: 1.5 },
    { value: 'extra-hot', label: 'Extra Hot', icon: '🔥🔥🔥', multiplier: 2 }
  ];

  const saltLevels = [
    { value: 'low', label: 'Low Sodium', multiplier: 0.5 },
    { value: 'normal', label: 'Normal', multiplier: 1 },
    { value: 'high', label: 'Extra Seasoned', multiplier: 1.3 }
  ];

  // Auto-detect substitution opportunities
  useEffect(() => {
    if (!recipe.ingredients || !userPreferences) return;

    const autoSubs = {};
    recipe.ingredients.forEach(ingredient => {
      const ingredientName = ingredient.name || ingredient;
      
      // Check for dietary preferences
      if (userPreferences.dietaryPreference) {
        const subs = getSubstitutionsForDiet(ingredientName, userPreferences.dietaryPreference);
        if (subs && subs.length > 0) {
          autoSubs[ingredientName] = subs[0];
        }
      }

      // Check for allergies
      if (userPreferences.allergies) {
        userPreferences.allergies.forEach(allergen => {
          if (ingredientName.toLowerCase().includes(allergen.toLowerCase())) {
            const subs = getSubstitutions(ingredientName);
            if (subs && subs.length > 0) {
              autoSubs[ingredientName] = subs[0];
            }
          }
        });
      }
    });

    setCustomizations(prev => ({
      ...prev,
      substitutions: autoSubs
    }));
  }, [recipe, userPreferences]);

  const handleSpiceLevelChange = (level) => {
    setCustomizations(prev => ({ ...prev, spiceLevel: level }));
  };

  const handleSaltLevelChange = (level) => {
    setCustomizations(prev => ({ ...prev, saltLevel: level }));
  };

  const handleSubstitutionSelect = (ingredient, substitution) => {
    setCustomizations(prev => ({
      ...prev,
      substitutions: {
        ...prev.substitutions,
        [ingredient]: substitution
      }
    }));
    setSelectedIngredient(null);
  };

  const removeSubstitution = (ingredient) => {
    setCustomizations(prev => {
      const newSubs = { ...prev.substitutions };
      delete newSubs[ingredient];
      return { ...prev, substitutions: newSubs };
    });
  };

  const getCustomizedInstructions = () => {
    if (!recipe.instructions) return [];

    const spiceMultiplier = spiceLevels.find(s => s.value === customizations.spiceLevel)?.multiplier || 1;
    const saltMultiplier = saltLevels.find(s => s.value === customizations.saltLevel)?.multiplier || 1;

    return recipe.instructions.map(step => {
      let customized = step;

      // Adjust spice measurements
      if (customized.toLowerCase().includes('chili') || customized.toLowerCase().includes('pepper')) {
        if (spiceMultiplier !== 1) {
          customized += ` (Adjusted to ${customizations.spiceLevel} spice level)`;
        }
      }

      // Adjust salt measurements
      if (customized.toLowerCase().includes('salt')) {
        if (saltMultiplier !== 1) {
          customized += ` (Adjusted to ${customizations.saltLevel} sodium)`;
        }
      }

      // Apply substitutions
      Object.entries(customizations.substitutions).forEach(([original, sub]) => {
        const regex = new RegExp(original, 'gi');
        if (regex.test(customized)) {
          customized = customized.replace(regex, `${sub.substitute} (substituted)`);
        }
      });

      return customized;
    });
  };

  const applyCustomizations = () => {
    const customizedRecipe = {
      ...recipe,
      instructions: getCustomizedInstructions(),
      customizations: customizations
    };
    onCustomize(customizedRecipe);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <FaExchangeAlt className="text-orange-500" />
        Customize Your Recipe
      </h2>

      {/* Spice Level */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <FaFire className="text-orange-500" />
          Spice Level
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {spiceLevels.map(level => (
            <button
              key={level.value}
              onClick={() => handleSpiceLevelChange(level.value)}
              className={`p-4 rounded-xl border-2 transition ${
                customizations.spiceLevel === level.value
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-gray-200 hover:border-orange-300'
              }`}
            >
              <div className="text-2xl mb-2">{level.icon}</div>
              <div className="font-medium text-sm">{level.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Salt Level */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <FaSalt className="text-blue-500" />
          Sodium Level
        </label>
        <div className="grid grid-cols-3 gap-3">
          {saltLevels.map(level => (
            <button
              key={level.value}
              onClick={() => handleSaltLevelChange(level.value)}
              className={`p-4 rounded-xl border-2 transition ${
                customizations.saltLevel === level.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="font-medium">{level.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Ingredient Substitutions */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <FaLeaf className="text-green-500" />
            Ingredient Substitutions
          </label>
          <button
            onClick={() => setShowSubstitutions(!showSubstitutions)}
            className="text-sm text-orange-500 hover:text-orange-600"
          >
            {showSubstitutions ? 'Hide' : 'Show'} Options
          </button>
        </div>

        {/* Active Substitutions */}
        {Object.keys(customizations.substitutions).length > 0 && (
          <div className="mb-4 space-y-2">
            {Object.entries(customizations.substitutions).map(([original, sub]) => (
              <div key={original} className="bg-green-50 border border-green-200 rounded-lg p-3 flex justify-between items-center">
                <div>
                  <span className="font-medium line-through text-gray-500">{original}</span>
                  <span className="mx-2">→</span>
                  <span className="font-medium text-green-700">{sub.substitute}</span>
                  <div className="text-xs text-gray-600 mt-1">{sub.notes}</div>
                </div>
                <button
                  onClick={() => removeSubstitution(original)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Substitution Browser */}
        <AnimatePresence>
          {showSubstitutions && recipe.ingredients && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-2"
            >
              {recipe.ingredients.map((ingredient, idx) => {
                const ingredientName = ingredient.name || ingredient;
                const subs = userPreferences?.dietaryPreference
                  ? getSubstitutionsForDiet(ingredientName, userPreferences.dietaryPreference)
                  : getSubstitutions(ingredientName);

                if (!subs || subs.length === 0) return null;

                return (
                  <div key={idx} className="border border-gray-200 rounded-lg p-3">
                    <button
                      onClick={() => setSelectedIngredient(selectedIngredient === ingredientName ? null : ingredientName)}
                      className="w-full flex justify-between items-center"
                    >
                      <span className="font-medium">{ingredientName}</span>
                      <FaInfoCircle className="text-gray-400" />
                    </button>

                    <AnimatePresence>
                      {selectedIngredient === ingredientName && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="mt-3 space-y-2"
                        >
                          {subs.map((sub, subIdx) => (
                            <button
                              key={subIdx}
                              onClick={() => handleSubstitutionSelect(ingredientName, sub)}
                              className="w-full text-left p-3 rounded-lg bg-gray-50 hover:bg-green-50 border border-transparent hover:border-green-300 transition"
                            >
                              <div className="font-medium text-green-700">{sub.substitute}</div>
                              <div className="text-sm text-gray-600">{sub.ratio}</div>
                              <div className="text-xs text-gray-500 mt-1">{sub.notes}</div>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Apply Button */}
      <button
        onClick={applyCustomizations}
        className="w-full bg-orange-500 text-white py-4 rounded-xl font-semibold hover:bg-orange-600 transition"
      >
        Apply Customizations
      </button>

      {/* Summary */}
      {(customizations.spiceLevel !== 'medium' || customizations.saltLevel !== 'normal' || Object.keys(customizations.substitutions).length > 0) && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Customization Summary:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            {customizations.spiceLevel !== 'medium' && (
              <li>• Spice level: {customizations.spiceLevel}</li>
            )}
            {customizations.saltLevel !== 'normal' && (
              <li>• Sodium level: {customizations.saltLevel}</li>
            )}
            {Object.keys(customizations.substitutions).length > 0 && (
              <li>• {Object.keys(customizations.substitutions).length} ingredient substitutions</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default RecipeCustomizer;
