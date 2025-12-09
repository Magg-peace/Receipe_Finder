import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-100 border-t border-gray-200">
      <div className="container mx-auto px-4 py-6 text-center text-gray-600">
        <p>&copy; {new Date().getFullYear()} RecipeFinder. All Rights Reserved.</p>
        <p className="mt-2">
          Powered by <a href="https://www.themealdb.com/" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline">TheMealDB</a> & 
          <a href="https://www.edamam.com/" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline"> Edamam</a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
