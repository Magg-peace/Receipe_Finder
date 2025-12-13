import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api, { transformMealDBRecipe, transformEdamamRecipe } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SearchBar from '../components/common/SearchBar';

const SearchResults = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const rawQuery = params.get('q') || '';
  
  // Parse natural language queries
  const parseQuery = (query) => {
    const lower = query.toLowerCase();
    let parsedQuery = query;
    let detectedDiet = '';
    let detectedCuisine = '';
    
    // Remove command words
    parsedQuery = parsedQuery.replace(/^(get|find|show me|search for|i want|give me)\s+/i, '');
    parsedQuery = parsedQuery.replace(/\s+(foods?|recipes?|dishes?|meals?)\.?$/i, '');
    
    // Detect diet preferences
    if (lower.includes('vegetarian') || lower.includes('veg ')) {
      detectedDiet = 'Vegetarian';
      parsedQuery = parsedQuery.replace(/vegetarian|veg /gi, '').trim();
    }
    if (lower.includes('vegan')) {
      detectedDiet = 'Vegan';
      parsedQuery = parsedQuery.replace(/vegan/gi, '').trim();
    }
    if (lower.includes('gluten free') || lower.includes('gluten-free')) {
      detectedDiet = 'Gluten-Free';
      parsedQuery = parsedQuery.replace(/gluten[- ]free/gi, '').trim();
    }
    
    // Detect cuisines
    const cuisines = ['Italian', 'Mexican', 'Chinese', 'Indian', 'Thai', 'Japanese', 'French', 'Greek', 'American'];
    for (const cuisine of cuisines) {
      if (lower.includes(cuisine.toLowerCase())) {
        detectedCuisine = cuisine;
        parsedQuery = parsedQuery.replace(new RegExp(cuisine, 'gi'), '').trim();
      }
    }
    
    return { parsedQuery, detectedDiet, detectedCuisine };
  };
  
  const { parsedQuery, detectedDiet, detectedCuisine } = parseQuery(rawQuery);
  const query = parsedQuery;
  const cuisine = params.get('cuisine') || detectedCuisine || '';
  const diet = params.get('diet') || detectedDiet || '';
  const mealType = params.get('mealType') || '';
  const difficulty = params.get('difficulty') || '';
  const maxTime = params.get('maxTime') || '';
  const maxCalories = params.get('maxCalories') || '';
  const sortBy = params.get('sortBy') || 'relevance';
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const search = async () => {
      setLoading(true);
      setError(null);
      try {
        let searchResults = [];
        
        // If we detected a diet but no specific query, get random recipes and filter by diet
        if (diet && !query && !cuisine) {
          const randomPromises = Array(20).fill().map(() => api.mealDB.getRandomRecipe());
          const randomResults = await Promise.all(randomPromises);
          searchResults = randomResults.filter(r => r).map(r => transformMealDBRecipe(r));
        }
        // If no query, show popular/random recipes
        else if (!query && !cuisine) {
          const randomPromises = Array(12).fill().map(() => api.mealDB.getRandomRecipe());
          const randomResults = await Promise.all(randomPromises);
          searchResults = randomResults.filter(r => r).map(r => transformMealDBRecipe(r));
        }
        // Search TheMealDB
        else if (cuisine) {
          const cuisineResults = await api.mealDB.filterByArea(cuisine);
          searchResults = cuisineResults.map(r => transformMealDBRecipe(r));
        } else if (query) {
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
            const category = (r.category || '').toLowerCase();
            const tags = (r.tags || '').toLowerCase();
            const ingredients = (r.ingredients || []).map(ing => ing.toLowerCase()).join(' ');
            const allText = `${recipeName} ${category} ${tags} ${ingredients}`;
            
            if (diet === 'Vegetarian') {
              // Exclude meat/poultry/seafood
              return !allText.match(/\b(chicken|beef|pork|lamb|turkey|duck|fish|salmon|tuna|shrimp|prawn|bacon|ham|sausage|meat)\b/);
            }
            if (diet === 'Vegan') {
              // Exclude all animal products
              return !allText.match(/\b(chicken|beef|pork|lamb|turkey|fish|egg|milk|cheese|butter|cream|yogurt|honey|meat|dairy)\b/);
            }
            if (diet === 'Gluten-Free') return !recipeName.includes('pasta') && !recipeName.includes('bread') && !recipeName.includes('flour');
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
              <p className="text-gray-500 text-lg">No recipes found{query ? ` for "${query}"` : ''}</p>
              <p className="text-gray-400 mt-2">Try adjusting your filters or searching for something else</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchResults;
