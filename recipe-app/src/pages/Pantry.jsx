import React, { useState, useEffect, useRef } from 'react';
import { usePantry } from '../contexts/PantryContext';
import { useAuth } from '../contexts/AuthContext';
import { FaCamera, FaTrash, FaClock, FaExclamationTriangle, FaCheckCircle, FaPlus, FaFilter } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import Tesseract from 'tesseract.js';
import { format, differenceInDays, addDays, isBefore, isAfter } from 'date-fns';
import supabase from '../config/supabase';
import { toast } from 'react-toastify';

const Pantry = () => {
  const { user } = useAuth();
  const { pantry, addIngredient, removeIngredient } = usePantry();
  const [pantryItems, setPantryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [filterMode, setFilterMode] = useState('all'); // all, expiring, expired, fresh
  const [sortBy, setSortBy] = useState('name'); // name, expiry, quantity
  const webcamRef = useRef(null);

  // Load pantry items from Supabase
  useEffect(() => {
    if (user) {
      loadPantryItems();
    }
  }, [user]);

  const loadPantryItems = async () => {
    try {
      const { data, error } = await supabase
        .from('pantry_items')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPantryItems(data || []);
    } catch (error) {
      console.error('Error loading pantry items:', error);
      toast.error('Failed to load pantry items');
    } finally {
      setLoading(false);
    }
  };

  const handleAddIngredient = async (e) => {
    e.preventDefault();
    const name = e.target.elements.ingredient.value.trim();
    const quantity = e.target.elements.quantity.value.trim();
    const unit = e.target.elements.unit.value.trim();
    const expiryDate = e.target.elements.expiryDate.value;

    if (!name) return;

    try {
      const { data, error } = await supabase
        .from('pantry_items')
        .insert([{
          user_id: user.id,
          name,
          quantity: parseFloat(quantity) || 1,
          unit: unit || 'piece',
          expiry_date: expiryDate || null,
          category: categorizeIngredient(name)
        }])
        .select();

      if (error) throw error;
      setPantryItems([data[0], ...pantryItems]);
      toast.success(`${name} added to pantry`);
      e.target.reset();
    } catch (error) {
      console.error('Error adding ingredient:', error);
      toast.error('Failed to add ingredient');
    }
  };

  const handleRemoveIngredient = async (id) => {
    try {
      const { error } = await supabase
        .from('pantry_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setPantryItems(pantryItems.filter(item => item.id !== id));
      toast.success('Item removed from pantry');
    } catch (error) {
      console.error('Error removing ingredient:', error);
      toast.error('Failed to remove ingredient');
    }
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
    const imageSrc = webcamRef.current.getScreenshot();
    setProcessing(true);
    setShowCamera(false);

    try {
      const { data: { text } } = await Tesseract.recognize(imageSrc, 'eng');
      
      // Extract ingredients from text (simple word extraction)
      const words = text.split(/\s+/).filter(word => word.length > 3);
      const uniqueWords = [...new Set(words)];

      // Add recognized items to pantry
      for (const word of uniqueWords.slice(0, 5)) { // Limit to 5 items
        try {
          await supabase.from('pantry_items').insert([{
            user_id: user.id,
            name: word,
            quantity: 1,
            unit: 'piece',
            category: categorizeIngredient(word)
          }]);
        } catch (err) {
          console.error('Error adding recognized item:', err);
        }
      }

      loadPantryItems();
      toast.success(`Recognized ${uniqueWords.slice(0, 5).length} items!`);
    } catch (error) {
      console.error('OCR Error:', error);
      toast.error('Failed to recognize ingredients');
    } finally {
      setProcessing(false);
    }
  };

  const getFilteredAndSortedItems = () => {
    let filtered = [...pantryItems];

    // Apply filter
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

    // Apply sorting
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

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Smart Pantry</h1>
          {expiringCount > 0 && (
            <p className="text-orange-600 mt-2 flex items-center gap-2">
              <FaExclamationTriangle />
              {expiringCount} item{expiringCount > 1 ? 's' : ''} expiring soon
            </p>
          )}
        </div>
        <button
          onClick={() => setShowCamera(!showCamera)}
          className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition flex items-center gap-2"
        >
          <FaCamera />
          Scan Items
        </button>
      </div>

      {/* Camera Modal */}
      <AnimatePresence>
        {showCamera && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl p-6 max-w-2xl w-full">
              <h3 className="text-2xl font-bold mb-4">Scan Your Pantry Items</h3>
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
                  className="px-6 py-3 rounded-lg border-2 border-gray-300 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Ingredient Form */}
      <form onSubmit={handleAddIngredient} className="bg-white rounded-2xl shadow-lg p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            name="ingredient"
            type="text"
            placeholder="Ingredient name"
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            required
          />
          <input
            name="quantity"
            type="number"
            step="0.1"
            placeholder="Quantity"
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          />
          <input
            name="unit"
            type="text"
            placeholder="Unit (kg, L, pieces)"
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
          />
          <input
            name="expiryDate"
            type="date"
            min={format(new Date(), 'yyyy-MM-dd')}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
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
          <FaFilter className="text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Filter:</span>
          <div className="flex gap-2">
            {['all', 'expiring', 'expired', 'fresh'].map(mode => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  filterMode === mode
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-sm font-medium text-gray-700">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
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
                className={`p-4 rounded-xl border-2 ${getExpiryColor(expiryStatus)}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-lg capitalize">{item.name}</h3>
                    <p className="text-sm opacity-75">{item.category}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveIngredient(item.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTrash />
                  </button>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-semibold">
                    {item.quantity} {item.unit}
                  </span>
                </div>
                {item.expiry_date && (
                  <div className="flex items-center gap-2 mt-2 text-sm">
                    {getExpiryIcon(expiryStatus)}
                    <span>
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
        <div className="text-center py-12 bg-gray-50 rounded-2xl">
          <p className="text-gray-500 text-lg">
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
