# Recipe App - Technology Stack

## ✅ Approved Technologies (As Per Requirements)

### Frontend Framework
- **React.js** - Main UI framework
- **Vite** - Build tool and dev server (v7.2.5)

### API Sources
- **TheMealDB API** - Primary recipe database (FREE, no API key needed)
  - Base URL: `https://www.themealdb.com/api/json/v1/1`
  - Features: Recipe search, filtering by category/cuisine/ingredient, random recipes
  
- **Edamam API** - Secondary recipe source (Optional, requires API key)
  - Base URL: `https://api.edamam.com/api/recipes/v2`
  - Features: Advanced nutrition data, dietary filters

### HTTP Client
- **Axios** - For making API requests
- **Fetch API** - Native browser fetch for simple requests

### Backend & Database
- **Supabase** - Backend as a Service
  - PostgreSQL Database
  - Authentication
  - File Storage
  - Real-time subscriptions

### Styling & UI
- **Tailwind CSS** - Utility-first CSS framework (v3.4.1)
- **Framer Motion** - Animation library
- **React Icons** - Icon library

### Additional Libraries
- **React Router DOM** - Client-side routing
- **date-fns** - Date manipulation
- **recharts** - Charts and analytics
- **react-toastify** - Toast notifications
- **react-webcam** - Camera access for pantry scanning
- **tesseract.js** - OCR for image text recognition
- **react-markdown** - Markdown rendering

## 🚫 NOT Using
- ❌ OpenAI API (removed)
- ❌ External AI services requiring paid APIs
- ❌ Firebase (replaced with Supabase)

## 📦 Core Dependencies
```json
{
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "react-router-dom": "^6.28.0",
  "axios": "^1.7.9",
  "@supabase/supabase-js": "^2.49.1",
  "tailwindcss": "^3.4.1",
  "framer-motion": "^11.15.0",
  "date-fns": "^4.1.0",
  "recharts": "^2.15.0",
  "react-toastify": "^10.0.6",
  "react-webcam": "^7.2.0",
  "tesseract.js": "^5.1.1",
  "react-markdown": "^9.0.1"
}
```

## 🔧 Development Tools
- **Vite** - Fast build tool
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixing

## 🌐 API Integration Approach

### TheMealDB (Primary)
- Used for: Recipe search, categories, cuisines, ingredients
- No authentication required
- Free unlimited access
- All recipe generation features use this API

### Edamam (Secondary/Optional)
- Used for: Advanced nutrition data, dietary filtering
- Requires free API key (optional)
- Fallback if TheMealDB doesn't have results

### Supabase
- Used for: User data, pantry items, favorites, reviews, meal plans
- Handles authentication and file storage
- Real-time features for collaborative cooking

## 📱 Browser APIs Used
- **Web Speech API** - Voice assistant functionality
- **MediaDevices API** - Camera access for pantry scanning
- **LocalStorage** - Offline preference storage
- **Fetch/XMLHttpRequest** - HTTP requests

---

**All features implemented using only approved technologies!**
