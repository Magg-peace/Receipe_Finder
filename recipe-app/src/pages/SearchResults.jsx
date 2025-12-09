import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api, { transformMealDBRecipe, transformEdamamRecipe } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SearchBar from '../components/common/SearchBar';

const SearchResults = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const query = params.get('q') || '';
  const cuisine = params.get('cuisine') || '';
  const diet = params.get('diet') || '';
  const mealType = params.get('mealType') || '';
  const difficulty = params.get('difficulty') || '';
  const maxTime = params.get('maxTime') || '';
  const maxCalories = params.get('maxCalories') || '';
  const sortBy = params.get('sortBy') || 'relevance';
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!query) return;

    const search = async () => {
      setLoading(true);
      setError(null);
      try {
        let searchResults = [];
        
        // Search TheMealDB
        if (cuisine) {
          const cuisineResults = await api.mealDB.filterByArea(cuisine);
          searchResults = cuisineResults.map(r => transformMealDBRecipe(r));
        } else {
          const mealDBResults = await api.mealDB.searchByName(query);
          searchResults = mealDBResults.map(r => transformMealDBRecipe(r));
        }

        // Apply filters
        let filtered = searchResults;

        // Filter by meal type
        if (mealType) {
          filtered = filtered.filter(r => 
            r.category?.toLowerCase().includes(mealType.toLowerCase())
          );
        }

        // Filter by max cooking time
        if (maxTime) {
          filtered = filtered.filter(r => {
            const cookTime = parseInt(r.cookTime) || 45;
            return cookTime <= parseInt(maxTime);
          });
        }

        // Filter by max calories
        if (maxCalories) {
          filtered = filtered.filter(r => {
            const calories = parseInt(r.calories) || 500;
            return calories <= parseInt(maxCalories);
          });
        }

        // Filter by diet
        if (diet) {
          filtered = filtered.filter(r => {
            const recipeName = r.name.toLowerCase();
            const tags = (r.tags || '').toLowerCase();
            
            if (diet === 'Vegetarian') return !recipeName.includes('chicken') && !recipeName.includes('beef') && !recipeName.includes('pork');
            if (diet === 'Vegan') return !recipeName.includes('chicken') && !recipeName.includes('beef') && !recipeName.includes('egg') && !recipeName.includes('cheese');
            if (diet === 'Gluten-Free') return !recipeName.includes('pasta') && !recipeName.includes('bread');
            return true;
          });
        }

        // Apply sorting
        let sorted = [...filtered];
        switch (sortBy) {
          case 'time':
            sorted.sort((a, b) => (parseInt(a.cookTime) || 45) - (parseInt(b.cookTime) || 45));
            break;
          case 'rating':
            sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
          case 'popularity':
            sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
            break;
          case 'newest':
            sorted.reverse();
            break;
          default:
            // relevance - keep original order
            break;
        }
        
        setResults(sorted);
      } catch (err) {
        setError('Failed to fetch search results.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    search();
  }, [query, cuisine, diet, mealType, difficulty, maxTime, maxCalories, sortBy]);

  const getFilterSummary = () => {
    const activeFilters = [];
    if (cuisine) activeFilters.push(cuisine);
    if (diet) activeFilters.push(diet);
    if (mealType) activeFilters.push(mealType);
    if (difficulty) activeFilters.push(difficulty);
    if (maxTime) activeFilters.push(`Under ${maxTime}min`);
    if (maxCalories) activeFilters.push(`Under ${maxCalories} cal`);
    
    return activeFilters.length > 0 ? activeFilters.join(' • ') : null;
  };

  const filterSummary = getFilterSummary();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Search Results</h1>
      <div className="mb-8">
        <SearchBar initialQuery={query} />
      </div>
      
      {/* Results Summary */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 text-gray-600">
          <span className="font-semibold text-gray-900">
            {loading ? 'Searching...' : `${results.length} results`}
          </span>
          {query && (
            <>
              <span>for</span>
              <span className="font-semibold text-orange-500">"{query}"</span>
            </>
          )}
        </div>
        {filterSummary && (
          <div className="mt-2 text-sm text-gray-600">
            <span className="font-medium">Filters: </span>
            <span>{filterSummary}</span>
          </div>
        )}
      </div>
      
      {loading && <LoadingSpinner />}
      {error && <p className="text-red-500 text-center">{error}</p>}
      
      {!loading && !error && (
        <>
          {results.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {results.map(recipe => (
                <RecipeCard key={recipe.id} recipe={recipe} source={recipe.sourceAPI} />
              ))}
            </div>
          ) : (
            <div className="text-center mt-12">
              <p className="text-gray-500 text-lg">No recipes found for "{query}"</p>
              <p className="text-gray-400 mt-2">Try adjusting your filters or searching for something else</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchResults;
