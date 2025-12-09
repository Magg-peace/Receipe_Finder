import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../contexts/FavoritesContext';

const RecipeCard = ({ recipe, showActions = true }) => {
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  const [imageError, setImageError] = useState(false);
  
  const isFavorite = favorites.some(fav => fav.id === (recipe.idMeal || recipe.id));

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const recipeToSave = {
      ...recipe,
      id: recipe.idMeal || recipe.id
    };
    if (isFavorite) {
      removeFavorite(recipe.idMeal || recipe.id);
    } else {
      addFavorite(recipeToSave);
    }
  };

  const getRecipeImage = () => {
    if (imageError) {
      return 'https://via.placeholder.com/400x300/f06220/ffffff?text=Recipe';
    }
    return recipe.strMealThumb || recipe.image;
  };

  return (
    <div className="card group relative">
      {showActions && (
        <button
          onClick={handleToggleFavorite}
          className="absolute top-3 right-3 z-10 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all duration-200"
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg 
            className={`w-6 h-6 ${isFavorite ? 'fill-red-500 text-red-500' : 'fill-none text-gray-600'}`}
            viewBox="0 0 24 24" 
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      )}
      
      <Link to={`/recipe/${recipe.idMeal || recipe.id}`} className="block">
        <div className="relative overflow-hidden">
          <img 
            src={getRecipeImage()}
            alt={recipe.strMeal || recipe.title}
            className="w-full h-56 object-cover transform group-hover:scale-105 transition-transform duration-300"
            onError={() => setImageError(true)}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
        
        <div className="p-4">
          <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {recipe.strMeal || recipe.title}
          </h3>
          
          <div className="flex flex-wrap gap-2 mb-3">
            {(recipe.strCategory || recipe.category) && (
              <span className="badge bg-primary-100 text-primary-700">
                {recipe.strCategory || recipe.category}
              </span>
            )}
            {(recipe.strArea || recipe.area) && (
              <span className="badge bg-gray-100 text-gray-700">
                {recipe.strArea || recipe.area}
              </span>
            )}
          </div>
          
          {recipe.strTags && (
            <div className="flex flex-wrap gap-1 text-xs text-gray-500">
              {recipe.strTags.split(',').slice(0, 3).map((tag, idx) => (
                <span key={idx}>#{tag.trim()}</span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
};

export default RecipeCard;
