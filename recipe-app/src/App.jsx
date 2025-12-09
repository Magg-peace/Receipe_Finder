import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import SplashScreen from './pages/SplashScreen';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import RecipeDetail from './pages/RecipeDetail';
import Favorites from './pages/Favorites';
import Pantry from './pages/Pantry';
import ShoppingList from './pages/ShoppingList';
import SearchResults from './pages/SearchResults';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import MealPlanner from './pages/MealPlanner';
import Challenges from './pages/Challenges';
import UserRecipeSubmission from './pages/UserRecipeSubmission';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { PantryProvider } from './contexts/PantryContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { ShoppingListProvider } from './contexts/ShoppingListContext';

function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <PantryProvider>
          <ShoppingListProvider>
            <div className="flex flex-col min-h-screen">
              <Routes>
                {/* Public routes */}
                <Route path="/splash" element={<SplashScreen />} />
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                
                {/* Protected routes */}
                <Route path="/" element={<><Header /><ProtectedRoute><Home /></ProtectedRoute><Footer /></>} />
                <Route path="/recipe/:id" element={<><Header /><ProtectedRoute><RecipeDetail /></ProtectedRoute><Footer /></>} />
                <Route path="/search" element={<><Header /><ProtectedRoute><SearchResults /></ProtectedRoute><Footer /></>} />
                <Route path="/favorites" element={<><Header /><ProtectedRoute><Favorites /></ProtectedRoute><Footer /></>} />
                <Route path="/pantry" element={<><Header /><ProtectedRoute><Pantry /></ProtectedRoute><Footer /></>} />
                <Route path="/shopping-list" element={<><Header /><ProtectedRoute><ShoppingList /></ProtectedRoute><Footer /></>} />
                <Route path="/profile" element={<><Header /><ProtectedRoute><Profile /></ProtectedRoute><Footer /></>} />
                <Route path="/meal-planner" element={<><Header /><ProtectedRoute><MealPlanner /></ProtectedRoute><Footer /></>} />
                <Route path="/challenges" element={<><Header /><ProtectedRoute><Challenges /></ProtectedRoute><Footer /></>} />
                <Route path="/submit-recipe" element={<><Header /><ProtectedRoute><UserRecipeSubmission /></ProtectedRoute><Footer /></>} />
              </Routes>
              <ToastContainer position="top-right" autoClose={3000} />
            </div>
          </ShoppingListProvider>
        </PantryProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

export default App;
