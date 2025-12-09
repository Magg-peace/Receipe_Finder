import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaFilter, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const SearchBar = ({ initialQuery = '', showFilters = true }) => {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    cuisine: '',
    diet: '',
    mealType: '',
    difficulty: '',
    maxTime: '',
    maxCalories: '',
    sortBy: 'relevance'
  });

  const cuisineOptions = [
    'Italian', 'Chinese', 'Indian', 'Mexican', 'Japanese', 'Thai',
    'French', 'Mediterranean', 'American', 'Korean', 'Middle Eastern'
  ];

  const dietOptions = [
    'Vegetarian', 'Vegan', 'Pescatarian', 'Keto', 'Paleo',
    'Gluten-Free', 'Dairy-Free', 'Low-Carb', 'Low-Fat'
  ];

  const mealTypeOptions = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'];
  const difficultyOptions = ['Easy', 'Medium', 'Hard'];
  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'time', label: 'Quickest' },
    { value: 'popularity', label: 'Most Popular' },
    { value: 'newest', label: 'Newest' }
  ];

  // Auto-suggestions based on query
  useEffect(() => {
    if (query.length > 2) {
      const mockSuggestions = [
        'Chicken Curry',
        'Pasta Carbonara',
        'Vegetable Stir Fry',
        'Chocolate Cake',
        'Greek Salad',
        'Beef Tacos',
        'Sushi Rolls',
        'Margherita Pizza',
        'Caesar Salad',
        'Tiramisu'
      ].filter(item => item.toLowerCase().includes(query.toLowerCase()));
      setSuggestions(mockSuggestions);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      const params = new URLSearchParams({ q: query.trim() });
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'relevance') params.append(key, value);
      });

      navigate(`/search?${params.toString()}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    navigate(`/search?q=${encodeURIComponent(suggestion)}`);
  };

  const clearFilters = () => {
    setFilters({
      cuisine: '',
      diet: '',
      mealType: '',
      difficulty: '',
      maxTime: '',
      maxCalories: '',
      sortBy: 'relevance'
    });
  };

  const activeFiltersCount = Object.values(filters).filter(v => v && v !== 'relevance').length;

  return (
    <div className="w-full max-w-4xl mx-auto">
      <form onSubmit={handleSearch} className="relative">
        <div className="relative flex items-center">
          <FaSearch className="absolute left-6 text-gray-400 text-xl" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length > 2 && setShowSuggestions(true)}
            placeholder="Search for recipes, ingredients, or cuisines..."
            className="w-full pl-14 pr-32 py-4 text-lg border-2 border-gray-300 rounded-full focus:outline-none focus:border-orange-500 shadow-lg"
          />
          <div className="absolute right-2 flex gap-2">
            {showFilters && (
              <button
                type="button"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`px-4 py-2 rounded-full transition flex items-center gap-2 ${
                  showAdvancedFilters || activeFiltersCount > 0
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <FaFilter />
                {activeFiltersCount > 0 && (
                  <span className="bg-white text-orange-500 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            )}
            <button
              type="submit"
              className="bg-orange-500 text-white px-6 py-2 rounded-full hover:bg-orange-600 transition font-semibold"
            >
              Search
            </button>
          </div>
        </div>

        {/* Auto-suggestions */}
        <AnimatePresence>
          {showSuggestions && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-2xl overflow-hidden"
            >
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-6 py-3 hover:bg-orange-50 transition flex items-center gap-3"
                >
                  <FaSearch className="text-gray-400" />
                  <span className="text-gray-700">{suggestion}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Advanced Filters */}
      <AnimatePresence>
        {showAdvancedFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 bg-white rounded-2xl shadow-lg p-6 overflow-hidden"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">Advanced Filters</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm text-gray-600 hover:text-orange-500"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdvancedFilters(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Cuisine */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine</label>
                <select
                  value={filters.cuisine}
                  onChange={(e) => setFilters({...filters, cuisine: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Any Cuisine</option>
                  {cuisineOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              {/* Diet */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Diet</label>
                <select
                  value={filters.diet}
                  onChange={(e) => setFilters({...filters, diet: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Any Diet</option>
                  {dietOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              {/* Meal Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Meal Type</label>
                <select
                  value={filters.mealType}
                  onChange={(e) => setFilters({...filters, mealType: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Any Meal</option>
                  {mealTypeOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
                <select
                  value={filters.difficulty}
                  onChange={(e) => setFilters({...filters, difficulty: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Any Difficulty</option>
                  {difficultyOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              {/* Max Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Cook Time</label>
                <select
                  value={filters.maxTime}
                  onChange={(e) => setFilters({...filters, maxTime: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Any Time</option>
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                </select>
              </div>

              {/* Max Calories */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Calories</label>
                <select
                  value={filters.maxCalories}
                  onChange={(e) => setFilters({...filters, maxCalories: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Any Calories</option>
                  <option value="200">Under 200</option>
                  <option value="400">Under 400</option>
                  <option value="600">Under 600</option>
                  <option value="800">Under 800</option>
                </select>
              </div>
            </div>

            {/* Sort By */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <div className="flex flex-wrap gap-2">
                {sortOptions.map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFilters({...filters, sortBy: option.value})}
                    className={`px-4 py-2 rounded-full font-medium transition ${
                      filters.sortBy === option.value
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
