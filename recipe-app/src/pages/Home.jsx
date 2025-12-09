import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/common/SearchBar';
import RecipeCard from '../components/RecipeCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { usePantry } from '../contexts/PantryContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { mealDBAPI } from '../services/api';
import { FaFire, FaStar, FaClock, FaLeaf } from 'react-icons/fa';

const Home = () => {
  const navigate = useNavigate();
  const { pantry } = usePantry();
  const { favorites } = useFavorites();
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [trendingRecipes, setTrendingRecipes] = useState([]);
  const [recommendedRecipes, setRecommendedRecipes] = useState([]);
  const [pantryRecipes, setPantryRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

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
    // Get user preferences from localStorage
    const dietPref = JSON.parse(localStorage.getItem('dietaryPreferences') || '[]');
    const cuisinePref = JSON.parse(localStorage.getItem('cuisinePreferences') || '[]');
    
    // Simple personalization based on preferences and favorites
    return recipes.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      
      // Boost score if cuisine matches preference
      if (cuisinePref.includes(a.strArea)) scoreA += 2;
      if (cuisinePref.includes(b.strArea)) scoreB += 2;
      
      // Boost score if category matches diet
      if (dietPref.some(pref => a.strCategory?.toLowerCase().includes(pref.toLowerCase()))) scoreA += 1;
      if (dietPref.some(pref => b.strCategory?.toLowerCase().includes(pref.toLowerCase()))) scoreB += 1;
      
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
    <div>
      {/* Hero Section */}
      <div className="text-center mb-12 py-8 bg-gradient-to-r from-orange-50 to-red-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl px-6">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
          Find Your Next
          <span className="text-orange-500"> Delicious</span> Meal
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
