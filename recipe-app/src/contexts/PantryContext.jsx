import { useState, useEffect, createContext, useContext } from 'react';

const PantryContext = createContext();

export const usePantry = () => useContext(PantryContext);

export const PantryProvider = ({ children }) => {
  const [pantry, setPantry] = useState(() => {
    const saved = localStorage.getItem('pantry');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('pantry', JSON.stringify(pantry));
  }, [pantry]);

  const addIngredient = (ingredient) => {
    if (!pantry.includes(ingredient.toLowerCase())) {
      setPantry(prev => [...prev, ingredient.toLowerCase()]);
    }
  };

  const removeIngredient = (ingredient) => {
    setPantry(prev => prev.filter(item => item !== ingredient));
  };

  return (
    <PantryContext.Provider value={{ pantry, addIngredient, removeIngredient }}>
      {children}
    </PantryContext.Provider>
  );
};
