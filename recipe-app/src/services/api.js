import axios from 'axios';

const MEALDB_BASE_URL = import.meta.env.VITE_MEALDB_API_URL || 'https://www.themealdb.com/api/json/v1/1';
const EDAMAM_BASE_URL = import.meta.env.VITE_EDAMAM_API_URL || 'https://api.edamam.com/api/recipes/v2';
const EDAMAM_APP_ID = import.meta.env.VITE_EDAMAM_APP_ID;
const EDAMAM_APP_KEY = import.meta.env.VITE_EDAMAM_APP_KEY;

// TheMealDB API Service
export const mealDBAPI = {
  // Search recipes by name
  searchByName: async (query) => {
    const response = await axios.get(`${MEALDB_BASE_URL}/search.php?s=${query}`);
    return response.data.meals || [];
  },

  // Search by main ingredient
  searchByIngredient: async (ingredient) => {
    const response = await axios.get(`${MEALDB_BASE_URL}/filter.php?i=${ingredient}`);
    return response.data.meals || [];
  },

  // Get recipe details by ID
  getRecipeById: async (id) => {
    const response = await axios.get(`${MEALDB_BASE_URL}/lookup.php?i=${id}`);
    return response.data.meals ? response.data.meals[0] : null;
  },

  // Filter by category
  filterByCategory: async (category) => {
    const response = await axios.get(`${MEALDB_BASE_URL}/filter.php?c=${category}`);
    return response.data.meals || [];
  },

  // Filter by area/cuisine
  filterByArea: async (area) => {
    const response = await axios.get(`${MEALDB_BASE_URL}/filter.php?a=${area}`);
    return response.data.meals || [];
  },

  // Get all categories
  getCategories: async () => {
    const response = await axios.get(`${MEALDB_BASE_URL}/categories.php`);
    return response.data.categories || [];
  },

  // Get random recipe
  getRandomRecipe: async () => {
    const response = await axios.get(`${MEALDB_BASE_URL}/random.php`);
    return response.data.meals ? response.data.meals[0] : null;
  },

  // List all areas
  listAreas: async () => {
    const response = await axios.get(`${MEALDB_BASE_URL}/list.php?a=list`);
    return response.data.meals || [];
  },

  // List all ingredients
  listIngredients: async () => {
    const response = await axios.get(`${MEALDB_BASE_URL}/list.php?i=list`);
    return response.data.meals || [];
  }
};

// Edamam API Service (fallback/additional source)
export const edamamAPI = {
  // Search recipes with filters
  searchRecipes: async (query, filters = {}) => {
    if (!EDAMAM_APP_ID || !EDAMAM_APP_KEY) {
      console.warn('Edamam API credentials not configured');
      return [];
    }

    const params = {
      type: 'public',
      q: query,
      app_id: EDAMAM_APP_ID,
      app_key: EDAMAM_APP_KEY,
      ...filters
    };

    try {
      const response = await axios.get(EDAMAM_BASE_URL, { params });
      return response.data.hits || [];
    } catch (error) {
      console.error('Edamam API error:', error);
      return [];
    }
  },

  // Search by ingredients
  searchByIngredients: async (ingredients, dietFilters = []) => {
    if (!EDAMAM_APP_ID || !EDAMAM_APP_KEY) {
      return [];
    }

    const filters = {
      diet: dietFilters.join(','),
    };

    return await edamamAPI.searchRecipes(ingredients.join(' '), filters);
  }
};

// Transform TheMealDB recipe to common format
export const transformMealDBRecipe = (meal) => {
  if (!meal) return null;

  // Extract ingredients and measures
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      ingredients.push({
        name: ingredient.trim(),
        measure: measure ? measure.trim() : ''
      });
    }
  }

  return {
    id: meal.idMeal,
    title: meal.strMeal,
    image: meal.strMealThumb,
    category: meal.strCategory,
    area: meal.strArea,
    instructions: meal.strInstructions,
    ingredients,
    tags: meal.strTags ? meal.strTags.split(',') : [],
    youtube: meal.strYoutube,
    source: meal.strSource,
    sourceAPI: 'TheMealDB'
  };
};

// Transform Edamam recipe to common format
export const transformEdamamRecipe = (hit) => {
  const recipe = hit.recipe;
  return {
    id: recipe.uri.split('#')[1],
    title: recipe.label,
    image: recipe.image,
    category: recipe.cuisineType?.[0] || 'Other',
    area: recipe.cuisineType?.[0] || '',
    instructions: recipe.url,
    ingredients: recipe.ingredients.map(ing => ({
      name: ing.food,
      measure: ing.text
    })),
    tags: [...(recipe.dietLabels || []), ...(recipe.healthLabels || [])],
    calories: Math.round(recipe.calories),
    servings: recipe.yield,
    prepTime: recipe.totalTime || 0,
    nutrition: {
      calories: Math.round(recipe.calories / recipe.yield),
      protein: Math.round(recipe.totalNutrients.PROCNT?.quantity || 0),
      carbs: Math.round(recipe.totalNutrients.CHOCDF?.quantity || 0),
      fat: Math.round(recipe.totalNutrients.FAT?.quantity || 0)
    },
    sourceAPI: 'Edamam'
  };
};

export default {
  mealDB: mealDBAPI,
  edamam: edamamAPI,
  transformMealDBRecipe,
  transformEdamamRecipe
};
