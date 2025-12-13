import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/common/SearchBar';
import RecipeCard from '../components/RecipeCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { usePantry } from '../contexts/PantryContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { mealDBAPI } from '../services/api';
import { FaFire, FaStar, FaClock, FaLeaf } from 'react-icons/fa';
import { FloatingIcons } from '../components/Animations';
import { useTheme } from '../contexts/ThemeContext';

const Home = () => {
  const navigate = useNavigate();
  const { pantry } = usePantry();
  const { favorites } = useFavorites();
  const { ageGroup } = useTheme();
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [trendingRecipes, setTrendingRecipes] = useState([]);
  const [recommendedRecipes, setRecommendedRecipes] = useState([]);
  const [pantryRecipes, setPantryRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Age-based gradient colors
  const getThemeGradient = () => {
    switch (ageGroup) {
      case 'kids': return 'from-pink-100 to-yellow-100';
      case 'teens': return 'from-purple-100 to-blue-100';
      case 'women': return 'from-pink-100 to-rose-100';
      case 'adults': return 'from-teal-100 to-green-100';
      case 'seniors': return 'from-blue-100 to-cyan-100';
      default: return 'from-orange-50 to-red-50';
    }
  };

  const getThemeAccent = () => {
    switch (ageGroup) {
      case 'kids': return 'text-pink-500';
      case 'teens': return 'text-purple-500';
      case 'women': return 'text-rose-500';
      case 'adults': return 'text-teal-500';
      case 'seniors': return 'text-blue-500';
      default: return 'text-orange-500';
    }
  };

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        // Fetch multiple random recipes for different sections
        const randomPromises = Array(12).fill(null).map(() => mealDBAPI.getRandomRecipe());
        const randomRecipes = await Promise.all(randomPromises);
        const validRecipes = randomRecipes.filter(r => r);
        
        setFeaturedRecipes(validRecipes.slice(0, 3));
        setTrendingRecipes(validRecipes.slice(3, 7));
        setRecommendedRecipes(getPersonalizedRecipes(validRecipes.slice(7, 11)));

        // Fetch categories
        const cats = await mealDBAPI.getCategories();
        setCategories(cats.slice(0, 8));

        // Get pantry-based recipes
        if (pantry && pantry.length > 0) {
          const pantryBased = await fetchPantryRecipes();
          setPantryRecipes(pantryBased.slice(0, 4));
        }
      } catch (error) {
        console.error('Failed to fetch home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, [pantry]);

  const getPersonalizedRecipes = (recipes) => {
    // Get user preferences from localStorage - check all possible sources
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    const onboardingPrefs = JSON.parse(localStorage.getItem('onboardingPreferences') || '{}');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Merge all preference sources
    const dietPref = userProfile.dietaryPreferences || 
                     onboardingPrefs.dietaryPreferences || 
                     currentUser.dietaryPreferences || [];
    const cuisinePref = userProfile.cuisinePreferences || 
                       onboardingPrefs.cuisinePreferences || 
                       currentUser.cuisinePreferences || [];
    
    console.log('Dietary Preferences:', dietPref);
    console.log('Cuisine Preferences:', cuisinePref);
    
    // If no preferences, return recipes as is
    if (dietPref.length === 0 && cuisinePref.length === 0) {
      return recipes;
    }
    
    // Personalization based on preferences
    return recipes.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      
      // Boost score if cuisine matches preference
      if (a.strArea && cuisinePref.includes(a.strArea)) scoreA += 3;
      if (b.strArea && cuisinePref.includes(b.strArea)) scoreB += 3;
      
      // Boost score if category matches diet
      if (a.strCategory && dietPref.some(pref => 
        a.strCategory.toLowerCase().includes(pref.toLowerCase()) ||
        pref.toLowerCase().includes(a.strCategory.toLowerCase())
      )) scoreA += 2;
      if (b.strCategory && dietPref.some(pref => 
        b.strCategory.toLowerCase().includes(pref.toLowerCase()) ||
        pref.toLowerCase().includes(b.strCategory.toLowerCase())
      )) scoreB += 2;
      
      // Boost vegetarian recipes if user is vegetarian/vegan
      const isVegUser = dietPref.some(p => ['Vegetarian', 'Vegan'].includes(p));
      if (isVegUser) {
        if (a.strCategory === 'Vegetarian' || a.strCategory === 'Vegan') scoreA += 2;
        if (b.strCategory === 'Vegetarian' || b.strCategory === 'Vegan') scoreB += 2;
      }
      
      return scoreB - scoreA;
    });
  };

  const fetchPantryRecipes = async () => {
    // Get recipes that match pantry items
    const pantryIngredients = JSON.parse(localStorage.getItem('pantryItems') || '[]');
    if (pantryIngredients.length === 0) return [];
    
    try {
      const firstIngredient = pantryIngredients[0].name;
      const recipes = await mealDBAPI.searchByIngredient(firstIngredient);
      return recipes.slice(0, 4);
    } catch (error) {
      console.error('Error fetching pantry recipes:', error);
      return [];
    }
  };

  return (
    <div className="relative">
      {/* Floating Food Icons */}
      <FloatingIcons />
      
      {/* Hero Section */}
      <div className={`relative z-10 text-center mb-12 py-8 bg-gradient-to-r ${getThemeGradient()} rounded-2xl px-6`}>
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
          Find Your Next
          <span className={getThemeAccent()}> Delicious</span> Meal
        </h1>
        <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
          Discover thousands of recipes from around the world with AI-powered search and personalized recommendations
        </p>
        <SearchBar />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition">
          <div className="text-4xl mb-2">🍳</div>
          <div className="text-2xl font-bold text-orange-500 mb-1">1000+</div>
          <div className="text-gray-600 dark:text-gray-300 text-sm">Recipes</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition">
          <div className="text-4xl mb-2">🌍</div>
          <div className="text-2xl font-bold text-orange-500 mb-1">50+</div>
          <div className="text-gray-600 dark:text-gray-300 text-sm">Cuisines</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition">
          <div className="text-4xl mb-2">⭐</div>
          <div className="text-2xl font-bold text-orange-500 mb-1">4.8</div>
          <div className="text-gray-600 dark:text-gray-300 text-sm">Rating</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center shadow-md hover:shadow-lg transition">
          <div className="text-4xl mb-2">👨‍🍳</div>
          <div className="text-2xl font-bold text-orange-500 mb-1">24/7</div>
          <div className="text-gray-600 dark:text-gray-300 text-sm">AI Assistant</div>
        </div>
      </div>

      {/* Cook with what you have */}
      {pantryRecipes.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FaLeaf className="text-green-500" />
                Cook with What You Have
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Recipes based on your pantry items
              </p>
            </div>
            <button 
              onClick={() => navigate('/pantry')}
              className="text-orange-500 hover:text-orange-600 font-medium"
            >
              View Pantry →
            </button>
          </div>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {pantryRecipes.map(recipe => (
                <RecipeCard key={recipe.idMeal || recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Trending Recipes */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FaFire className="text-red-500" />
            Trending Now
          </h2>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingRecipes.map(recipe => (
              <RecipeCard key={recipe.idMeal} recipe={recipe} />
            ))}
          </div>
        )}
      </div>

      {/* Recommended for You */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FaStar className="text-yellow-500" />
              Recommended for You
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Based on your preferences and favorites
            </p>
          </div>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedRecipes.map(recipe => (
              <RecipeCard key={recipe.idMeal} recipe={recipe} />
            ))}
          </div>
        )}
      </div>

      {/* Categories Section */}
      <div className="mb-12">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white text-center mb-8">
          Browse by Category
        </h2>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map(cat => (
              <button
                key={cat.idCategory}
                onClick={() => navigate(`/search?category=${cat.strCategory}`)}
                className="group relative overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-all duration-300"
              >
                <img 
                  src={cat.strCategoryThumb} 
                  alt={cat.strCategory}
                  className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                  <h3 className="text-white font-bold text-xl p-4 w-full">
                    {cat.strCategory}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Featured Recipes */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FaClock className="text-blue-500" />
            Quick & Easy
          </h2>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredRecipes.map(recipe => (
              <RecipeCard key={recipe.idMeal} recipe={recipe} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
