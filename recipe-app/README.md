# 🍳 Recipe Finder App - Complete Cooking Platform

A comprehensive, feature-rich recipe discovery and meal planning application with AI-powered features, gamification, and intelligent pantry management.

## ✨ Complete Features (All Implemented!)

### 🎯 Enhanced Onboarding Flow
- **5-slide interactive onboarding** with personalized preferences
- Dietary preferences selection (Vegetarian, Vegan, Keto, Paleo, etc.)
- Allergy and restriction tracking
- Health goals setting (Weight Loss, Muscle Gain, Heart Health, etc.)
- Favorite cuisines selection
- Cooking skill level assessment
- Calorie target configuration (1200-4000 kcal)
- Flavor profile customization (Mild, Balanced, Bold, Adventurous)
- Comprehensive preference summary

### 🏠 Upgraded Home Screen
- **4 personalized recipe sections**:
  - Based on Your Preferences
  - Trending Now
  - Quick & Easy
  - Healthy Options
- Dynamic recipe recommendations using user preferences
- Category browsing with cuisine filters
- Featured recipes carousel
- Random recipe discovery

### 🔍 Advanced Search & Filters
- **Voice-powered search** with speech recognition
- Real-time allergen warnings for recipes
- Smart filtering by:
  - Cuisine type
  - Dietary preferences
  - Cooking time
  - Ingredients
- Search history tracking
- "Cook Now" feature (match pantry items)

### 📖 Enhanced Recipe Details
- Complete nutrition facts (calories, protein, carbs, fats, fiber)
- User ratings and reviews system
- Smart ingredient substitution suggestions
- Allergen alerts with visual warnings
- Step-by-step instructions
- Video tutorials integration
- Cooking time breakdown
- Difficulty level indicators
- Save to favorites
- Add to meal planner
- Direct shopping list integration

### 👨‍🍳 Step-by-Step Cooking Mode
- **Voice-guided cooking assistant**
- Hands-free voice commands (next, previous, repeat)
- Built-in cooking timers with notifications
- Step-by-step navigation with progress tracking
- Voice announcements for each step
- Timer management (multiple simultaneous timers)
- Fullscreen cooking mode
- Ingredient checklist

### 🥗 Pantry Intelligence
- Smart pantry inventory management
- Expiry date tracking with visual indicators
- Waste reduction tips and suggestions
- Recipe recommendations for expiring ingredients
- Quantity tracking by category
- Quick add/remove functionality
- Filter by expiring soon items
- Categorized organization (Vegetables, Fruits, Grains, etc.)

### 📅 Advanced Meal Planner
- **Drag-and-drop weekly calendar** interface
- 7-day meal planning grid
- Multiple meal types (Breakfast, Lunch, Dinner, Snack)
- **Auto-fill week feature** with AI-based suggestions
- Week navigation (previous/next/today)
- Recipe library sidebar with 12+ suggestions
- Shopping list aggregation from meal plans
- Dietary preference integration
- Visual meal planning with recipe cards
- Date-based organization

### 🏆 Gamification System
- **10 diverse cooking challenges**:
  - First Recipe (beginner)
  - Week Warrior (weekly)
  - Cuisine Explorer (explorer)
  - Recipe Collector (collector)
  - Meal Prep Master (planner)
  - Health Nut (health)
  - Social Butterfly (social)
  - Pantry Organizer (organization)
  - Master Chef (legendary)
  - Eco Chef (sustainability)
- **5-tier badge progression**: Bronze → Silver → Gold → Platinum → Master Chef
- Points accumulation system
- Global leaderboard with rankings
- Challenge progress tracking
- Level-up system
- Achievement notifications

### ⚙️ Comprehensive Settings & Profile Management
- **5-tab settings interface**:
  1. **Profile Tab**: Display name, email, skill level editing
  2. **Preferences Tab**: All dietary settings, allergies, health goals, cuisines, calorie target, flavor profile
  3. **Notifications Tab**: 5 notification controls (meal reminders, timers, new recipes, challenges, meal plans)
  4. **Settings Tab**: Theme toggle, measurement system (metric/imperial), language (6 options), default servings, auto-save, privacy settings
  5. **Account Tab**: Export data (JSON backup), change password, clear data, delete account
- Real-time settings persistence
- Privacy controls (share activity, leaderboard visibility, public profile)
- Complete data export functionality

### 🎨 Additional Features
- **Dark/Light theme toggle**
- Mobile-responsive design (all screen sizes)
- Toast notifications for user feedback
- Loading states and animations
- Framer Motion animations throughout
- Local storage persistence
- Error handling and validation
- Smooth transitions and interactions

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Clone and install dependencies**
```bash
cd recipe-app
npm install
```

2. **Run the development server**
```bash
npm run dev
```

3. **Open your browser**
   
   Navigate to `http://localhost:5173`

That's it! The app uses TheMealDB API (no API key required) and localStorage for data persistence.

## 📖 User Guide

### Getting Started
1. **First Visit**: Complete the 5-slide onboarding to set your preferences
2. **Set Preferences**: Choose dietary needs, allergies, health goals, cuisines, and calorie targets
3. **Explore Recipes**: Browse personalized recommendations or search with voice
4. **Save Favorites**: Click the heart icon to bookmark recipes
5. **Plan Meals**: Drag recipes onto your weekly calendar
6. **Cooking Mode**: Use voice-guided step-by-step cooking with hands-free controls
7. **Complete Challenges**: Earn points and badges by cooking and exploring
8. **Manage Pantry**: Track ingredients and get expiry alerts

### Navigation
- **Home**: Discover personalized and trending recipes
- **Favorites**: Access your saved recipes
- **Meal Planner**: Drag-and-drop weekly meal planning with auto-fill
- **Pantry**: Track ingredients with expiry monitoring
- **Shopping List**: Manage items generated from recipes and meal plans
- **Challenges**: View and complete cooking challenges for points
- **Profile**: 5-tab settings for preferences, notifications, and account

### Voice Commands (Cooking Mode)
- "Next" - Move to next step
- "Previous" - Go back a step
- "Repeat" - Hear current step again
- "Timer" - Set cooking timer

## 🛠️ Tech Stack

### Frontend
- **React 19.2.0** - Latest UI library
- **Vite 7.2.5** - Lightning-fast build tool with Rolldown
- **Tailwind CSS 3.4.1** - Utility-first styling
- **React Router DOM 7.1.1** - Client-side routing
- **Framer Motion 12.23.25** - Smooth animations

### APIs & Services
- **TheMealDB API** - Recipe database (free, no API key needed)
- **Edamam API** - Nutrition data (optional)
- **localStorage** - Data persistence (no backend required)

### Key Libraries
- `react-icons` (5.4.0) - Comprehensive icon library
- `react-toastify` (11.0.2) - Toast notifications
- `react-speech-recognition` (4.0.1) - Voice commands
- `date-fns` (4.1.0) - Date manipulation for meal planner
- `axios` (1.7.9) - HTTP client

## 📁 Project Structure

```
recipe-app/
├── src/
│   ├── components/
│   │   ├── common/              # Reusable components
│   │   │   ├── Header.jsx       # Navigation header
│   │   │   ├── Footer.jsx       # App footer
│   │   │   ├── SearchBar.jsx    # Voice-enabled search
│   │   │   └── LoadingSpinner.jsx
│   │   ├── Layout.jsx           # App layout wrapper
│   │   ├── RecipeCard.jsx       # Recipe display card
│   │   ├── RecipeDetailsDisplay.jsx  # Full recipe view
│   │   ├── CategoryList.jsx     # Category browser
│   │   ├── RandomRecipe.jsx     # Random recipe widget
│   │   └── ProtectedRoute.jsx   # Route protection
│   ├── contexts/                # React Context (State)
│   │   ├── AuthContext.jsx      # User authentication
│   │   ├── ThemeContext.jsx     # Dark/Light mode
│   │   ├── FavoritesContext.jsx # Favorites management
│   │   ├── PantryContext.jsx    # Pantry tracking
│   │   └── ShoppingListContext.jsx
│   ├── pages/                   # Main application pages
│   │   ├── SplashScreen.jsx     # Initial loading screen
│   │   ├── Onboarding.jsx       # 5-slide onboarding
│   │   ├── Login.jsx            # User login
│   │   ├── Signup.jsx           # User registration
│   │   ├── Home.jsx             # Personalized home
│   │   ├── Profile.jsx          # 5-tab settings hub
│   │   ├── RecipeDetail.jsx     # Full recipe details
│   │   ├── SearchResults.jsx    # Search results page
│   │   ├── Favorites.jsx        # Saved recipes
│   │   ├── MealPlanner.jsx      # Drag-drop calendar
│   │   ├── CookingMode.jsx      # Voice-guided cooking
│   │   ├── Pantry.jsx           # Pantry intelligence
│   │   ├── ShoppingList.jsx     # Shopping management
│   │   └── Challenges.jsx       # Gamification hub
│   ├── services/                # API integration
│   │   └── api.js               # TheMealDB wrapper
│   ├── hooks/                   # Custom React hooks
│   ├── utils/                   # Utility functions
│   ├── assets/                  # Images, icons
│   ├── App.jsx                  # Main app component
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles
├── public/                      # Static assets
├── .env.example                 # Environment template
├── package.json                 # Dependencies
├── vite.config.ts              # Vite configuration
├── tailwind.config.js          # Tailwind settings
├── postcss.config.js           # PostCSS config
└── README.md                   # This file
```

## 🎯 Feature Status

### ✅ Completed (100%)
- [x] Enhanced onboarding flow (5 slides)
- [x] Personalized home screen (4 sections)
- [x] Voice-powered search with filters
- [x] Enhanced recipe details with nutrition
- [x] Voice-guided cooking mode
- [x] Pantry intelligence with expiry tracking
- [x] Advanced drag-and-drop meal planner
- [x] Gamification with 10 challenges
- [x] Comprehensive settings & profile (5 tabs)
- [x] Dark/Light theme toggle
- [x] Mobile-responsive design
- [x] Shopping list integration
- [x] Allergen warnings
- [x] Ingredient substitutions
- [x] Recipe ratings system
- [x] User authentication
- [x] Favorites management

### 🚀 Future Enhancements (Optional)
- [ ] Backend integration (Firebase/Supabase)
- [ ] Social features (share recipes, follow users)
- [ ] User recipe submissions
- [ ] Photo upload for recipes
- [ ] Barcode scanning for pantry
- [ ] Offline PWA mode
- [ ] Multi-language support (full i18n)
- [ ] Recipe printing
- [ ] Nutritional goal tracking charts

## 💡 Key Highlights

- **No Backend Required**: Fully functional with localStorage
- **Voice-First**: Voice search and cooking assistance
- **AI-Powered**: Smart meal suggestions and substitutions
- **Zero API Keys**: Works immediately with TheMealDB
- **Modern Stack**: React 19, Vite 7, Tailwind 3.4
- **Fully Responsive**: Works on all devices
- **Production Ready**: Complete feature set, no placeholders

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- [TheMealDB](https://www.themealdb.com/) - Free recipe API
- [Tailwind CSS](https://tailwindcss.com/) - Styling framework
- [Framer Motion](https://www.framer.com/motion/) - Animation library
- [React Icons](https://react-icons.github.io/react-icons/) - Icon library

---

**Built with ❤️ for food lovers and home cooks**

**⭐ Star this repo if you found it helpful!**
