// Challenge Tracking Utilities

/**
 * Track recipe completion and update user profile for challenges
 */
export const trackRecipeCompletion = (recipe) => {
  try {
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    
    // Initialize metrics if not present
    const updatedProfile = {
      ...userProfile,
      recipesTried: (userProfile.recipesTried || 0) + 1,
      points: (userProfile.points || 0) + 10, // Base points for completing a recipe
      level: Math.floor(((userProfile.points || 0) + 10) / 500) + 1,
      lastRecipeDate: new Date().toISOString(),
    };
    
    // Track cuisines tried
    if (recipe.area || recipe.cuisine) {
      const cuisinesTried = new Set(userProfile.cuisinesTried || []);
      cuisinesTried.add(recipe.area || recipe.cuisine);
      updatedProfile.cuisinesTried = cuisinesTried.size;
      updatedProfile.cuisinesTriedList = Array.from(cuisinesTried);
    }
    
    // Track healthy recipes (if category contains certain keywords)
    const healthyKeywords = ['healthy', 'salad', 'vegetable', 'fruit', 'vegan', 'vegetarian'];
    const isHealthy = healthyKeywords.some(keyword => 
      (recipe.category || '').toLowerCase().includes(keyword) ||
      (recipe.tags || []).some(tag => tag.toLowerCase().includes(keyword))
    );
    if (isHealthy) {
      updatedProfile.healthyRecipes = (userProfile.healthyRecipes || 0) + 1;
    }
    
    // Track streak
    const lastDate = userProfile.lastRecipeDate ? new Date(userProfile.lastRecipeDate) : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (lastDate) {
      lastDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        // Consecutive day - increment streak
        updatedProfile.streak = (userProfile.streak || 0) + 1;
      } else if (diffDays === 0) {
        // Same day - keep streak
        updatedProfile.streak = userProfile.streak || 1;
      } else {
        // Streak broken - reset to 1
        updatedProfile.streak = 1;
      }
    } else {
      updatedProfile.streak = 1;
    }
    
    // Save to localStorage
    localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
    
    return {
      success: true,
      pointsEarned: 10,
      newLevel: updatedProfile.level,
      newPoints: updatedProfile.points,
      streak: updatedProfile.streak
    };
  } catch (error) {
    console.error('Error tracking recipe completion:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Track when user adds item to favorites
 */
export const trackFavoriteAdded = () => {
  try {
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    const updatedProfile = {
      ...userProfile,
      totalFavorites: favorites.length,
    };
    
    localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
    return { success: true };
  } catch (error) {
    console.error('Error tracking favorite:', error);
    return { success: false };
  }
};

/**
 * Track when user completes meal planning for a week
 */
export const trackWeekPlanned = () => {
  try {
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    
    const updatedProfile = {
      ...userProfile,
      weeksPlanned: (userProfile.weeksPlanned || 0) + 1,
      points: (userProfile.points || 0) + 50, // Bonus points for meal planning
      level: Math.floor(((userProfile.points || 0) + 50) / 500) + 1,
    };
    
    localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
    return { 
      success: true, 
      pointsEarned: 50,
      newLevel: updatedProfile.level 
    };
  } catch (error) {
    console.error('Error tracking week planned:', error);
    return { success: false };
  }
};

/**
 * Track when user adds items to pantry
 */
export const trackPantryUpdate = () => {
  try {
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    const pantryItems = JSON.parse(localStorage.getItem('pantryItems') || '[]');
    
    const updatedProfile = {
      ...userProfile,
      pantryItems: pantryItems.length,
    };
    
    localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
    return { success: true };
  } catch (error) {
    console.error('Error tracking pantry:', error);
    return { success: false };
  }
};

/**
 * Track recipe sharing
 */
export const trackRecipeShared = () => {
  try {
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    
    const updatedProfile = {
      ...userProfile,
      recipesShared: (userProfile.recipesShared || 0) + 1,
      points: (userProfile.points || 0) + 20,
      level: Math.floor(((userProfile.points || 0) + 20) / 500) + 1,
    };
    
    localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
    return { 
      success: true, 
      pointsEarned: 20,
      newLevel: updatedProfile.level 
    };
  } catch (error) {
    console.error('Error tracking share:', error);
    return { success: false };
  }
};

/**
 * Track waste reduction (using items before expiry)
 */
export const trackWasteReduction = () => {
  try {
    const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    
    const updatedProfile = {
      ...userProfile,
      wasteReduction: (userProfile.wasteReduction || 0) + 1,
      points: (userProfile.points || 0) + 15,
      level: Math.floor(((userProfile.points || 0) + 15) / 500) + 1,
    };
    
    localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
    return { 
      success: true, 
      pointsEarned: 15,
      newLevel: updatedProfile.level 
    };
  } catch (error) {
    console.error('Error tracking waste reduction:', error);
    return { success: false };
  }
};
