import React from 'react';
import { useFavorites } from '../contexts/FavoritesContext';
import RecipeCard from '../components/RecipeCard';

const Favorites = () => {
  const { favorites } = useFavorites();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">My Favorite Recipes</h1>
      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {favorites.map(recipe => (
            <RecipeCard key={recipe.id} recipe={recipe} source={recipe.sourceAPI} />
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 mt-8">You haven't saved any favorite recipes yet.</p>
      )}
    </div>
  );
};

export default Favorites;
