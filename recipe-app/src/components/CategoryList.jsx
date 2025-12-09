import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await api.mealDB.getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories", error);
      }
      setLoading(false);
    };
    fetchCategories();
  }, []);

  if (loading) return <div className="text-center">Loading categories...</div>;

  return (
    <div className="flex flex-wrap justify-center gap-4">
      {categories.map(cat => (
        <Link 
          key={cat.idCategory}
          to={`/search?category=${cat.strCategory}`}
          className="bg-white hover:bg-primary-500 hover:text-white transition-colors duration-200 border border-gray-200 rounded-full px-6 py-3 font-semibold"
        >
          {cat.strCategory}
        </Link>
      ))}
    </div>
  );
};

export default CategoryList;
