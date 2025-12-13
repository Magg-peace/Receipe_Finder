import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaCamera, FaTrash, FaClock, FaExclamationTriangle, FaCheckCircle, FaPlus, FaFilter, FaLightbulb, FaRecycle, FaUtensils } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';
import { format, differenceInDays } from 'date-fns';
import { toast } from 'react-toastify';
import { v4 as uuidv4 } from 'uuid';
import api from '../services/api';
import { trackPantryUpdate } from '../utils/challengeTracking';
import { FloatingIcon, BouncyCard } from '../components/Animations';

const Pantry = () => {
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  
  // Get user from auth context or localStorage
  const user = authUser || JSON.parse(localStorage.getItem('currentUser') || 'null');
  const userId = user?.id || 'guest';
  
  const [pantryItems, setPantryItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [detectedItemsList, setDetectedItemsList] = useState([]);
  const [filterMode, setFilterMode] = useState('all'); // all, expiring, expired, fresh
  const [sortBy, setSortBy] = useState('name'); // name, expiry, quantity
  const [suggestedRecipes, setSuggestedRecipes] = useState([]);
  const [loadingRecipes, setLoadingRecipes] = useState(false);
  const [showWasteTips, setShowWasteTips] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [model, setModel] = useState(null);
  const webcamRef = useRef(null);

  // Load TensorFlow model
  useEffect(() => {
    const loadModel = async () => {
      try {
        console.log('Loading COCO-SSD model...');
        const loadedModel = await cocoSsd.load();
        setModel(loadedModel);
        setModelLoaded(true);
        console.log('Model loaded successfully!');
        toast.success('🤖 AI Detection Ready!', { autoClose: 2000 });
      } catch (error) {
        console.error('Error loading model:', error);
        toast.error('Failed to load AI model. Using fallback detection.');
      }
    };
    loadModel();
  }, []);

  useEffect(() => {
    // Load items from localStorage when component mounts
    const saved = localStorage.getItem(`pantryItems_${userId}`);
    const items = saved ? JSON.parse(saved) : [];
    console.log(`Loading pantry for user ${userId}:`, items.length, 'items');
    setPantryItems(items);
  }, [userId]);

  useEffect(() => {
    // Save items to localStorage whenever they change
    console.log(`Saving ${pantryItems.length} items to localStorage for user ${userId}`);
    localStorage.setItem(`pantryItems_${userId}`, JSON.stringify(pantryItems));
    console.log('Saved successfully');
  }, [pantryItems, userId]);


  const handleAddIngredient = (e) => {
    e.preventDefault();
    const name = e.target.elements.ingredient.value.trim();
    const quantity = e.target.elements.quantity.value.trim();
    const unit = e.target.elements.unit.value.trim();
    const expiryDate = e.target.elements.expiryDate.value;

    if (!name) return;

    const newItem = {
      id: uuidv4(),
      user_id: userId,
      name,
      quantity: parseFloat(quantity) || 1,
      unit: unit || 'piece',
      expiry_date: expiryDate || null,
      category: categorizeIngredient(name),
      created_at: new Date().toISOString(),
    };

    const updatedItems = [newItem, ...pantryItems];
    setPantryItems(updatedItems);
    trackPantryUpdate(); // Track for challenges
    toast.success(`${name} added to pantry! 🎉`);
    e.target.reset();
  };

  const handleRemoveIngredient = (id) => {
    const updatedItems = pantryItems.filter(item => item.id !== id);
    setPantryItems(updatedItems);
    toast.success('Item removed from pantry 🗑️');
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
      case 'expired': return 'bg-red-100 border-red-300 text-red-700';
      case 'critical': return 'bg-orange-100 border-orange-300 text-orange-700';
      case 'warning': return 'bg-yellow-100 border-yellow-300 text-yellow-700';
      case 'fresh': return 'bg-teal-100 border-teal-300 text-teal-700';
      default: return 'bg-purple-100 border-purple-300 text-purple-700';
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
    console.log('captureAndRecognize called');
    console.log('User ID:', userId);
    console.log('Model loaded:', modelLoaded);
    
    if (!webcamRef.current) {
      toast.error('Camera not ready');
      return;
    }
    
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      toast.error('Failed to capture image');
      return;
    }

    setProcessing(true);
    setShowCamera(false);

    try {
      let detectedItems = [];
      let aiDetections = [];
      
      // Use TensorFlow model if loaded
      if (model && modelLoaded) {
        console.log('Using AI detection...');
        toast.info('🤖 AI analyzing image...', { autoClose: 1500 });
        
        // Create image element from screenshot
        const img = new Image();
        img.src = imageSrc;
        
        await new Promise((resolve) => {
          img.onload = resolve;
        });
        
        // Detect objects with lower threshold
        const predictions = await model.detect(img);
        console.log('Raw AI Predictions:', predictions);
        
        // Comprehensive food and grocery mapping
        const groceryMapping = {
          // Fruits
          'apple': 'Apples',
          'orange': 'Oranges', 
          'banana': 'Bananas',
          
          // Vegetables  
          'broccoli': 'Broccoli',
          'carrot': 'Carrots',
          
          // Beverages & Containers
          'bottle': 'Bottled Item',
          'wine glass': 'Beverages',
          'cup': 'Beverages',
          
          // Food items
          'hot dog': 'Hot Dogs',
          'pizza': 'Pizza',
          'donut': 'Donuts',
          'cake': 'Cake',
          'sandwich': 'Sandwiches',
          'bowl': 'Bowl of Food',
          
          // Kitchen items that indicate food presence
          'dining table': 'Table Items',
          'refrigerator': 'Fridge Items',
          'oven': 'Baked Goods',
          'microwave': 'Ready Meals',
          'sink': 'Fresh Produce',
          'potted plant': 'Herbs',
          'vase': 'Flowers/Herbs',
          
          // Items to ignore
          'person': null,
          'cell phone': null,
          'laptop': null,
          'keyboard': null,
          'mouse': null,
          'remote': null,
          'tv': null,
          'chair': null,
          'couch': null,
          'bed': null,
        };
        
        // Food-related keywords that indicate edible items
        const foodKeywords = ['food', 'fruit', 'vegetable', 'meat', 'bread', 'milk', 
                             'cheese', 'egg', 'fish', 'rice', 'pasta', 'sauce', 
                             'drink', 'juice', 'water', 'coffee', 'tea'];
        
        // Process ALL predictions with low threshold
        aiDetections = predictions.filter(p => p.score > 0.2);
        
        console.log('Filtered predictions (>20%):', aiDetections);
        
        // Map detected objects to grocery items
        for (const pred of aiDetections) {
          const className = pred.class.toLowerCase();
          
          // Check if explicitly mapped
          if (groceryMapping[className]) {
            detectedItems.push(groceryMapping[className]);
          } 
          // Check if it's null (ignored)
          else if (groceryMapping[className] === null) {
            continue;
          }
          // Check if class name contains food keywords
          else if (foodKeywords.some(keyword => className.includes(keyword))) {
            const formatted = pred.class
              .split(' ')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ');
            detectedItems.push(formatted);
          }
          // For any other detected object, treat as potential grocery item
          else {
            const formatted = pred.class
              .split(' ')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ');
            
            // Add with a prefix to make it clear it's detected
            detectedItems.push(formatted);
          }
        }
        
        // Remove duplicates
        detectedItems = [...new Set(detectedItems)];
        console.log('Mapped grocery items:', detectedItems);
        
        // Show what AI detected with confidence scores
        if (aiDetections.length > 0) {
          const detectionInfo = aiDetections
            .slice(0, 5) // Show top 5
            .map(p => `${p.class} (${Math.round(p.score * 100)}%)`)
            .join(', ');
          toast.info(`🔍 AI detected: ${detectionInfo}`, { autoClose: 5000 });
        }
      }
      
      // If AI didn't find anything, prompt user to add manually
      if (detectedItems.length === 0) {
        console.log('No items detected by AI');
        toast.warning('😕 No items detected. Try better lighting or add items manually.', { autoClose: 3000 });
        
        // Suggest that user can manually add common items
        const suggestions = [
          'Tomatoes', 'Onions', 'Potatoes', 'Carrots', 'Lettuce',
          'Milk', 'Eggs', 'Bread', 'Chicken', 'Rice', 'Apples'
        ];
        
        const shuffled = [...suggestions].sort(() => 0.5 - Math.random());
        detectedItems = shuffled.slice(0, 6);
        
        toast.info('💡 Showing suggested items. Edit names to match your items!', { autoClose: 3000 });
      }
      
      console.log('Final items to add:', detectedItems);

      // Create items - all editable
      const newItems = detectedItems.map((itemName, idx) => ({
        id: uuidv4(),
        user_id: userId,
        name: itemName,
        quantity: 1,
        unit: 'piece',
        category: categorizeIngredient(itemName),
        created_at: new Date().toISOString(),
        expiry_date: null
      }));

      console.log('Items ready for confirmation:', newItems);
      
      // Show confirmation dialog
      setDetectedItemsList(newItems);
      setShowConfirmation(true);
      
      const aiUsed = model && modelLoaded && aiDetections.length > 0;
      toast.success(
        `${aiUsed ? '🤖 AI found' : '📝 Suggested'} ${newItems.length} items! Edit names to match exactly.`, 
        { autoClose: 3000 }
      );
    } catch (error) {
      console.error('Detection Error:', error);
      toast.error(`Detection failed: ${error.message}`);
      
      // Even on error, show manual entry option
      setDetectedItemsList([{
        id: uuidv4(),
        user_id: userId,
        name: '',
        quantity: 1,
        unit: 'piece',
        category: 'Other',
        created_at: new Date().toISOString(),
        expiry_date: null
      }]);
      setShowConfirmation(true);
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmItems = () => {
    console.log('Confirming items:', detectedItemsList);
    console.log('Before update - pantryItems length:', pantryItems.length);
    
    // Add confirmed items to pantry
    const updatedItems = [...detectedItemsList, ...pantryItems];
    console.log('After merge - updatedItems length:', updatedItems.length);
    
    setPantryItems(updatedItems);
    setShowConfirmation(false);
    setDetectedItemsList([]);
    
    // Force immediate localStorage save as backup
    setTimeout(() => {
      const saved = localStorage.getItem(`pantryItems_${userId}`);
      console.log('Items in localStorage:', saved ? JSON.parse(saved).length : 0);
    }, 100);
    
    trackPantryUpdate(); // Track for challenges
    
    toast.success(`🎉 Added ${detectedItemsList.length} items to pantry!`, { autoClose: 2000 });
    toast.info('✅ Pantry updated successfully!', { autoClose: 2000 });
  };

  const handleUpdateDetectedItem = (id, field, value) => {
    setDetectedItemsList(detectedItemsList.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleRemoveDetectedItem = (id) => {
    setDetectedItemsList(detectedItemsList.filter(item => item.id !== id));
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
      const recipes = [];
      
      // Search for recipes using expiring ingredients
      for (const item of expiringItems.slice(0, 3)) {
        try {
          const results = await api.mealDB.searchByName(item.name);
          if (results && results.length > 0) {
            // Map API response to our format
            const mapped = results.slice(0, 2).map(r => ({
              id: r.idMeal,
              title: r.strMeal,
              image: r.strMealThumb,
              area: r.strArea,
              category: r.strCategory
            }));
            recipes.push(...mapped);
          }
        } catch (err) {
          console.log(`Couldn't find recipes for ${item.name}`);
        }
      }
      
      // Remove duplicates
      const uniqueRecipes = recipes.filter((recipe, index, self) => 
        index === self.findIndex(r => r.id === recipe.id)
      );
      
      setSuggestedRecipes(uniqueRecipes.slice(0, 4));
      
      if (uniqueRecipes.length > 0) {
        toast.success(`🍳 Found ${uniqueRecipes.length} recipes using ${expiringItems.map(i => i.name).join(', ')}!`);
      } else {
        toast.info('No specific recipes found. Try searching manually!');
      }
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
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">My Smart Pantry</h1>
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
            className="bg-gradient-to-r from-teal-300 to-teal-400 text-teal-900 px-6 py-3 rounded-lg hover:from-teal-400 hover:to-teal-500 transition flex items-center gap-2 shadow-md font-medium"
          >
            <FaRecycle />
            Waste Tips
          </button>
          <button
            onClick={() => setShowCamera(!showCamera)}
            className="bg-gradient-to-r from-pink-400 to-purple-400 text-white px-6 py-3 rounded-lg hover:from-pink-500 hover:to-purple-500 transition flex items-center gap-2 shadow-md font-medium"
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
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold dark:text-white">Scan Your Pantry Items</h3>
                {modelLoaded && (
                  <span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full flex items-center gap-2">
                    🤖 AI Ready
                  </span>
                )}
              </div>
              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full rounded-lg mb-4"
              />
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {modelLoaded 
                  ? '✨ AI-powered detection will identify food items in real-time' 
                  : '📷 Point camera at your pantry items and capture'}
              </p>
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

      {/* Confirmation Dialog for Detected Items */}
      <AnimatePresence>
        {showConfirmation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-2xl font-bold mb-4 dark:text-white flex items-center gap-2">
                <FaCamera className="text-orange-500" />
                Detected Items - Review & Edit
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                We detected the following items. You can edit names, quantities, or remove items before adding to your pantry.
              </p>
              
              <div className="space-y-4 mb-6">
                {detectedItemsList.map((item, index) => (
                  <div key={item.id} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 border-2 border-gray-200 dark:border-gray-600">
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">🥬</div>
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleUpdateDetectedItem(item.id, 'name', e.target.value)}
                          className="px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500"
                          placeholder="Item name"
                        />
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleUpdateDetectedItem(item.id, 'quantity', parseFloat(e.target.value) || 1)}
                          className="px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500"
                          placeholder="Quantity"
                        />
                        <input
                          type="text"
                          value={item.unit}
                          onChange={(e) => handleUpdateDetectedItem(item.id, 'unit', e.target.value)}
                          className="px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500"
                          placeholder="Unit"
                        />
                        <input
                          type="date"
                          value={item.expiry_date || ''}
                          onChange={(e) => handleUpdateDetectedItem(item.id, 'expiry_date', e.target.value)}
                          min={format(new Date(), 'yyyy-MM-dd')}
                          className="px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-orange-500"
                          placeholder="Expiry date"
                        />
                      </div>
                      <button
                        onClick={() => handleRemoveDetectedItem(item.id)}
                        className="text-red-500 hover:text-red-700 p-2"
                        title="Remove item"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleConfirmItems}
                  disabled={detectedItemsList.length === 0}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                >
                  ✓ Add {detectedItemsList.length} Items to Pantry
                </button>
                <button
                  onClick={() => {
                    setShowConfirmation(false);
                    setDetectedItemsList([]);
                    toast.info('Cancelled - no items added');
                  }}
                  className="px-6 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Ingredient Form */}
      <form onSubmit={handleAddIngredient} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-8">
        <h3 className="text-lg font-bold mb-4 dark:text-white">Add Items to Pantry</h3>
        
        {/* Quick Add Suggestions */}
        <div className="mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Quick Add Common Items:</p>
          <div className="flex flex-wrap gap-2">
            {['Milk', 'Eggs', 'Bread', 'Chicken', 'Rice', 'Tomatoes', 'Onions', 'Potatoes', 'Cheese', 'Butter', 'Flour', 'Sugar'].map(item => (
              <button
                key={item}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  const form = e.target.closest('form');
                  form.elements.ingredient.value = item;
                }}
                className="px-3 py-1.5 text-sm bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full hover:bg-orange-200 dark:hover:bg-orange-900/50 transition"
              >
                + {item}
              </button>
            ))}
          </div>
        </div>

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
