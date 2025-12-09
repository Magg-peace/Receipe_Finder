import React from 'react';
import { useShoppingList } from '../contexts/ShoppingListContext';

const ShoppingList = () => {
  const { list, removeItem, toggleItem, clearList } = useShoppingList();

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Shopping List</h1>
        {list.length > 0 && (
          <button onClick={clearList} className="btn-secondary text-red-500 border-red-300">
            Clear List
          </button>
        )}
      </div>

      {list.length > 0 ? (
        <ul className="space-y-2">
          {list.map((item, index) => (
            <li key={index} className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm">
              <label className="flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={item.checked}
                  onChange={() => toggleItem(index)}
                  className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className={`ml-3 capitalize ${item.checked ? 'line-through text-gray-400' : ''}`}>
                  {item.name}
                </span>
              </label>
              <button onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700">
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-center text-gray-500 mt-8">Your shopping list is empty.</p>
      )}
    </div>
  );
};

export default ShoppingList;
