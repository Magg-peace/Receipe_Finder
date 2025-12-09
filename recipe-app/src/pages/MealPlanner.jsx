import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { mealDBAPI } from '../services/api';
import { FaPlus, FaTrash, FaUtensils, FaCalendarAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

const MealPlanner = () => {
  const { userProfile } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [weekMeals, setWeekMeals] = useState({});
  const [suggestedRecipes, setSuggestedRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  useEffect(() => {
    loadWeekMeals();
    loadSuggestedRecipes();
  }, [selectedDate]);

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
      
      // Get recipes based on user preferences
      if (userProfile?.cuisinePreferences && userProfile.cuisinePreferences.length > 0) {
        const randomCuisine = userProfile.cuisinePreferences[Math.floor(Math.random() * userProfile.cuisinePreferences.length)];
        const results = await mealDBAPI.filterByArea(randomCuisine);
        if (results && results.length > 0) {
          suggestions.push(...results.slice(0, 3));
        }
      }
      
      // Add some random recipes
      for (let i = 0; i < 3; i++) {
        const random = await mealDBAPI.getRandomRecipe();
        if (random) {
          suggestions.push(random);
        }
      }
      
      setSuggestedRecipes(suggestions);
    } catch (error) {
      console.error('Error loading suggested recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const addMealToPlan = (day, mealType, recipe) => {
    const dateKey = getDateKey(day);
    const newMeals = {
      ...weekMeals,
      [dateKey]: {
        ...(weekMeals[dateKey] || {}),
        [mealType]: recipe
      }
    };
    saveMeals(newMeals);
    toast.success(`${recipe.title} added to ${day} ${mealType}`);
  };

  const removeMeal = (day, mealType) => {
    const dateKey = getDateKey(day);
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

  const getDateKey = (dayName) => {
    const today = selectedDate;
    const dayIndex = daysOfWeek.indexOf(dayName);
    const currentDay = today.getDay();
    const diff = dayIndex - currentDay;
    const date = new Date(today);
    date.setDate(today.getDate() + diff);
    return date.toISOString().split('T')[0];
  };

  const getMealForDay = (day, mealType) => {
    const dateKey = getDateKey(day);
    return weekMeals[dateKey]?.[mealType];
  };

  const generateShoppingList = () => {
    const ingredients = [];
    Object.values(weekMeals).forEach(dayMeals => {
      Object.values(dayMeals).forEach(meal => {
        if (meal.ingredients) {
          ingredients.push(...meal.ingredients);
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
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Meal Planner</h1>
        <p className="text-gray-600">Plan your weekly meals based on your dietary preferences</p>
      </div>

      {/* Health-Based Suggestions */}
      {userProfile?.healthGoals && userProfile.healthGoals.length > 0 && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-2">🎯 Your Health Goals</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {userProfile.healthGoals.map(goal => (
              <span key={goal} className="px-3 py-1 bg-green-500 text-white rounded-full text-sm font-medium">
                {goal}
              </span>
            ))}
          </div>
          <p className="text-sm text-gray-700">We've curated meal suggestions aligned with your health goals!</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={generateShoppingList}
          className="px-6 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition flex items-center gap-2"
        >
          <FaUtensils /> Generate Shopping List
        </button>
        <button
          onClick={loadSuggestedRecipes}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition flex items-center gap-2"
        >
          <FaCalendarAlt /> Refresh Suggestions
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Meal Plan Grid */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">Day</th>
                    {mealTypes.map(type => (
                      <th key={type} className="px-4 py-3 text-left font-semibold">{type}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {daysOfWeek.map((day, idx) => (
                    <tr key={day} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="px-4 py-4 font-semibold text-gray-900 border-r">{day}</td>
                      {mealTypes.map(mealType => {
                        const meal = getMealForDay(day, mealType);
                        return (
                          <td key={mealType} className="px-4 py-4 border-r relative group">
                            {meal ? (
                              <div className="relative">
                                <div className="text-sm font-medium text-gray-900 mb-1">{meal.title}</div>
                                <button
                                  onClick={() => removeMeal(day, mealType)}
                                  className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition text-red-500 hover:text-red-700"
                                >
                                  <FaTrash size={14} />
                                </button>
                              </div>
                            ) : (
                              <div className="text-gray-400 text-sm italic">No meal planned</div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Suggested Recipes Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Suggested Recipes</h3>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading suggestions...</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {suggestedRecipes.map((recipe, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition">
                    <img src={recipe.image} alt={recipe.title} className="w-full h-32 object-cover rounded mb-2" />
                    <h4 className="font-semibold text-sm text-gray-900 mb-2">{recipe.title}</h4>
                    <div className="text-xs text-gray-600 mb-3">
                      {recipe.category} • {recipe.area}
                    </div>
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          const [day, mealType] = e.target.value.split('|');
                          addMealToPlan(day, mealType, recipe);
                          e.target.value = '';
                        }
                      }}
                      className="w-full text-xs px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="">Add to plan...</option>
                      {daysOfWeek.map(day => 
                        mealTypes.map(mealType => (
                          <option key={`${day}-${mealType}`} value={`${day}|${mealType}`}>
                            {day} - {mealType}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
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
