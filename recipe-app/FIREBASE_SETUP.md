# Firebase Setup Guide

## Quick Start (5 minutes)

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `recipe-finder-app`
4. Disable Google Analytics (optional)
5. Click "Create Project"

### Step 2: Enable Authentication

1. In your Firebase project, click "Authentication" in left sidebar
2. Click "Get Started"
3. Enable these sign-in methods:
   - **Email/Password** → Click, toggle "Enable", Save
   - **Google** → Click, toggle "Enable", Save

### Step 3: Create Firestore Database

1. Click "Firestore Database" in left sidebar
2. Click "Create Database"
3. Choose "Start in **test mode**" (for development)
4. Select your region (closest to you)
5. Click "Enable"

### Step 4: Get Configuration Keys

1. Click the ⚙️ (Settings) icon → "Project settings"
2. Scroll down to "Your apps"
3. Click the `</>` (Web) icon
4. Register app nickname: `recipe-finder-web`
5. Don't check "Firebase Hosting"
6. Click "Register app"
7. Copy the `firebaseConfig` object values

### Step 5: Update `.env` File

Open `recipe-app/.env` and replace placeholder values:

```env
VITE_FIREBASE_API_KEY=AIzaSyB...your-actual-key
VITE_FIREBASE_AUTH_DOMAIN=recipe-finder-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=recipe-finder-app
VITE_FIREBASE_STORAGE_BUCKET=recipe-finder-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```

### Step 6: Test the App

```bash
cd recipe-app
npm run dev
```

Navigate to `http://localhost:5174` and try:
- Creating an account (signup)
- Logging in with email/password
- Logging in with Google

---

## Firestore Security Rules (Production)

When ready for production, update Firestore rules:

1. Go to Firestore Database → Rules
2. Replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Anyone authenticated can read recipes (if you store them)
    match /recipes/{recipeId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // User meal plans
    match /mealPlans/{planId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
  }
}
```

3. Click "Publish"

---

## Optional: Enable Firebase Storage

For user profile pictures and recipe images:

1. Click "Storage" in left sidebar
2. Click "Get Started"
3. Choose "Start in test mode"
4. Click "Done"

---

## Troubleshooting

### "Firebase: Error (auth/configuration-not-found)"
- Check that all `.env` variables are correctly set
- Restart your dev server after changing `.env`

### "Firebase: Error (auth/unauthorized-domain)"
- Go to Authentication → Settings → Authorized domains
- Add `localhost` (should be there by default)

### "Missing or insufficient permissions"
- Check Firestore Rules
- Ensure you're logged in
- Verify userId matches

---

## Optional Features

### Email Verification
```javascript
// Add to signup function
import { sendEmailVerification } from 'firebase/auth';
await sendEmailVerification(user);
```

### Password Reset
```javascript
// Add to AuthContext.jsx
import { sendPasswordResetEmail } from 'firebase/auth';

const resetPassword = async (email) => {
  await sendPasswordResetEmail(auth, email);
  toast.success('Password reset email sent!');
};
```

### Update Display Name/Photo
```javascript
import { updateProfile } from 'firebase/auth';

await updateProfile(auth.currentUser, {
  displayName: 'New Name',
  photoURL: 'https://example.com/photo.jpg'
});
```

---

## Cost Estimate (Free Tier)

Firebase offers generous free tiers:

- **Authentication**: 50,000 MAU (Monthly Active Users)
- **Firestore**: 1GB storage, 50K reads/day, 20K writes/day
- **Storage**: 5GB storage, 1GB/day downloads

This is **more than enough** for development and small-scale production!

---

## Next Steps

Once Firebase is set up:

1. ✅ Users can sign up and login
2. ✅ Profiles are saved to Firestore
3. ✅ Favorites, pantry, shopping lists sync across devices
4. ✅ Meal plans are persisted
5. ✅ Challenges and leaderboard work

All features are ready to use! 🎉
