import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import api, { transformMealDBRecipe, transformEdamamRecipe } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import RecipeDetailsDisplay from '../components/RecipeDetailsDisplay';

const RecipeDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const source = new URLSearchParams(location.search).get('source') || 'TheMealDB';
  
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecipe = async () => {
      setLoading(true);
      setError(null);
      try {
        let data;
        if (source === 'TheMealDB') {
          data = await api.mealDB.getRecipeById(id);
          setRecipe(transformMealDBRecipe(data));
        } else {
          // For Edamam, we need to fetch by URI
          const fullUri = `http://www.edamam.com/ontologies/edamam.owl#recipe_${id}`;
          const results = await api.edamam.searchRecipes('', { uri: fullUri });
          if (results.length > 0) {
            setRecipe(transformEdamamRecipe(results[0]));
          } else {
            throw new Error('Recipe not found');
          }
        }
      } catch (err) {
        setError('Failed to fetch recipe details.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id, source]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-center text-red-500">{error}</div>;
  if (!recipe) return <div className="text-center text-gray-500">Recipe not found.</div>;

  return <RecipeDetailsDisplay recipe={recipe} />;
};

export default RecipeDetail;
