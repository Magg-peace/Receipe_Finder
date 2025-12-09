import React, { useState, useEffect } from 'react';
import api, { transformMealDBRecipe } from '../../services/api';
import RecipeCard from '../RecipeCard';
import LoadingSpinner from '../common/LoadingSpinner';

const RandomRecipe = () => {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRandom = async () => {
      setLoading(true);
      try {
        const data = await api.mealDB.getRandomRecipe();
        setRecipe(data);
      } catch (error) {
        console.error("Failed to fetch random recipe", error);
      }
      setLoading(false);
    };
    fetchRandom();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!recipe) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <RecipeCard recipe={recipe} />
    </div>
  );
};

export default RandomRecipe;
