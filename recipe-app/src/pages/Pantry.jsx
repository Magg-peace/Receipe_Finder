import React from 'react';
import { usePantry } from '../contexts/PantryContext';

const Pantry = () => {
  const { pantry, addIngredient, removeIngredient } = usePantry();

  const handleAddIngredient = (e) => {
    e.preventDefault();
    const ingredient = e.target.elements.ingredient.value.trim();
    if (ingredient) {
      addIngredient(ingredient);
      e.target.reset();
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">My Pantry</h1>
      
      <form onSubmit={handleAddIngredient} className="mb-8 flex gap-2">
        <input 
          name="ingredient"
          type="text" 
          placeholder="Add an ingredient..." 
          className="input flex-grow"
        />
        <button type="submit" className="btn-primary">Add</button>
      </form>

      {pantry.length > 0 ? (
        <ul className="space-y-2">
          {pantry.map((item, index) => (
            <li key={index} className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm">
              <span className="capitalize">{item}</span>
              <button onClick={() => removeIngredient(item)} className="text-red-500 hover:text-red-700">
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-center text-gray-500 mt-8">Your pantry is empty. Add some ingredients!</p>
      )}
    </div>
  );
};

export default Pantry;
