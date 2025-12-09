# Recipe Finder App 🍳

Modern recipe finder application with ingredient-based search, smart pantry management, and shopping lists.

## 🚀 Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Fast build tool & dev server
- **Tailwind CSS** - Utility-first styling
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls

### APIs
- **TheMealDB API** - Free recipe database (no API key required)
- **Edamam API** - Recipe & nutrition data (optional, requires API key)

### State Management
- **React Context** - For global state (Favorites, Pantry, Shopping List)
- **LocalStorage** - Data persistence in browser

## 📋 Prerequisites

- **Node.js** 18+ and npm 9+
- **Git**

## 🛠️ Quick Setup

### 1. Navigate to the app directory

```powershell
cd e:\ReceipeFolder\recipe-app
```

### 2. Install dependencies

```powershell
npm install
```

### 3. (Optional) Configure Edamam API

If you want to use Edamam API for additional recipes and nutrition data:

1. Get a free API key at https://developer.edamam.com/
2. Copy `.env.example` to `.env`
3. Add your API credentials to `.env`

**Note:** The app works perfectly fine with just TheMealDB (no API key needed)!

### 4. Start the development server

```powershell
npm run dev
```

## 🌐 Access the Application

- **App:** http://localhost:5173/

That's it! The app is now running locally.

## 📁 Project Structure

```
e:/ReceipeFolder/recipe-app/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── common/        # Common components (Header, Footer, SearchBar)
│   │   ├── RecipeCard.jsx
│   │   ├── CategoryList.jsx
│   │   └── ...
│   ├── pages/             # Page components
│   │   ├── Home.jsx
│   │   ├── RecipeDetail.jsx
│   │   ├── SearchResults.jsx
│   │   ├── Favorites.jsx
│   │   ├── Pantry.jsx
│   │   └── ShoppingList.jsx
│   ├── contexts/          # React Context providers
│   │   ├── FavoritesContext.jsx
│   │   ├── PantryContext.jsx
│   │   └── ShoppingListContext.jsx
│   ├── services/          # API integration
│   │   └── api.js
│   ├── App.jsx            # Main app component with routing
│   ├── main.jsx           # Entry point
│   └── index.css          # Tailwind CSS
├── .env                   # Environment variables
├── package.json
└── vite.config.js
```

## 🎯 Implemented Features (MVP)

- ✅ **Search recipes** by name or ingredient
- ✅ **Browse recipes** by category and cuisine
- ✅ **Recipe details** with ingredients, instructions, and YouTube videos
- ✅ **Save favorites** - bookmark recipes for later
- ✅ **Pantry management** - track your ingredients
- ✅ **Shopping list** - add recipe ingredients to your list
- ✅ **Responsive design** - works on mobile, tablet, and desktop
- ✅ **LocalStorage persistence** - your data stays even after refresh

## 🔮 Upcoming Features

### Phase 1 (v1.0) - 3-6 months
- Natural language search
- Ingredient substitutions
- Nutrition facts
- Scale servings
- Barcode scanner for pantry
- Recipe import from URL

### Phase 2 (v2.0) - 6-12 months
- AI recipe generation
- Photo-to-ingredient recognition
- Meal planning calendar
- Grocery delivery integration
- Voice cooking assistant

## 📝 Development Commands

```powershell
npm run dev           # Start dev server (http://localhost:5173)
npm run build         # Build for production
npm run preview       # Preview production build
npm run lint          # Lint code (if configured)
```

## 🔐 Environment Variables (.env)

```env
# TheMealDB - Free, no API key needed
VITE_MEALDB_API_URL=https://www.themealdb.com/api/json/v1/1

# Edamam - Optional (get free API key at https://developer.edamam.com/)
VITE_EDAMAM_APP_ID=your_app_id_here
VITE_EDAMAM_APP_KEY=your_app_key_here
VITE_EDAMAM_API_URL=https://api.edamam.com/api/recipes/v2
```

## 🧪 Testing

```powershell
# Backend tests
cd backend
npm test
npm run test:watch
npm run test:cov

# Frontend tests (when added)
cd web
npm test
```

## 📦 Deployment

### Backend (Railway/Render)
1. Push to GitHub
## 📦 Deployment

### Deploy to Vercel (Recommended)
1. Push your code to GitHub
2. Go to https://vercel.com and import your repository
3. Vercel will auto-detect Vite and configure build settings
4. Add environment variables if using Edamam
5. Deploy!

### Deploy to Netlify
1. Push to GitHub
2. Go to https://netlify.com and import repository
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables
6. Deploy!mpose ps

# Restart services
docker-compose restart

# View logs
## 🆘 Troubleshooting

### Port already in use
```powershell
# Find process using port 5173
netstat -ano | findstr :5173

# Kill process by PID
taskkill /PID <PID> /F
```

### API not working
- Check if you're online (TheMealDB requires internet)
- For Edamam, verify your API keys are correct in `.env`
- Check browser console for errors (F12)

### Build errors
```powershell
# Clear node_modules and reinstall
Remove-Item -Recurse -Force node_modules
npm install
```