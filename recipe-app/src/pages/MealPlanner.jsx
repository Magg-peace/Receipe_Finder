import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { FaPlus, FaTrash, FaUtensils, FaCalendarAlt, FaMagic, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { trackWeekPlanned } from '../utils/challengeTracking';
import { FloatingIcon, BouncyCard, FadeIn } from '../components/Animations';

const MealPlanner = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date()));
  const [weekMeals, setWeekMeals] = useState({});
  const [suggestedRecipes, setSuggestedRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [draggedRecipe, setDraggedRecipe] = useState(null);
  const [autoFilling, setAutoFilling] = useState(false);

  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  useEffect(() => {
    loadWeekMeals();
    loadSuggestedRecipes();
  }, [currentWeekStart]);

  const loadWeekMeals = () => {
    const stored = localStorage.getItem('mealPlan');
    if (stored) {
      setWeekMeals(JSON.parse(stored));
    }
  };

  const saveMeals = (meals) => {
    localStorage.setItem('mealPlan', JSON.stringify(meals));
    setWeekMeals(meals);
  };

  const loadSuggestedRecipes = async () => {
    setLoading(true);
    try {
      const suggestions = [];
      const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
      const onboardingPrefs = JSON.parse(localStorage.getItem('onboardingPreferences') || '{}');
      const cuisinePreferences = userProfile?.cuisinePreferences || onboardingPrefs?.cuisinePreferences || [];
      
      // Get recipes based on user preferences with error handling
      if (cuisinePreferences && cuisinePreferences.length > 0) {
        for (const cuisine of cuisinePreferences.slice(0, 2)) {
          try {
            const results = await api.mealDB.filterByArea(cuisine);
            if (results && results.length > 0) {
              suggestions.push(...results.slice(0, 2).map((r, idx) => ({
                id: `${r.idMeal}_${cuisine}_${idx}`,
                idMeal: r.idMeal,
                title: r.strMeal,
                image: r.strMealThumb,
                area: r.strArea,
                category: r.strCategory
              })));
            }
          } catch (err) {
            console.log(`Skipping ${cuisine} due to network error`);
          }
        }
      }
      
      // Add random recipes with error handling
      for (let i = 0; i < 6; i++) {
        try {
          const random = await api.mealDB.getRandomRecipe();
          if (random) {
            suggestions.push({
              id: `${random.idMeal}_random_${i}`,
              idMeal: random.idMeal,
              title: random.strMeal,
              image: random.strMealThumb,
              area: random.strArea,
              category: random.strCategory
            });
          }
        } catch (err) {
          console.log(`Skipping random recipe ${i} due to network error`);
        }
      }
      
      // Remove duplicates based on idMeal
      const uniqueSuggestions = [];
      const seenIds = new Set();
      for (const recipe of suggestions) {
        if (!seenIds.has(recipe.idMeal)) {
          seenIds.add(recipe.idMeal);
          uniqueSuggestions.push(recipe);
        }
      }
      
      setSuggestedRecipes(uniqueSuggestions.slice(0, 12));
    } catch (error) {
      console.error('Error loading suggested recipes:', error);
      // Set empty array instead of showing error to prevent blocking UI
      setSuggestedRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  const addMealToPlan = async (dateKey, mealType, recipe) => {
    const recipeId = recipe.idMeal || recipe.id?.split('_')[0] || recipe.id;
    
    try {
      // Fetch full recipe details to get ingredients
      const fullRecipe = await api.mealDB.getRecipeById(recipeId);
      
      // Extract ingredients
      const ingredients = [];
      if (fullRecipe) {
        for (let i = 1; i <= 20; i++) {
          const ingredient = fullRecipe[`strIngredient${i}`];
          const measure = fullRecipe[`strMeasure${i}`];
          if (ingredient && ingredient.trim()) {
            ingredients.push({
              name: ingredient.trim(),
              measure: measure ? measure.trim() : ''
            });
          }
        }
      }
      
      const mealData = {
        id: recipeId,
        title: recipe.strMeal || recipe.title || recipe.name,
        image: recipe.strMealThumb || recipe.image || recipe.thumbnail,
        area: recipe.strArea || recipe.area || '',
        category: recipe.strCategory || recipe.category || '',
        ingredients: ingredients
      };
      
      const newMeals = {
        ...weekMeals,
        [dateKey]: {
          ...(weekMeals[dateKey] || {}),
          [mealType]: mealData
        }
      };
      saveMeals(newMeals);
      toast.success(`🍽️ ${mealData.title} added to ${mealType}!`, { autoClose: 2000 });
    } catch (error) {
      console.error('Error adding meal:', error);
      // Fallback without ingredients
      const mealData = {
        id: recipeId,
        title: recipe.strMeal || recipe.title || recipe.name,
        image: recipe.strMealThumb || recipe.image || recipe.thumbnail,
        area: recipe.strArea || recipe.area || '',
        category: recipe.strCategory || recipe.category || '',
        ingredients: []
      };
      const newMeals = {
        ...weekMeals,
        [dateKey]: {
          ...(weekMeals[dateKey] || {}),
          [mealType]: mealData
        }
      };
      saveMeals(newMeals);
      toast.success(`🍽️ ${mealData.title} added to ${mealType}!`, { autoClose: 2000 });
    }
  };

  const removeMeal = (dateKey, mealType) => {
    const newMeals = { ...weekMeals };
    if (newMeals[dateKey]) {
      delete newMeals[dateKey][mealType];
      if (Object.keys(newMeals[dateKey]).length === 0) {
        delete newMeals[dateKey];
      }
    }
    saveMeals(newMeals);
    toast.info('Meal removed from plan');
  };

  const getMealForSlot = (dateKey, mealType) => {
    return weekMeals[dateKey]?.[mealType];
  };

  // Auto-fill week with AI-based suggestions
  const autoFillWeek = async () => {
    setAutoFilling(true);
    try {
      const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
      const newMeals = { ...weekMeals };
      
      // Get recipes for each day
      for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
        const date = addDays(currentWeekStart, dayOffset);
        const dateKey = format(date, 'yyyy-MM-dd');
        
        // Skip days that already have meals
        if (newMeals[dateKey] && Object.keys(newMeals[dateKey]).length >= 3) {
          continue;
        }
        
        newMeals[dateKey] = newMeals[dateKey] || {};
        
        // Add breakfast
        if (!newMeals[dateKey]['Breakfast']) {
          const breakfast = await api.mealDB.filterByCategory('Breakfast');
          if (breakfast && breakfast.length > 0) {
            const recipe = breakfast[Math.floor(Math.random() * breakfast.length)];
            const fullRecipe = await api.mealDB.getRecipeById(recipe.idMeal);
            const ingredients = [];
            if (fullRecipe) {
              for (let i = 1; i <= 20; i++) {
                const ing = fullRecipe[`strIngredient${i}`];
                const meas = fullRecipe[`strMeasure${i}`];
                if (ing && ing.trim()) {
                  ingredients.push({ name: ing.trim(), measure: meas ? meas.trim() : '' });
                }
              }
            }
            newMeals[dateKey]['Breakfast'] = {
              id: recipe.idMeal,
              title: recipe.strMeal,
              image: recipe.strMealThumb,
              area: recipe.strArea,
              category: recipe.strCategory,
              ingredients
            };
          }
        }
        
        // Add lunch/dinner based on cuisine preferences
        for (const mealType of ['Lunch', 'Dinner']) {
          if (!newMeals[dateKey][mealType]) {
            let recipe;
            if (userProfile.cuisinePreferences && userProfile.cuisinePreferences.length > 0) {
              const randomCuisine = userProfile.cuisinePreferences[Math.floor(Math.random() * userProfile.cuisinePreferences.length)];
              const recipes = await api.mealDB.filterByArea(randomCuisine);
              if (recipes && recipes.length > 0) {
                recipe = recipes[Math.floor(Math.random() * recipes.length)];
              }
            } else {
              recipe = await api.mealDB.getRandomRecipe();
            }
            
            if (recipe) {
              const fullRecipe = await api.mealDB.getRecipeById(recipe.idMeal);
              const ingredients = [];
              if (fullRecipe) {
                for (let i = 1; i <= 20; i++) {
                  const ing = fullRecipe[`strIngredient${i}`];
                  const meas = fullRecipe[`strMeasure${i}`];
                  if (ing && ing.trim()) {
                    ingredients.push({ name: ing.trim(), measure: meas ? meas.trim() : '' });
                  }
                }
              }
              newMeals[dateKey][mealType] = {
                id: recipe.idMeal,
                title: recipe.strMeal,
                image: recipe.strMealThumb,
                area: recipe.strArea,
                category: recipe.strCategory,
                ingredients
              };
            }
          }
        }
      }
      
      saveMeals(newMeals);
      const result = trackWeekPlanned();
      if (result.success) {
        toast.success('Week auto-filled with personalized meal suggestions!');
        toast.success(`🎉 +${result.pointsEarned} points earned for meal planning!`, { autoClose: 3000 });
      }
    } catch (error) {
      console.error('Error auto-filling week:', error);
      toast.error('Failed to auto-fill week');
    } finally {
      setAutoFilling(false);
    }
  };

  const generateShoppingList = () => {
    const ingredients = [];
    Object.values(weekMeals).forEach(dayMeals => {
      Object.values(dayMeals).forEach(meal => {
        if (meal.ingredients) {
          meal.ingredients.forEach(ing => {
            const ingName = ing.name || ing;
            if (ingName) ingredients.push(ingName);
          });
        }
      });
    });
    
    const stored = localStorage.getItem('shoppingList');
    const currentList = stored ? JSON.parse(stored) : [];
    const uniqueIngredients = [...new Set(ingredients)];
    const newItems = uniqueIngredients.map(ing => ({
      id: Date.now() + Math.random(),
      name: ing,
      quantity: '1',
      checked: false
    }));
    
    localStorage.setItem('shoppingList', JSON.stringify([...currentList, ...newItems]));
    toast.success(`Added ${uniqueIngredients.length} ingredients to shopping list!`);
    navigate('/shopping-list');
  };

  // Drag and drop handlers
  const handleDragStart = (recipe) => {
    setDraggedRecipe(recipe);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, dateKey, mealType) => {
    e.preventDefault();
    if (draggedRecipe) {
      addMealToPlan(dateKey, mealType, draggedRecipe);
      setDraggedRecipe(null);
    }
  };

  const getWeekDays = () => {
    return Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));
  };

  const goToPreviousWeek = () => {
    setCurrentWeekStart(addDays(currentWeekStart, -7));
  };

  const goToNextWeek = () => {
    setCurrentWeekStart(addDays(currentWeekStart, 7));
  };

  const goToToday = () => {
    setCurrentWeekStart(startOfWeek(new Date()));
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Weekly Meal Planner</h1>
        <p className="text-gray-600 dark:text-gray-400">Drag and drop recipes to plan your week</p>
      </div>

      {/* Week Navigation */}
      <div className="flex justify-between items-center mb-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
        <button
          onClick={goToPreviousWeek}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
        >
          <FaChevronLeft className="text-gray-600 dark:text-gray-400" />
        </button>
        <div className="text-center">
          <h2 className="text-xl font-bold dark:text-white">
            {format(currentWeekStart, 'MMM d')} - {format(addDays(currentWeekStart, 6), 'MMM d, yyyy')}
          </h2>
          <button
            onClick={goToToday}
            className="text-sm text-orange-500 hover:text-orange-600 mt-1"
          >
            Today
          </button>
        </div>
        <button
          onClick={goToNextWeek}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
        >
          <FaChevronRight className="text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* Actions */}
      <div className="flex gap-4 mb-6 flex-wrap">
        <button
          onClick={autoFillWeek}
          disabled={autoFilling}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-purple-700 transition flex items-center gap-2 disabled:opacity-50"
        >
          <FaMagic /> {autoFilling ? 'Auto-Filling...' : 'Auto-Fill Week'}
        </button>
        <button
          onClick={generateShoppingList}
          className="px-6 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition flex items-center gap-2"
        >
          <FaUtensils /> Generate Shopping List
        </button>
        <button
          onClick={loadSuggestedRecipes}
          disabled={loading}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition flex items-center gap-2 disabled:opacity-50"
        >
          <FaCalendarAlt /> {loading ? 'Loading...' : 'Refresh Suggestions'}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Calendar Grid */}
        <div className="xl:col-span-3">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
            {/* Days Header */}
            <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-700">
              {getWeekDays().map((date, idx) => {
                const isToday = isSameDay(date, new Date());
                return (
                  <div
                    key={idx}
                    className={`p-4 text-center font-bold ${
                      isToday
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white'
                    }`}
                  >
                    <div className="text-sm">{format(date, 'EEE')}</div>
                    <div className="text-2xl">{format(date, 'd')}</div>
                  </div>
                );
              })}
            </div>

            {/* Meal Slots */}
            {mealTypes.map((mealType, mealIdx) => (
              <div key={mealType} className={`${mealIdx > 0 ? 'border-t-4 border-gray-200 dark:border-gray-700' : ''}`}>
                <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-700">
                  {getWeekDays().map((date) => {
                    const dateKey = format(date, 'yyyy-MM-dd');
                    const meal = getMealForSlot(dateKey, mealType);
                    
                    return (
                      <div
                        key={dateKey}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, dateKey, mealType)}
                        className="bg-white dark:bg-gray-800 p-3 min-h-[140px] relative group hover:bg-orange-50 dark:hover:bg-gray-700 transition"
                      >
                        {mealIdx === 0 && getWeekDays().indexOf(date) === 0 && (
                          <div className="absolute -left-20 top-1/2 -translate-y-1/2 font-bold text-gray-700 dark:text-gray-300 text-sm">
                            {mealType}
                          </div>
                        )}
                        
                        <AnimatePresence>
                          {meal ? (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              className="relative"
                            >
                              <img
                                src={meal.image}
                                alt={meal.title}
                                className="w-full h-20 object-cover rounded-lg mb-2 cursor-pointer"
                                onClick={() => navigate(`/recipe/${meal.id}`)}
                              />
                              <h4 className="text-xs font-semibold text-gray-900 dark:text-white line-clamp-2 cursor-pointer" onClick={() => navigate(`/recipe/${meal.id}`)}>
                                {meal.title}
                              </h4>
                              <button
                                onClick={() => removeMeal(dateKey, mealType)}
                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition hover:bg-red-600"
                              >
                                <FaTrash size={10} />
                              </button>
                            </motion.div>
                          ) : (
                            <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-600 text-xs text-center">
                              Drop recipe here
                            </div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Suggested Recipes Sidebar */}
        <div className="xl:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sticky top-24">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recipe Library</h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
              🎯 Drag recipes onto calendar to plan meals
            </p>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm">Loading...</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[800px] overflow-y-auto pr-2">
                {suggestedRecipes.map((recipe) => (
                  <motion.div
                    key={recipe.id}
                    draggable
                    onDragStart={() => handleDragStart(recipe)}
                    whileHover={{ scale: 1.02 }}
                    className="border border-gray-200 dark:border-gray-700 rounded-xl p-3 hover:shadow-lg transition cursor-move bg-white dark:bg-gray-700"
                  >
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="w-full h-24 object-cover rounded-lg mb-2"
                    />
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-1 line-clamp-2">
                      {recipe.title}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                      <span className="bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full">
                        {recipe.category}
                      </span>
                      {recipe.area && (
                        <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                          {recipe.area}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MealPlanner;
