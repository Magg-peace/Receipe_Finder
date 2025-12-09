import React from 'react';
import { useFavorites } from '../contexts/FavoritesContext';
import { useShoppingList } from '../contexts/ShoppingListContext';

const RecipeDetailsDisplay = ({ recipe }) => {
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  const { addItems } = useShoppingList();

  const isFavorite = favorites.some(fav => fav.id === recipe.id);

  const handleToggleFavorite = () => {
    if (isFavorite) {
      removeFavorite(recipe.id);
    } else {
      addFavorite(recipe);
    }
  };

  const handleAddIngredientsToList = () => {
    const itemsToAdd = recipe.ingredients.map(ing => ({ name: ing.name, checked: false }));
    addItems(itemsToAdd);
    alert('Ingredients added to your shopping list!');
  };

  return (
    <div className="card max-w-4xl mx-auto">
      <div className="md:flex">
        <div className="md:w-1/2">
          <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover" />
        </div>
        <div className="p-8 md:w-1/2">
          <h1 className="text-3xl font-bold mb-4">{recipe.title}</h1>
          <div className="flex items-center space-x-4 text-gray-600 mb-6">
            <span>{recipe.category}</span>
            <span>|</span>
            <span>{recipe.area}</span>
          </div>
          <div className="flex space-x-4 mb-6">
            <button onClick={handleToggleFavorite} className="btn-secondary">
              {isFavorite ? '❤️ Unfavorite' : '🤍 Favorite'}
            </button>
            <button onClick={handleAddIngredientsToList} className="btn-primary">
              Add to Shopping List
            </button>
          </div>
        </div>
      </div>
      
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Ingredients</h2>
            <ul className="list-disc list-inside space-y-2">
              {recipe.ingredients.map((ing, index) => (
                <li key={index}>
                  <span className="font-semibold">{ing.measure}</span> {ing.name}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Instructions</h2>
            <div className="prose max-w-none">
              {recipe.instructions.split('\n').map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          </div>
        </div>
        
        {recipe.youtube && (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold mb-4">Video Tutorial</h2>
            <div className="aspect-w-16 aspect-h-9">
              <iframe 
                src={`https://www.youtube.com/embed/${recipe.youtube.split('v=')[1]}`}
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
                className="w-full h-full rounded-lg"
              ></iframe>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeDetailsDisplay;
