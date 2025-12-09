import React, { useState } from 'react';
import { useFavorites } from '../contexts/FavoritesContext';
import { useShoppingList } from '../contexts/ShoppingListContext';
import { useAuth } from '../contexts/AuthContext';
import RecipeCustomizer from './RecipeCustomizer';
import { FaHeart, FaRegHeart, FaShoppingCart, FaMagic } from 'react-icons/fa';
import { motion } from 'framer-motion';

const RecipeDetailsDisplay = ({ recipe }) => {
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  const { addItems } = useShoppingList();
  const { user } = useAuth();
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [customizedRecipe, setCustomizedRecipe] = useState(recipe);

  const isFavorite = favorites.some(fav => fav.id === recipe.id);

  // Get user preferences from localStorage
  const userPreferences = {
    dietaryPreference: localStorage.getItem('dietaryPreferences') || '',
    allergies: JSON.parse(localStorage.getItem('allergies') || '[]'),
    flavorProfile: localStorage.getItem('flavorProfile') || 'balanced'
  };

  const handleToggleFavorite = () => {
    if (isFavorite) {
      removeFavorite(recipe.id);
    } else {
      addFavorite(recipe);
    }
  };

  const handleAddIngredientsToList = () => {
    const itemsToAdd = customizedRecipe.ingredients.map(ing => ({ 
      name: ing.name || ing, 
      checked: false 
    }));
    addItems(itemsToAdd);
    alert('Ingredients added to your shopping list!');
  };

  const handleCustomize = (customized) => {
    setCustomizedRecipe(customized);
    setShowCustomizer(false);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Recipe Content */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="relative">
              <img 
                src={customizedRecipe.image} 
                alt={customizedRecipe.title} 
                className="w-full h-96 object-cover" 
              />
              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={handleToggleFavorite}
                  className="bg-white rounded-full p-3 shadow-lg hover:scale-110 transition"
                >
                  {isFavorite ? (
                    <FaHeart className="text-red-500 text-xl" />
                  ) : (
                    <FaRegHeart className="text-gray-600 text-xl" />
                  )}
                </button>
              </div>
            </div>

            <div className="p-8">
              <h1 className="text-4xl font-bold mb-4">{customizedRecipe.title}</h1>
              
              <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-6">
                {customizedRecipe.category && (
                  <span className="bg-orange-100 text-orange-700 px-4 py-1 rounded-full font-medium">
                    {customizedRecipe.category}
                  </span>
                )}
                {customizedRecipe.area && (
                  <span className="bg-blue-100 text-blue-700 px-4 py-1 rounded-full font-medium">
                    {customizedRecipe.area}
                  </span>
                )}
                {customizedRecipe.cookTime && (
                  <span className="flex items-center gap-2">
                    ⏱️ {customizedRecipe.cookTime} min
                  </span>
                )}
                {customizedRecipe.calories && (
                  <span className="flex items-center gap-2">
                    🔥 {customizedRecipe.calories} cal
                  </span>
                )}
              </div>

              <div className="flex gap-4 mb-8">
                <button
                  onClick={() => setShowCustomizer(!showCustomizer)}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition flex items-center gap-2"
                >
                  <FaMagic />
                  {showCustomizer ? 'Hide' : 'Customize Recipe'}
                </button>
                <button
                  onClick={handleAddIngredientsToList}
                  className="bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-600 transition flex items-center gap-2"
                >
                  <FaShoppingCart />
                  Add to Shopping List
                </button>
              </div>

              {/* Customization Notice */}
              {customizedRecipe.customizations && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-6"
                >
                  <h3 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
                    <FaMagic />
                    Recipe Customized!
                  </h3>
                  <ul className="text-sm text-purple-800 space-y-1">
                    {customizedRecipe.customizations.spiceLevel !== 'medium' && (
                      <li>• Adjusted to {customizedRecipe.customizations.spiceLevel} spice level</li>
                    )}
                    {customizedRecipe.customizations.saltLevel !== 'normal' && (
                      <li>• Modified for {customizedRecipe.customizations.saltLevel} sodium</li>
                    )}
                    {Object.keys(customizedRecipe.customizations.substitutions || {}).length > 0 && (
                      <li>
                        • {Object.keys(customizedRecipe.customizations.substitutions).length} ingredient
                        {Object.keys(customizedRecipe.customizations.substitutions).length > 1 ? 's' : ''} substituted
                      </li>
                    )}
                  </ul>
                </motion.div>
              )}

              {/* Ingredients Section */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  🥘 Ingredients
                </h2>
                <ul className="space-y-3">
                  {customizedRecipe.ingredients.map((ing, index) => {
                    const ingName = ing.name || ing;
                    const isSubstituted = customizedRecipe.customizations?.substitutions?.[ingName];
                    
                    return (
                      <li key={index} className={`flex items-center gap-3 p-3 rounded-lg ${
                        isSubstituted ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                      }`}>
                        <span className="text-2xl">•</span>
                        <div className="flex-1">
                          {isSubstituted && (
                            <div className="text-xs text-green-700 mb-1">
                              Originally: <span className="line-through">{ingName}</span>
                            </div>
                          )}
                          <span className={`font-semibold ${isSubstituted ? 'text-green-700' : ''}`}>
                            {ing.measure || ''} {isSubstituted ? isSubstituted.substitute : ingName}
                          </span>
                          {isSubstituted && (
                            <div className="text-xs text-green-600 mt-1">
                              {isSubstituted.notes}
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Instructions Section */}
              <div>
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  📝 Instructions
                </h2>
                <ol className="space-y-4">
                  {(Array.isArray(customizedRecipe.instructions) 
                    ? customizedRecipe.instructions 
                    : customizedRecipe.instructions.split('\n').filter(line => line.trim())
                  ).map((step, index) => (
                    <li key={index} className="flex gap-4">
                      <span className="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold">
                        {index + 1}
                      </span>
                      <p className="flex-1 pt-1 text-gray-700">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Video Tutorial */}
              {customizedRecipe.youtube && (
                <div className="mt-8">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    🎥 Video Tutorial
                  </h2>
                  <div className="aspect-w-16 aspect-h-9 rounded-xl overflow-hidden">
                    <iframe 
                      src={`https://www.youtube.com/embed/${customizedRecipe.youtube.split('v=')[1]}`}
                      frameBorder="0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                      allowFullScreen
                      className="w-full h-96 rounded-xl"
                    ></iframe>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Customizer */}
        <div className="lg:col-span-1">
          {showCustomizer && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <RecipeCustomizer
                recipe={recipe}
                userPreferences={userPreferences}
                onCustomize={handleCustomize}
              />
            </motion.div>
          )}

          {!showCustomizer && (
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
              <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowCustomizer(true)}
                  className="w-full bg-purple-100 text-purple-700 px-4 py-3 rounded-xl font-medium hover:bg-purple-200 transition"
                >
                  ✨ Customize Recipe
                </button>
                <button
                  onClick={handleAddIngredientsToList}
                  className="w-full bg-orange-100 text-orange-700 px-4 py-3 rounded-xl font-medium hover:bg-orange-200 transition"
                >
                  🛒 Add Ingredients
                </button>
                <button
                  onClick={handleToggleFavorite}
                  className="w-full bg-red-100 text-red-700 px-4 py-3 rounded-xl font-medium hover:bg-red-200 transition"
                >
                  {isFavorite ? '❤️ Remove Favorite' : '🤍 Save Favorite'}
                </button>
              </div>

              {/* Nutrition Info (if available) */}
              {customizedRecipe.calories && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="font-bold mb-3">Nutrition Info</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Calories</span>
                      <span className="font-semibold">{customizedRecipe.calories}</span>
                    </div>
                    {customizedRecipe.protein && (
                      <div className="flex justify-between">
                        <span>Protein</span>
                        <span className="font-semibold">{customizedRecipe.protein}g</span>
                      </div>
                    )}
                    {customizedRecipe.carbs && (
                      <div className="flex justify-between">
                        <span>Carbs</span>
                        <span className="font-semibold">{customizedRecipe.carbs}g</span>
                      </div>
                    )}
                    {customizedRecipe.fat && (
                      <div className="flex justify-between">
                        <span>Fat</span>
                        <span className="font-semibold">{customizedRecipe.fat}g</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeDetailsDisplay;
