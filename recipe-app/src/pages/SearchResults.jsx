import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api, { transformMealDBRecipe, transformEdamamRecipe } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SearchBar from '../components/common/SearchBar';

const SearchResults = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search).get('q') || '';
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!query) return;

    const search = async () => {
      setLoading(true);
      setError(null);
      try {
        // Search TheMealDB first
        const mealDBResults = await api.mealDB.searchByName(query);
        const transformedMealDB = mealDBResults.map(r => transformMealDBRecipe(r));
        
        // You can also search Edamam here and merge results
        // const edamamResults = await api.edamam.searchRecipes(query);
        // const transformedEdamam = edamamResults.map(r => transformEdamamRecipe(r));
        
        setResults(transformedMealDB);
      } catch (err) {
        setError('Failed to fetch search results.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    search();
  }, [query]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Search Results</h1>
      <div className="mb-8">
        <SearchBar initialQuery={query} />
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
            <p className="text-center text-gray-500 mt-8">No recipes found for "{query}". Try another search.</p>
          )}
        </>
      )}
    </div>
  );
};

export default SearchResults;
