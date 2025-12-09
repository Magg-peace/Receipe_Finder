// Ingredient Substitution Engine

export const substitutionDatabase = {
  // Dairy Substitutions
  'milk': [
    { substitute: 'almond milk', ratio: '1:1', notes: 'Best for baking and smoothies' },
    { substitute: 'coconut milk', ratio: '1:1', notes: 'Adds coconut flavor' },
    { substitute: 'oat milk', ratio: '1:1', notes: 'Creamy texture, neutral flavor' },
    { substitute: 'soy milk', ratio: '1:1', notes: 'High protein alternative' }
  ],
  'butter': [
    { substitute: 'coconut oil', ratio: '1:1', notes: 'For high-heat cooking' },
    { substitute: 'olive oil', ratio: '3/4 cup oil per 1 cup butter', notes: 'For sautéing' },
    { substitute: 'applesauce', ratio: '1:1', notes: 'For baking, reduces calories' },
    { substitute: 'greek yogurt', ratio: '1:1', notes: 'For baking, adds protein' }
  ],
  'cheese': [
    { substitute: 'nutritional yeast', ratio: '1/4 cup per 1 cup cheese', notes: 'Vegan, cheesy flavor' },
    { substitute: 'cashew cheese', ratio: '1:1', notes: 'Creamy vegan option' },
    { substitute: 'tofu', ratio: '1:1', notes: 'High protein, mild flavor' }
  ],
  'cream': [
    { substitute: 'coconut cream', ratio: '1:1', notes: 'Rich and creamy' },
    { substitute: 'cashew cream', ratio: '1:1', notes: 'Smooth texture' },
    { substitute: 'silken tofu', ratio: '1:1 blended', notes: 'Low fat option' }
  ],
  'yogurt': [
    { substitute: 'sour cream', ratio: '1:1', notes: 'Similar tanginess' },
    { substitute: 'coconut yogurt', ratio: '1:1', notes: 'Dairy-free option' },
    { substitute: 'buttermilk', ratio: '1:1', notes: 'For baking' }
  ],

  // Protein Substitutions
  'chicken': [
    { substitute: 'turkey', ratio: '1:1', notes: 'Leaner option' },
    { substitute: 'tofu', ratio: '1:1', notes: 'Vegetarian, absorbs flavors' },
    { substitute: 'chickpeas', ratio: '1:1', notes: 'Plant-based protein' },
    { substitute: 'seitan', ratio: '1:1', notes: 'Meat-like texture' }
  ],
  'beef': [
    { substitute: 'ground turkey', ratio: '1:1', notes: 'Lower fat content' },
    { substitute: 'lentils', ratio: '1:1', notes: 'Vegetarian, high fiber' },
    { substitute: 'mushrooms', ratio: '1:1', notes: 'Umami flavor' },
    { substitute: 'tempeh', ratio: '1:1', notes: 'Firm texture, nutty flavor' }
  ],
  'pork': [
    { substitute: 'chicken thighs', ratio: '1:1', notes: 'Similar fat content' },
    { substitute: 'jackfruit', ratio: '1:1', notes: 'Pulled pork alternative' },
    { substitute: 'turkey bacon', ratio: '1:1', notes: 'Lower fat bacon' }
  ],
  'fish': [
    { substitute: 'tofu', ratio: '1:1', notes: 'Firm tofu for grilling' },
    { substitute: 'hearts of palm', ratio: '1:1', notes: 'Flaky texture' },
    { substitute: 'chickpeas', ratio: '1:1', notes: 'For fish cakes' }
  ],
  'eggs': [
    { substitute: 'flax eggs', ratio: '1 tbsp flaxseed + 3 tbsp water per egg', notes: 'For baking' },
    { substitute: 'chia eggs', ratio: '1 tbsp chia + 3 tbsp water per egg', notes: 'Binding agent' },
    { substitute: 'applesauce', ratio: '1/4 cup per egg', notes: 'For sweet baking' },
    { substitute: 'banana', ratio: '1/4 cup mashed per egg', notes: 'Adds sweetness' },
    { substitute: 'aquafaba', ratio: '3 tbsp per egg', notes: 'Vegan meringue' }
  ],

  // Grains & Flours
  'all-purpose flour': [
    { substitute: 'whole wheat flour', ratio: '1:1', notes: 'More fiber, denser' },
    { substitute: 'almond flour', ratio: '1:1', notes: 'Gluten-free, nutty' },
    { substitute: 'coconut flour', ratio: '1/4 cup per 1 cup flour', notes: 'Highly absorbent' },
    { substitute: 'oat flour', ratio: '1:1', notes: 'Gluten-free option' }
  ],
  'white rice': [
    { substitute: 'brown rice', ratio: '1:1', notes: 'More fiber, longer cook time' },
    { substitute: 'quinoa', ratio: '1:1', notes: 'Complete protein' },
    { substitute: 'cauliflower rice', ratio: '1:1', notes: 'Low-carb option' },
    { substitute: 'wild rice', ratio: '1:1', notes: 'Nutty flavor' }
  ],
  'pasta': [
    { substitute: 'zucchini noodles', ratio: '1:1', notes: 'Low-carb, spiralized' },
    { substitute: 'whole wheat pasta', ratio: '1:1', notes: 'Higher fiber' },
    { substitute: 'chickpea pasta', ratio: '1:1', notes: 'Gluten-free, high protein' },
    { substitute: 'spaghetti squash', ratio: '1:1', notes: 'Low-calorie alternative' }
  ],
  'bread': [
    { substitute: 'lettuce wraps', ratio: '1 leaf per slice', notes: 'Low-carb' },
    { substitute: 'sweet potato slices', ratio: '1:1', notes: 'Gluten-free toast' },
    { substitute: 'portobello mushroom', ratio: '1 cap per bun', notes: 'Burger alternative' }
  ],

  // Sweeteners
  'sugar': [
    { substitute: 'honey', ratio: '3/4 cup per 1 cup sugar', notes: 'Natural sweetener' },
    { substitute: 'maple syrup', ratio: '3/4 cup per 1 cup sugar', notes: 'Rich flavor' },
    { substitute: 'stevia', ratio: '1 tsp per 1 cup sugar', notes: 'Zero calorie' },
    { substitute: 'coconut sugar', ratio: '1:1', notes: 'Lower glycemic index' },
    { substitute: 'dates', ratio: '1:1 blended', notes: 'Whole food sweetener' }
  ],

  // Oils & Fats
  'vegetable oil': [
    { substitute: 'olive oil', ratio: '1:1', notes: 'Heart-healthy' },
    { substitute: 'avocado oil', ratio: '1:1', notes: 'High smoke point' },
    { substitute: 'coconut oil', ratio: '1:1', notes: 'For baking' },
    { substitute: 'applesauce', ratio: '1:1', notes: 'For baking, fat-free' }
  ],

  // Vegetables
  'onion': [
    { substitute: 'shallots', ratio: '1:1', notes: 'Milder, sweeter' },
    { substitute: 'leeks', ratio: '1:1', notes: 'Delicate onion flavor' },
    { substitute: 'green onions', ratio: '1:1', notes: 'Milder taste' }
  ],
  'garlic': [
    { substitute: 'garlic powder', ratio: '1/8 tsp per clove', notes: 'Dried alternative' },
    { substitute: 'shallots', ratio: '1:1', notes: 'Similar pungency' },
    { substitute: 'ginger', ratio: '1:1', notes: 'Different but aromatic' }
  ],
  'tomatoes': [
    { substitute: 'tomato paste + water', ratio: '1 tbsp paste + 3 tbsp water per 1 cup', notes: 'Concentrated flavor' },
    { substitute: 'red bell peppers', ratio: '1:1', notes: 'Sweet alternative' },
    { substitute: 'canned tomatoes', ratio: '1:1', notes: 'Convenient option' }
  ],

  // Condiments
  'soy sauce': [
    { substitute: 'tamari', ratio: '1:1', notes: 'Gluten-free' },
    { substitute: 'coconut aminos', ratio: '1:1', notes: 'Soy-free, lower sodium' },
    { substitute: 'worcestershire sauce', ratio: '1:1', notes: 'Similar umami' }
  ],
  'mayo': [
    { substitute: 'greek yogurt', ratio: '1:1', notes: 'Protein-rich, tangy' },
    { substitute: 'avocado', ratio: '1:1 mashed', notes: 'Creamy, healthy fats' },
    { substitute: 'hummus', ratio: '1:1', notes: 'For sandwiches' }
  ]
};

// Get substitutions for a specific ingredient
export const getSubstitutions = (ingredient) => {
  const normalizedIngredient = ingredient.toLowerCase().trim();
  
  // Direct match
  if (substitutionDatabase[normalizedIngredient]) {
    return substitutionDatabase[normalizedIngredient];
  }

  // Partial match
  for (const [key, value] of Object.entries(substitutionDatabase)) {
    if (normalizedIngredient.includes(key) || key.includes(normalizedIngredient)) {
      return value;
    }
  }

  return null;
};

// Get substitutions based on dietary preferences
export const getSubstitutionsForDiet = (ingredient, dietaryPreference) => {
  const allSubs = getSubstitutions(ingredient);
  if (!allSubs) return null;

  const dietFilters = {
    'Vegetarian': (sub) => !['beef', 'chicken', 'pork', 'fish', 'turkey'].some(meat => 
      sub.substitute.toLowerCase().includes(meat)
    ),
    'Vegan': (sub) => {
      const nonVegan = ['milk', 'butter', 'cheese', 'cream', 'yogurt', 'egg', 'honey', 'turkey', 'chicken', 'beef', 'fish'];
      return !nonVegan.some(item => sub.substitute.toLowerCase().includes(item));
    },
    'Gluten-Free': (sub) => {
      const glutenFree = ['gluten-free', 'almond', 'coconut', 'quinoa', 'rice', 'chickpea'];
      return glutenFree.some(term => sub.substitute.toLowerCase().includes(term) || sub.notes.toLowerCase().includes(term));
    },
    'Dairy-Free': (sub) => {
      const dairy = ['milk', 'butter', 'cheese', 'cream', 'yogurt'];
      return !dairy.some(item => sub.substitute.toLowerCase().includes(item));
    },
    'Keto': (sub) => {
      const lowCarb = ['cauliflower', 'zucchini', 'almond', 'coconut', 'olive oil', 'avocado'];
      return lowCarb.some(term => sub.substitute.toLowerCase().includes(term));
    },
    'Paleo': (sub) => {
      const nonPaleo = ['pasta', 'rice', 'bread', 'sugar', 'flour'];
      return !nonPaleo.some(item => sub.substitute.toLowerCase().includes(item));
    }
  };

  if (dietFilters[dietaryPreference]) {
    return allSubs.filter(dietFilters[dietaryPreference]);
  }

  return allSubs;
};

// Generate smart substitutions for entire recipe
export const generateRecipeSubstitutions = (ingredients, userPreferences = {}) => {
  const { dietaryPreference, allergies = [] } = userPreferences;
  const substitutions = {};

  ingredients.forEach(ingredient => {
    const ingredientName = ingredient.name || ingredient;
    
    // Check for allergies
    const hasAllergy = allergies.some(allergen => 
      ingredientName.toLowerCase().includes(allergen.toLowerCase())
    );

    if (hasAllergy || dietaryPreference) {
      const subs = dietaryPreference 
        ? getSubstitutionsForDiet(ingredientName, dietaryPreference)
        : getSubstitutions(ingredientName);

      if (subs && subs.length > 0) {
        substitutions[ingredientName] = subs[0]; // Return best match
      }
    }
  });

  return substitutions;
};

export default {
  substitutionDatabase,
  getSubstitutions,
  getSubstitutionsForDiet,
  generateRecipeSubstitutions
};
