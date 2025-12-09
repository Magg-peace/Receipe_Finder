import React, { useState, useEffect } from 'react';
import SearchBar from '../components/common/SearchBar';
import RecipeCard from '../components/RecipeCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api from '../services/api';

const Home = () => {
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        // Fetch multiple random recipes for featured section
        const randomPromises = Array(6).fill(null).map(() => api.mealDB.getRandomRecipe());
        const randomRecipes = await Promise.all(randomPromises);
        setFeaturedRecipes(randomRecipes.filter(r => r));

        // Fetch categories
        const cats = await api.mealDB.getCategories();
        setCategories(cats.slice(0, 8));
      } catch (error) {
        console.error('Failed to fetch home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <div className="text-center mb-12 py-8">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
          Find Your Next
          <span className="text-primary-500"> Delicious</span> Meal
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Discover thousands of recipes from around the world. Search by ingredients, browse by category, or let us surprise you!
        </p>
        <SearchBar />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
        <div className="bg-white rounded-lg p-6 text-center shadow-sm">
          <div className="text-3xl font-bold text-primary-500 mb-1">1000+</div>
          <div className="text-gray-600">Recipes</div>
        </div>
        <div className="bg-white rounded-lg p-6 text-center shadow-sm">
          <div className="text-3xl font-bold text-primary-500 mb-1">50+</div>
          <div className="text-gray-600">Cuisines</div>
        </div>
        <div className="bg-white rounded-lg p-6 text-center shadow-sm">
          <div className="text-3xl font-bold text-primary-500 mb-1">100%</div>
          <div className="text-gray-600">Free</div>
        </div>
        <div className="bg-white rounded-lg p-6 text-center shadow-sm">
          <div className="text-3xl font-bold text-primary-500 mb-1">24/7</div>
          <div className="text-gray-600">Available</div>
        </div>
      </div>

      {/* Categories Section */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-8">Browse by Category</h2>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map(cat => (
              <a
                key={cat.idCategory}
                href={`/search?category=${cat.strCategory}`}
                className="group relative overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-all duration-300"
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
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Featured Recipes */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-8">Featured Recipes</h2>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredRecipes.map((recipe, idx) => (
              <RecipeCard key={idx} recipe={recipe} />
            ))}
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <div className="text-center p-6">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-xl font-bold mb-2">Smart Search</h3>
          <p className="text-gray-600">Find recipes by ingredients you already have at home</p>
        </div>
        <div className="text-center p-6">
          <div className="text-5xl mb-4">❤️</div>
          <h3 className="text-xl font-bold mb-2">Save Favorites</h3>
          <p className="text-gray-600">Bookmark your favorite recipes for quick access later</p>
        </div>
        <div className="text-center p-6">
          <div className="text-5xl mb-4">🛒</div>
          <h3 className="text-xl font-bold mb-2">Shopping Lists</h3>
          <p className="text-gray-600">Generate shopping lists from your chosen recipes</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
