import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaCamera, FaTrash, FaClock, FaExclamationTriangle, FaCheckCircle, FaPlus, FaFilter, FaLightbulb, FaRecycle, FaUtensils } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import Tesseract from 'tesseract.js';
import { format, differenceInDays } from 'date-fns';
import { toast } from 'react-toastify';
import { v4 as uuidv4 } from 'uuid';
import api from '../services/api';

const Pantry = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pantryItems, setPantryItems] = useState(() => {
    const saved = localStorage.getItem('pantryItems');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [filterMode, setFilterMode] = useState('all'); // all, expiring, expired, fresh
  const [sortBy, setSortBy] = useState('name'); // name, expiry, quantity
  const [suggestedRecipes, setSuggestedRecipes] = useState([]);
  const [loadingRecipes, setLoadingRecipes] = useState(false);
  const [showWasteTips, setShowWasteTips] = useState(false);
  const webcamRef = useRef(null);

  useEffect(() => {
    // Filter items for the current user and save to localStorage
    if (user) {
      const userPantryItems = pantryItems.filter(item => item.user_id === user.id);
      localStorage.setItem(`pantryItems_${user.id}`, JSON.stringify(userPantryItems));
    }
  }, [pantryItems, user]);

  useEffect(() => {
    // Load items from localStorage when user changes
    if (user) {
      const saved = localStorage.getItem(`pantryItems_${user.id}`);
      setPantryItems(saved ? JSON.parse(saved) : []);
    } else {
      setPantryItems([]);
    }
  }, [user]);


  const handleAddIngredient = (e) => {
    e.preventDefault();
    const name = e.target.elements.ingredient.value.trim();
    const quantity = e.target.elements.quantity.value.trim();
    const unit = e.target.elements.unit.value.trim();
    const expiryDate = e.target.elements.expiryDate.value;

    if (!name) return;

    const newItem = {
      id: uuidv4(),
      user_id: user.id,
      name,
      quantity: parseFloat(quantity) || 1,
      unit: unit || 'piece',
      expiry_date: expiryDate || null,
      category: categorizeIngredient(name),
      created_at: new Date().toISOString(),
    };

    setPantryItems([newItem, ...pantryItems]);
    toast.success(`${name} added to pantry`);
    e.target.reset();
  };

  const handleRemoveIngredient = (id) => {
    setPantryItems(pantryItems.filter(item => item.id !== id));
    toast.success('Item removed from pantry');
  };

  const categorizeIngredient = (name) => {
    const categories = {
      'Dairy': ['milk', 'cheese', 'butter', 'yogurt', 'cream'],
      'Vegetables': ['tomato', 'onion', 'carrot', 'potato', 'lettuce', 'spinach'],
      'Fruits': ['apple', 'banana', 'orange', 'grape', 'berry'],
      'Meat': ['chicken', 'beef', 'pork', 'lamb', 'turkey'],
      'Grains': ['rice', 'pasta', 'bread', 'flour', 'oats'],
      'Spices': ['salt', 'pepper', 'cumin', 'paprika', 'cinnamon']
    };

    const lowerName = name.toLowerCase();
    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => lowerName.includes(keyword))) {
        return category;
      }
    }
    return 'Other';
  };

  const getExpiryStatus = (expiryDate) => {
    if (!expiryDate) return 'none';
    
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = differenceInDays(expiry, today);

    if (daysUntilExpiry < 0) return 'expired';
    if (daysUntilExpiry <= 3) return 'critical';
    if (daysUntilExpiry <= 7) return 'warning';
    return 'fresh';
  };

  const getExpiryColor = (status) => {
    switch (status) {
      case 'expired': return 'bg-red-100 border-red-500 text-red-800';
      case 'critical': return 'bg-orange-100 border-orange-500 text-orange-800';
      case 'warning': return 'bg-yellow-100 border-yellow-500 text-yellow-800';
      case 'fresh': return 'bg-green-100 border-green-500 text-green-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getExpiryIcon = (status) => {
    switch (status) {
      case 'expired': return <FaExclamationTriangle className="text-red-500" />;
      case 'critical': return <FaExclamationTriangle className="text-orange-500" />;
      case 'warning': return <FaClock className="text-yellow-500" />;
      case 'fresh': return <FaCheckCircle className="text-green-500" />;
      default: return null;
    }
  };

  const captureAndRecognize = async () => {
    if (!webcamRef.current) return;
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    setProcessing(true);
    setShowCamera(false);

    try {
      const { data: { text } } = await Tesseract.recognize(imageSrc, 'eng');
      
      const words = text.split(/\s+/).filter(word => word.length > 3);
      const uniqueWords = [...new Set(words)];

      const newItems = uniqueWords.slice(0, 5).map(word => ({
        id: uuidv4(),
        user_id: user.id,
        name: word,
        quantity: 1,
        unit: 'piece',
        category: categorizeIngredient(word),
        created_at: new Date().toISOString(),
      }));

      setPantryItems([...newItems, ...pantryItems]);
      toast.success(`Recognized ${newItems.length} items!`);
    } catch (error) {
      console.error('OCR Error:', error);
      toast.error('Failed to recognize ingredients');
    } finally {
      setProcessing(false);
    }
  };

  const getFilteredAndSortedItems = () => {
    let filtered = [...pantryItems];

    if (filterMode === 'expiring') {
      filtered = filtered.filter(item => {
        const status = getExpiryStatus(item.expiry_date);
        return status === 'critical' || status === 'warning';
      });
    } else if (filterMode === 'expired') {
      filtered = filtered.filter(item => getExpiryStatus(item.expiry_date) === 'expired');
    } else if (filterMode === 'fresh') {
      filtered = filtered.filter(item => getExpiryStatus(item.expiry_date) === 'fresh');
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'expiry':
          if (!a.expiry_date) return 1;
          if (!b.expiry_date) return -1;
          return new Date(a.expiry_date) - new Date(b.expiry_date);
        case 'quantity':
          return b.quantity - a.quantity;
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  };

  const filteredItems = getFilteredAndSortedItems();
  const expiringCount = pantryItems.filter(item => {
    const status = getExpiryStatus(item.expiry_date);
    return status === 'critical' || status === 'warning';
  }).length;

  // Fetch recipe suggestions for expiring items
  const fetchRecipeSuggestions = async () => {
    const expiringItems = pantryItems.filter(item => {
      const status = getExpiryStatus(item.expiry_date);
      return status === 'critical' || status === 'warning';
    });

    if (expiringItems.length === 0) {
      toast.info('No expiring items to use');
      return;
    }

    setLoadingRecipes(true);
    try {
      // Search for recipes using expiring ingredients
      const searchQuery = expiringItems.slice(0, 3).map(item => item.name).join(',');
      const recipes = await api.mealDB.searchRecipes(searchQuery);
      setSuggestedRecipes(recipes.slice(0, 4));
      toast.success(`Found ${recipes.length} recipes using your expiring items!`);
    } catch (error) {
      console.error('Error fetching recipes:', error);
      toast.error('Failed to fetch recipe suggestions');
    } finally {
      setLoadingRecipes(false);
    }
  };

  // Waste reduction tips database
  const wasteTips = [
    {
      icon: '🥬',
      title: 'Freeze Before It\'s Too Late',
      tip: 'Many vegetables can be blanched and frozen. Herbs can be frozen in ice cube trays with olive oil.'
    },
    {
      icon: '🍞',
      title: 'Stale Bread Solutions',
      tip: 'Turn stale bread into breadcrumbs, croutons, or bread pudding instead of throwing it away.'
    },
    {
      icon: '🥛',
      title: 'Dairy Rescue',
      tip: 'Sour milk? Use it for baking! It works great in pancakes, muffins, and cakes.'
    },
    {
      icon: '🍌',
      title: 'Overripe Fruits',
      tip: 'Blend overripe bananas into smoothies, bake banana bread, or freeze for later use.'
    },
    {
      icon: '♻️',
      title: 'Veggie Scraps Stock',
      tip: 'Save vegetable peels and scraps in the freezer to make homemade vegetable stock.'
    },
    {
      icon: '🥗',
      title: 'Wilted Greens',
      tip: 'Wilted greens are perfect for soups, stir-fries, or green smoothies.'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">My Smart Pantry</h1>
          {expiringCount > 0 && (
            <p className="text-orange-600 dark:text-orange-400 mt-2 flex items-center gap-2">
              <FaExclamationTriangle />
              {expiringCount} item{expiringCount > 1 ? 's' : ''} expiring soon
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowWasteTips(!showWasteTips)}
            className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition flex items-center gap-2"
          >
            <FaRecycle />
            Waste Tips
          </button>
          <button
            onClick={() => setShowCamera(!showCamera)}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition flex items-center gap-2"
          >
            <FaCamera />
            Scan Items
          </button>
        </div>
      </div>

      {/* Waste Reduction Tips */}
      <AnimatePresence>
        {showWasteTips && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 border-2 border-green-300 dark:border-green-700 rounded-2xl p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-green-800 dark:text-green-300 flex items-center gap-2">
                <FaLightbulb className="text-2xl" />
                Food Waste Reduction Tips
              </h3>
              <button
                onClick={() => setShowWasteTips(false)}
                className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {wasteTips.map((tip, idx) => (
                <div key={idx} className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                  <div className="text-3xl mb-2">{tip.icon}</div>
                  <h4 className="font-bold text-green-700 dark:text-green-300 mb-1">{tip.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{tip.tip}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recipe Suggestions for Expiring Items */}
      {expiringCount > 0 && (
        <div className="mb-6 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/30 border-2 border-orange-300 dark:border-orange-700 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-xl font-bold text-orange-800 dark:text-orange-300 flex items-center gap-2">
                <FaUtensils />
                Use Expiring Items
              </h3>
              <p className="text-sm text-orange-600 dark:text-orange-400 mt-1">
                Cook before they go bad and reduce waste!
              </p>
            </div>
            <button
              onClick={fetchRecipeSuggestions}
              disabled={loadingRecipes}
              className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition disabled:opacity-50"
            >
              {loadingRecipes ? 'Finding Recipes...' : 'Find Recipes'}
            </button>
          </div>

          {suggestedRecipes.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              {suggestedRecipes.map((recipe) => (
                <motion.div
                  key={recipe.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={() => navigate(`/recipe/${recipe.id}`)}
                  className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-lg cursor-pointer hover:scale-105 transition"
                >
                  <img src={recipe.image} alt={recipe.title} className="w-full h-32 object-cover" />
                  <div className="p-3">
                    <h4 className="font-bold text-sm dark:text-white line-clamp-2">{recipe.title}</h4>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Camera Modal */}
      <AnimatePresence>
        {showCamera && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-2xl w-full">
              <h3 className="text-2xl font-bold mb-4 dark:text-white">Scan Your Pantry Items</h3>
              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full rounded-lg mb-4"
              />
              <div className="flex gap-4">
                <button
                  onClick={captureAndRecognize}
                  disabled={processing}
                  className="flex-1 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition disabled:opacity-50"
                >
                  {processing ? 'Processing...' : 'Capture & Recognize'}
                </button>
                <button
                  onClick={() => setShowCamera(false)}
                  className="px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Ingredient Form */}
      <form onSubmit={handleAddIngredient} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            name="ingredient"
            type="text"
            placeholder="Ingredient name"
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500"
            required
          />
          <input
            name="quantity"
            type="number"
            step="0.1"
            placeholder="Quantity"
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500"
          />
          <input
            name="unit"
            type="text"
            placeholder="Unit (kg, L, pieces)"
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500"
          />
          <input
            name="expiryDate"
            type="date"
            min={format(new Date(), 'yyyy-MM-dd')}
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <button type="submit" className="mt-4 w-full bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition flex items-center justify-center gap-2">
          <FaPlus />
          Add to Pantry
        </button>
      </form>

      {/* Filters and Sorting */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex items-center gap-2">
          <FaFilter className="text-gray-600 dark:text-gray-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter:</span>
          <div className="flex gap-2">
            {['all', 'expiring', 'expired', 'fresh'].map(mode => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  filterMode === mode
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm"
          >
            <option value="name">Name</option>
            <option value="expiry">Expiry Date</option>
            <option value="quantity">Quantity</option>
          </select>
        </div>
      </div>

      {/* Pantry Items */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
        </div>
      ) : filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const expiryStatus = getExpiryStatus(item.expiry_date);
            const daysLeft = item.expiry_date ? differenceInDays(new Date(item.expiry_date), new Date()) : null;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-4 rounded-xl border-2 ${getExpiryColor(expiryStatus)} dark:bg-opacity-20`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-lg capitalize dark:text-white">{item.name}</h3>
                    <p className="text-sm opacity-75 dark:text-gray-300">{item.category}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveIngredient(item.id)}
                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <FaTrash />
                  </button>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-semibold dark:text-white">
                    {item.quantity} {item.unit}
                  </span>
                </div>
                {item.expiry_date && (
                  <div className="flex items-center gap-2 mt-2 text-sm">
                    {getExpiryIcon(expiryStatus)}
                    <span className="dark:text-white">
                      {expiryStatus === 'expired'
                        ? 'Expired'
                        : `Expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`}
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-2xl">
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            {filterMode === 'all'
              ? 'Your pantry is empty. Add some ingredients!'
              : `No ${filterMode} items found`}
          </p>
        </div>
      )}
    </div>
  );
};

export default Pantry;
