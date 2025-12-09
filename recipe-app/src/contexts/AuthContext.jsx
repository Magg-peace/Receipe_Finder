import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (uid) => {
    try {
      const { data, error } = await supabase
        .from('users_profiles')
        .select('*')
        .eq('id', uid)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setUserProfile(data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error loading user profile:', error);
      setLoading(false);
    }
  };

  const signup = async (email, password, displayName, profileData = {}) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName
          }
        }
      });

      if (authError) throw authError;

      const userDoc = {
        id: authData.user.id,
        email: authData.user.email,
        display_name: displayName,
        dietary_preferences: profileData.dietaryPreferences || [],
        allergies: profileData.allergies || [],
        health_goals: profileData.healthGoals || [],
        cuisine_preferences: profileData.cuisinePreferences || [],
        skill_level: profileData.skillLevel || 'beginner',
        flavor_profile: { spice: 'medium', salt: 'medium', sweet: 'medium' },
        points: 0,
        level: 1,
        badges: [],
        streak: 0,
        recipes_tried: 0,
        total_favorites: 0,
        ...profileData
      };

      const { error: profileError } = await supabase
        .from('users_profiles')
        .insert([userDoc]);

      if (profileError) throw profileError;

      setUserProfile(userDoc);
      toast.success('Account created successfully!');
      return authData.user;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const login = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      await loadUserProfile(data.user.id);
      toast.success('Welcome back!');
      return data.user;
    } catch (error) {
      toast.error('Invalid email or password');
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`
        }
      });

      if (error) throw error;

      toast.success('Logged in with Google!');
      return data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setUserProfile(null);
      toast.info('Logged out successfully');
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const updateUserProfile = async (data) => {
    if (!currentUser) return;

    try {
      const { error } = await supabase
        .from('users_profiles')
        .update(data)
        .eq('id', currentUser.id);

      if (error) throw error;

      setUserProfile({ ...userProfile, ...data });
      toast.success('Profile updated!');
    } catch (error) {
      toast.error('Failed to update profile');
      throw error;
    }
  };

  const value = {
    currentUser,
    userProfile,
    signup,
    login,
    loginWithGoogle,
    logout,
    updateUserProfile,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
