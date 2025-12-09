# 🍳 Recipe Finder App - Full-Featured Cooking Platform

A comprehensive recipe discovery and meal planning application with user authentication, gamification, and smart features.

## ✨ Features

### 🔐 Authentication & User Management
- Email/password signup and login
- Google OAuth integration
- User profiles with dietary preferences
- Health goals and allergy tracking
- Skill level customization

### 🍽️ Recipe Features
- Search recipes by name or ingredients
- Browse by category and cuisine
- Detailed recipe pages with:
  - Step-by-step instructions
  - Ingredient lists
  - Nutrition information
  - Video tutorials
  - Cooking time & difficulty
- Save favorite recipes
- Recipe rating and reviews (coming soon)

### 📅 Meal Planning
- Weekly meal planner
- Health-based meal suggestions
- Drag-and-drop meal scheduling
- Auto-generate shopping lists from meal plans
- Dietary preference integration

### 🏪 Pantry & Shopping
- Track pantry ingredients
- Smart shopping list management
- Add ingredients directly from recipes
- Expiry tracking (coming soon)
- Barcode scanning (coming soon)

### 🏆 Gamification
- Complete cooking challenges
- Earn points and badges
- Level up system
- Global leaderboard
- Achievement tracking

### 📱 Additional Features
- Mobile-responsive design
- Offline mode (coming soon)
- Voice cooking assistant (coming soon)
- Ingredient substitutions (coming soon)
- Social sharing (coming soon)

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Firebase account (free)

### Installation

1. **Clone and install dependencies**
```bash
cd recipe-app
npm install
```

2. **Set up Firebase** (5 minutes)
   
   Follow the detailed guide: [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)
   
   Quick steps:
   - Create project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Email/Password and Google authentication
   - Create Firestore database
   - Copy config to `.env`

3. **Configure environment variables**

Create or update `.env` file:
```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

4. **Run the development server**
```bash
npm run dev
```

5. **Open your browser**
   
   Navigate to `http://localhost:5174`

## 📖 User Guide

### Getting Started
1. **Sign Up**: Create an account with email or Google
2. **Set Preferences**: Choose dietary preferences, health goals, and favorite cuisines
3. **Explore Recipes**: Browse featured recipes or search for specific dishes
4. **Save Favorites**: Click the heart icon to bookmark recipes
5. **Plan Meals**: Use the meal planner to organize your week
6. **Complete Challenges**: Earn points and badges by cooking and exploring

### Navigation
- **Home**: Discover featured recipes and categories
- **Favorites**: Access your saved recipes
- **Meal Planner**: Plan weekly meals and generate shopping lists
- **Pantry**: Track your ingredients
- **Shopping List**: Manage items to buy
- **Challenges**: View and complete cooking challenges
- **Profile**: Update preferences and view stats

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite 7.2.5** - Build tool with Rolldown
- **Tailwind CSS 3.4.1** - Utility-first styling
- **React Router DOM 6** - Client-side routing

### Backend & Services
- **Firebase Authentication** - User management
- **Firestore** - Database for user profiles
- **TheMealDB API** - Recipe database (free)
- **Edamam API** - Nutrition data (optional)

### Additional Libraries
- `react-icons` - Icon library
- `react-toastify` - Toast notifications
- `react-calendar` - Calendar components
- `axios` - HTTP client
- `html5-qrcode` - Barcode scanning
- `react-speech-recognition` - Voice commands

## 📁 Project Structure

```
recipe-app/
├── src/
│   ├── components/
│   │   ├── common/         # Reusable components
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   ├── RecipeCard.jsx
│   │   ├── RecipeDetailsDisplay.jsx
│   │   ├── CategoryList.jsx
│   │   ├── RandomRecipe.jsx
│   │   └── ProtectedRoute.jsx
│   ├── contexts/          # State management
│   │   ├── AuthContext.jsx
│   │   ├── FavoritesContext.jsx
│   │   ├── PantryContext.jsx
│   │   └── ShoppingListContext.jsx
│   ├── pages/            # Main pages
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Home.jsx
│   │   ├── Profile.jsx
│   │   ├── RecipeDetail.jsx
│   │   ├── SearchResults.jsx
│   │   ├── Favorites.jsx
│   │   ├── MealPlanner.jsx
│   │   ├── Pantry.jsx
│   │   ├── ShoppingList.jsx
│   │   └── Challenges.jsx
│   ├── services/         # API integration
│   │   └── api.js
│   ├── config/          # Configuration
│   │   └── firebase.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env
├── FIREBASE_SETUP.md
├── FEATURES.md
└── README.md
```

## 🎯 Roadmap

### Phase 1: Core Features ✅
- [x] User authentication
- [x] Recipe browsing and search
- [x] Favorites management
- [x] Pantry tracking
- [x] Shopping lists
- [x] Meal planning
- [x] Challenges and gamification

### Phase 2: Smart Features (In Progress)
- [ ] Advanced recipe filters
- [ ] Ingredient substitutions
- [ ] Allergy alerts
- [ ] "Cook Now" feature (match pantry items)
- [ ] Expiry tracking
- [ ] Waste reduction suggestions

### Phase 3: Interactive Features
- [ ] Recipe ratings and reviews
- [ ] User comments
- [ ] Photo sharing
- [ ] Social media integration
- [ ] Recipe contributions

### Phase 4: AI & Advanced
- [ ] Barcode/QR scanning
- [ ] Voice cooking assistant
- [ ] Visual ingredient recognition
- [ ] AI recipe generation
- [ ] Nutrition tracking
- [ ] Meal recommendations based on health goals

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- [TheMealDB](https://www.themealdb.com/) - Free recipe API
- [Firebase](https://firebase.google.com/) - Backend services
- [Tailwind CSS](https://tailwindcss.com/) - Styling framework

## 📞 Support

For issues or questions:
1. Check [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) for setup help
2. Review [FEATURES.md](./FEATURES.md) for feature status
3. Open an issue on GitHub

---

**Built with ❤️ for food lovers and home cooks**
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
