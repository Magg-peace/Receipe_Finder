import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../contexts/FavoritesContext';
import { useShoppingList } from '../contexts/ShoppingListContext';
import { useAuth } from '../contexts/AuthContext';
import { FaHeart, FaRegHeart, FaShoppingCart, FaStar, FaRegStar, FaExclamationTriangle, FaExchangeAlt, FaPlay, FaUtensils } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const RecipeDetailsDisplay = ({ recipe }) => {
  const navigate = useNavigate();
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  const { addItems } = useShoppingList();
  const { user } = useAuth();

  const [userRating, setUserRating] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState([]);
  const [allergenWarnings, setAllergenWarnings] = useState([]);
  const [showSubstitutions, setShowSubstitutions] = useState(false);

  const isFavorite = favorites.some(fav => fav.id === recipe.id);

  // Get user preferences from localStorage
  const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
  const userAllergies = userProfile.allergies || [];

  // Check for allergens in recipe
  useEffect(() => {
    if (userAllergies.length > 0 && recipe.ingredients) {
      const foundAllergens = [];
      recipe.ingredients.forEach(ing => {
        const ingName = (ing.name || ing).toLowerCase();
        userAllergies.forEach(allergen => {
          if (ingName.includes(allergen.toLowerCase())) {
            foundAllergens.push({ ingredient: ing.name || ing, allergen });
          }
        });
      });
      setAllergenWarnings(foundAllergens);
    }
  }, [recipe, userAllergies]);

  // Load ratings and comments from localStorage
  useEffect(() => {
    const savedRatings = JSON.parse(localStorage.getItem('recipeRatings') || '{}');
    const savedComments = JSON.parse(localStorage.getItem('recipeComments') || '{}');
    
    if (savedRatings[recipe.id]) {
      setUserRating(savedRatings[recipe.id]);
    }
    
    if (savedComments[recipe.id]) {
      setComments(savedComments[recipe.id]);
    }
  }, [recipe.id]);

  // Ingredient substitutions database
  const substitutions = {
    'butter': ['margarine', 'coconut oil', 'olive oil'],
    'milk': ['almond milk', 'soy milk', 'oat milk', 'coconut milk'],
    'eggs': ['flax eggs (1 tbsp flax + 3 tbsp water)', 'chia eggs', 'applesauce (1/4 cup)'],
    'sugar': ['honey', 'maple syrup', 'stevia', 'agave nectar'],
    'flour': ['almond flour', 'coconut flour', 'oat flour', 'gluten-free flour'],
    'cream': ['coconut cream', 'cashew cream', 'greek yogurt'],
    'soy sauce': ['tamari', 'coconut aminos', 'worcestershire sauce'],
    'cheese': ['nutritional yeast', 'cashew cheese', 'vegan cheese'],
    'chicken': ['tofu', 'tempeh', 'seitan', 'mushrooms'],
    'beef': ['portobello mushrooms', 'lentils', 'black beans', 'beyond meat']
  };

  const handleToggleFavorite = () => {
    if (isFavorite) {
      removeFavorite(recipe.id);
    } else {
      addFavorite(recipe);
    }
  };

  const handleAddIngredientsToList = () => {
    const itemsToAdd = recipe.ingredients.map(ing => ({ 
      name: ing.name || ing, 
      checked: false 
    }));
    addItems(itemsToAdd);
    alert('Ingredients added to your shopping list!');
  };

  const handleRating = (rating) => {
    setUserRating(rating);
    const savedRatings = JSON.parse(localStorage.getItem('recipeRatings') || '{}');
    savedRatings[recipe.id] = rating;
    localStorage.setItem('recipeRatings', JSON.stringify(savedRatings));
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      const comment = {
        id: Date.now(),
        user: user?.name || 'Anonymous',
        text: newComment,
        date: new Date().toLocaleDateString(),
        rating: userRating
      };
      
      const updatedComments = [comment, ...comments];
      setComments(updatedComments);
      
      const savedComments = JSON.parse(localStorage.getItem('recipeComments') || '{}');
      savedComments[recipe.id] = updatedComments;
      localStorage.setItem('recipeComments', JSON.stringify(savedComments));
      
      setNewComment('');
    }
  };

  const getSubstitutionsFor = (ingredient) => {
    const ingName = (ingredient.name || ingredient).toLowerCase();
    for (const [key, subs] of Object.entries(substitutions)) {
      if (ingName.includes(key)) {
        return subs;
      }
    }
    return null;
  };

  const averageRating = comments.length > 0 
    ? (comments.reduce((sum, c) => sum + (c.rating || 0), 0) / comments.length).toFixed(1)
    : userRating || 0;

  const startCookingMode = () => {
    navigate('/cooking-mode', { state: { recipe } });
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Allergen Warning Banner */}
      <AnimatePresence>
        {allergenWarnings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 bg-red-50 dark:bg-red-900/30 border-2 border-red-300 dark:border-red-700 rounded-2xl p-6"
          >
            <div className="flex items-start gap-4">
              <FaExclamationTriangle className="text-red-500 dark:text-red-400 text-3xl flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-red-700 dark:text-red-400 mb-2">⚠️ Allergen Alert!</h3>
                <p className="text-red-600 dark:text-red-300 mb-3">
                  This recipe contains ingredients you're allergic to:
                </p>
                <ul className="space-y-2">
                  {allergenWarnings.map((warning, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-red-700 dark:text-red-300">
                      <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      <strong>{warning.ingredient}</strong> - contains <strong>{warning.allergen}</strong>
                    </li>
                  ))}
                </ul>
                <p className="text-red-500 dark:text-red-400 text-sm mt-3 font-medium">
                  Please review the recipe carefully and consider substitutions before cooking.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Recipe Content */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
            <div className="relative">
              <img 
                src={recipe.image} 
                alt={recipe.title} 
                className="w-full h-96 object-cover" 
              />
              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={handleToggleFavorite}
                  className="bg-white dark:bg-gray-800 rounded-full p-3 shadow-lg hover:scale-110 transition"
                >
                  {isFavorite ? (
                    <FaHeart className="text-red-500 text-xl" />
                  ) : (
                    <FaRegHeart className="text-gray-600 dark:text-gray-400 text-xl" />
                  )}
                </button>
              </div>
            </div>

            <div className="p-8">
              <div className="flex justify-between items-start mb-4">
                <h1 className="text-4xl font-bold dark:text-white">{recipe.title}</h1>
                {recipe.youtube && (
                  <a
                    href={recipe.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-full hover:bg-red-700 transition"
                  >
                    <FaPlay /> Watch
                  </a>
                )}
              </div>

              {/* Rating Display */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleRating(star)}
                      className="text-2xl transition hover:scale-110"
                    >
                      {star <= userRating ? (
                        <FaStar className="text-yellow-400" />
                      ) : (
                        <FaRegStar className="text-gray-300 dark:text-gray-600" />
                      )}
                    </button>
                  ))}
                </div>
                <span className="text-gray-600 dark:text-gray-400 font-medium">
                  {averageRating > 0 ? `${averageRating}/5` : 'Rate this recipe'}
                </span>
                {comments.length > 0 && (
                  <span className="text-sm text-gray-500 dark:text-gray-500">
                    ({comments.length} {comments.length === 1 ? 'review' : 'reviews'})
                  </span>
                )}
              </div>
              
              <div className="flex flex-wrap items-center gap-4 text-gray-600 dark:text-gray-400 mb-6">
                {recipe.category && (
                  <span className="bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 px-4 py-1 rounded-full font-medium">
                    {recipe.category}
                  </span>
                )}
                {recipe.area && (
                  <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-4 py-1 rounded-full font-medium">
                    {recipe.area}
                  </span>
                )}
                {recipe.cookTime && (
                  <span className="flex items-center gap-2">
                    ⏱️ {recipe.cookTime} min
                  </span>
                )}
                {recipe.calories && (
                  <span className="flex items-center gap-2">
                    🔥 {recipe.calories} cal
                  </span>
                )}
              </div>

              <div className="flex gap-4 mb-8">
                <button
                  onClick={startCookingMode}
                  className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-green-600 hover:to-green-700 transition flex items-center gap-3 shadow-lg"
                >
                  <FaUtensils className="text-xl" />
                  Start Cooking Mode
                </button>
                <button
                  onClick={handleAddIngredientsToList}
                  className="bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-600 transition flex items-center gap-2"
                >
                  <FaShoppingCart />
                  Add to Shopping List
                </button>
                <button
                  onClick={() => setShowSubstitutions(!showSubstitutions)}
                  className="bg-blue-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-600 transition flex items-center gap-2"
                >
                  <FaExchangeAlt />
                  {showSubstitutions ? 'Hide' : 'Show'} Substitutions
                </button>
              </div>

              {/* Ingredients Section */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 dark:text-white">
                  🥘 Ingredients
                </h2>
                <ul className="space-y-3">
                  {recipe.ingredients.map((ing, index) => {
                    const ingName = ing.name || ing;
                    const isAllergen = allergenWarnings.some(w => w.ingredient === ingName);
                    const subs = showSubstitutions ? getSubstitutionsFor(ing) : null;
                    
                    return (
                      <li key={index}>
                        <div className={`flex items-center gap-3 p-3 rounded-lg ${
                          isAllergen 
                            ? 'bg-red-100 dark:bg-red-900/30 border-2 border-red-300 dark:border-red-700' 
                            : 'bg-gray-50 dark:bg-gray-700'
                        }`}>
                          <span className="text-2xl">•</span>
                          <div className="flex-1">
                            <span className={`font-semibold ${isAllergen ? 'text-red-700 dark:text-red-400' : 'dark:text-white'}`}>
                              {ing.measure || ''} {ingName}
                            </span>
                            {isAllergen && (
                              <span className="ml-2 text-red-500">
                                <FaExclamationTriangle className="inline" /> Allergen
                              </span>
                            )}
                          </div>
                        </div>
                        {subs && (
                          <div className="ml-8 mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
                              💡 Substitutions:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {subs.map((sub, idx) => (
                                <span key={idx} className="text-xs bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 px-2 py-1 rounded-full">
                                  {sub}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Instructions Section */}
              <div>
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 dark:text-white">
                  📝 Instructions
                </h2>
                <ol className="space-y-4">
                  {(Array.isArray(recipe.instructions) 
                    ? recipe.instructions 
                    : recipe.instructions.split('\n').filter(line => line.trim())
                  ).map((step, index) => (
                    <li key={index} className="flex gap-4">
                      <span className="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold">
                        {index + 1}
                      </span>
                      <p className="flex-1 pt-1 text-gray-700 dark:text-gray-300">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Video Tutorial */}
              {recipe.youtube && (
                <div className="mt-8">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 dark:text-white">
                    🎥 Video Tutorial
                  </h2>
                  <div className="aspect-w-16 aspect-h-9 rounded-xl overflow-hidden">
                    <iframe 
                      src={`https://www.youtube.com/embed/${recipe.youtube.split('v=')[1]}`}
                      frameBorder="0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                      allowFullScreen
                      className="w-full h-96 rounded-xl"
                    ></iframe>
                  </div>
                </div>
              )}

              {/* Reviews & Comments Section */}
              <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold dark:text-white">
                    💬 Reviews ({comments.length})
                  </h2>
                  <button
                    onClick={() => setShowComments(!showComments)}
                    className="text-orange-500 hover:text-orange-600 font-medium"
                  >
                    {showComments ? 'Hide' : 'Show'} Comments
                  </button>
                </div>

                <AnimatePresence>
                  {showComments && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      {/* Add Comment */}
                      <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 mb-6">
                        <h3 className="font-bold mb-3 dark:text-white">Leave a Review</h3>
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Share your experience with this recipe..."
                          className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                          rows="3"
                        />
                        <div className="flex justify-between items-center mt-3">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Your rating:</span>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  onClick={() => handleRating(star)}
                                  className="text-lg"
                                >
                                  {star <= userRating ? (
                                    <FaStar className="text-yellow-400" />
                                  ) : (
                                    <FaRegStar className="text-gray-300 dark:text-gray-600" />
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                          <button
                            onClick={handleAddComment}
                            disabled={!newComment.trim()}
                            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Post Review
                          </button>
                        </div>
                      </div>

                      {/* Comments List */}
                      <div className="space-y-4">
                        {comments.length === 0 ? (
                          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                            No reviews yet. Be the first to review this recipe!
                          </p>
                        ) : (
                          comments.map((comment) => (
                            <div key={comment.id} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-bold dark:text-white">{comment.user}</h4>
                                  <div className="flex items-center gap-2 mt-1">
                                    <div className="flex gap-0.5">
                                      {[1, 2, 3, 4, 5].map((star) => (
                                        <FaStar 
                                          key={star} 
                                          className={`text-sm ${star <= comment.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} 
                                        />
                                      ))}
                                    </div>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">{comment.date}</span>
                                  </div>
                                </div>
                              </div>
                              <p className="text-gray-700 dark:text-gray-300">{comment.text}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Quick Actions & Nutrition */}
        <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sticky top-4">
              <h3 className="text-xl font-bold mb-4 dark:text-white">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={handleAddIngredientsToList}
                  className="w-full bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 px-4 py-3 rounded-xl font-medium hover:bg-orange-200 dark:hover:bg-orange-900/60 transition"
                >
                  🛒 Add Ingredients
                </button>
                <button
                  onClick={handleToggleFavorite}
                  className="w-full bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl font-medium hover:bg-red-200 dark:hover:bg-red-900/60 transition"
                >
                  {isFavorite ? '❤️ Remove Favorite' : '🤍 Save Favorite'}
                </button>
              </div>

              {/* Comprehensive Nutrition Info */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-bold mb-4 dark:text-white">📊 Nutrition Facts</h4>
                <div className="space-y-3 text-sm">
                  {recipe.calories && (
                    <div className="bg-orange-50 dark:bg-orange-900/30 rounded-lg p-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700 dark:text-gray-300">Calories</span>
                        <span className="font-bold text-lg text-orange-600 dark:text-orange-400">{recipe.calories}</span>
                      </div>
                    </div>
                  )}
                  {recipe.protein && (
                    <div className="flex justify-between p-2">
                      <span className="text-gray-700 dark:text-gray-300">Protein</span>
                      <span className="font-semibold dark:text-white">{recipe.protein}g</span>
                    </div>
                  )}
                  {recipe.carbs && (
                    <div className="flex justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <span className="text-gray-700 dark:text-gray-300">Carbs</span>
                      <span className="font-semibold dark:text-white">{recipe.carbs}g</span>
                    </div>
                  )}
                  {recipe.fat && (
                    <div className="flex justify-between p-2">
                      <span className="text-gray-700 dark:text-gray-300">Fat</span>
                      <span className="font-semibold dark:text-white">{recipe.fat}g</span>
                    </div>
                  )}
                  {recipe.fiber && (
                    <div className="flex justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <span className="text-gray-700 dark:text-gray-300">Fiber</span>
                      <span className="font-semibold dark:text-white">{recipe.fiber}g</span>
                    </div>
                  )}
                  {recipe.sodium && (
                    <div className="flex justify-between p-2">
                      <span className="text-gray-700 dark:text-gray-300">Sodium</span>
                      <span className="font-semibold dark:text-white">{recipe.sodium}mg</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Health Tags */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-bold mb-3 dark:text-white">🏷️ Health Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {recipe.calories && parseInt(recipe.calories) < 300 && (
                    <span className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-xs font-medium">
                      Low Cal
                    </span>
                  )}
                  {recipe.protein && parseInt(recipe.protein) > 20 && (
                    <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-medium">
                      High Protein
                    </span>
                  )}
                  {recipe.category === 'Vegetarian' && (
                    <span className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-xs font-medium">
                      Vegetarian
                    </span>
                  )}
                  {recipe.cookTime && parseInt(recipe.cookTime) < 30 && (
                    <span className="bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-xs font-medium">
                      Quick
                    </span>
                  )}
                </div>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeDetailsDisplay;
