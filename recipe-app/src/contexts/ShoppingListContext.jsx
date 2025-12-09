import { useState, useEffect, createContext, useContext } from 'react';

const ShoppingListContext = createContext();

export const useShoppingList = () => useContext(ShoppingListContext);

export const ShoppingListProvider = ({ children }) => {
  const [list, setList] = useState(() => {
    const saved = localStorage.getItem('shoppingList');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('shoppingList', JSON.stringify(list));
  }, [list]);

  const addItems = (items) => {
    const newItems = items.filter(item => 
      !list.some(existing => existing.name.toLowerCase() === item.name.toLowerCase())
    );
    setList(prev => [...prev, ...newItems]);
  };

  const removeItem = (index) => {
    setList(prev => prev.filter((_, i) => i !== index));
  };

  const toggleItem = (index) => {
    setList(prev => prev.map((item, i) => 
      i === index ? { ...item, checked: !item.checked } : item
    ));
  };

  const clearList = () => {
    setList([]);
  };

  return (
    <ShoppingListContext.Provider value={{ list, addItems, removeItem, toggleItem, clearList }}>
      {children}
    </ShoppingListContext.Provider>
  );
};
