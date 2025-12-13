import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { FaTrophy, FaMedal, FaStar, FaFire, FaCrown, FaAward } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { FloatingIcon, BouncyCard, FadeIn } from '../components/Animations';

const Challenges = () => {
  const { user } = useAuth();
  const { ageGroup } = useTheme();
  const [userProfile, setUserProfile] = useState({});
  const [activeChallenges, setActiveChallenges] = useState([]);
  const [completedChallenges, setCompletedChallenges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  // Age-based gradient colors
  const getThemeColors = () => {
    switch (ageGroup) {
      case 'kids': return { from: 'from-pink-400', to: 'to-yellow-500', accent: 'pink' };
      case 'teens': return { from: 'from-purple-400', to: 'to-blue-500', accent: 'purple' };
      case 'women': return { from: 'from-pink-400', to: 'to-rose-500', accent: 'rose' };
      case 'adults': return { from: 'from-teal-400', to: 'to-green-500', accent: 'teal' };
      case 'seniors': return { from: 'from-blue-400', to: 'to-cyan-500', accent: 'blue' };
      default: return { from: 'from-orange-400', to: 'to-orange-600', accent: 'orange' };
    }
  };

  const themeColors = getThemeColors();

  const allChallenges = [
    {
      id: 1,
      title: 'First Recipe',
      description: 'Cook your first recipe from the app',
      points: 50,
      badge: '👨‍🍳',
      type: 'beginner',
      requirement: 1,
      progress: 0,
      metric: 'recipesTried'
    },
    {
      id: 2,
      title: 'Week Warrior',
      description: 'Cook 7 different recipes in one week',
      points: 200,
      badge: '🔥',
      type: 'weekly',
      requirement: 7,
      progress: 0,
      metric: 'recipesTried'
    },
    {
      id: 3,
      title: 'Cuisine Explorer',
      description: 'Try recipes from 5 different cuisines',
      points: 150,
      badge: '🌎',
      type: 'explorer',
      requirement: 5,
      progress: 0,
      metric: 'cuisinesTried'
    },
    {
      id: 4,
      title: 'Favorites Collector',
      description: 'Save 20 recipes to your favorites',
      points: 100,
      badge: '⭐',
      type: 'collector',
      requirement: 20,
      progress: 0,
      metric: 'totalFavorites'
    },
    {
      id: 5,
      title: 'Meal Prep Master',
      description: 'Plan meals for an entire week',
      points: 150,
      badge: '📅',
      type: 'planner',
      requirement: 1,
      progress: 0,
      metric: 'weeksPlanned'
    },
    {
      id: 6,
      title: 'Healthy Choice',
      description: 'Cook 10 healthy recipes',
      points: 180,
      badge: '🥗',
      type: 'health',
      requirement: 10,
      progress: 0,
      metric: 'healthyRecipes'
    },
    {
      id: 7,
      title: 'Share the Love',
      description: 'Share 5 recipes with friends',
      points: 80,
      badge: '💌',
      type: 'social',
      requirement: 5,
      progress: 0,
      metric: 'recipesShared'
    },
    {
      id: 8,
      title: 'Pantry Pro',
      description: 'Add 30 items to your pantry',
      points: 120,
      badge: '🏪',
      type: 'organization',
      requirement: 30,
      progress: 0,
      metric: 'pantryItems'
    },
    {
      id: 9,
      title: '30-Day Streak',
      description: 'Cook at least one recipe every day for 30 days',
      points: 500,
      badge: '🏆',
      type: 'legendary',
      requirement: 30,
      progress: 0,
      metric: 'streak'
    },
    {
      id: 10,
      title: 'Zero Waste Champion',
      description: 'Use ingredients before expiry 10 times',
      points: 250,
      badge: '♻️',
      type: 'sustainability',
      requirement: 10,
      progress: 0,
      metric: 'wasteReduction'
    }
  ];

  const badges = [
    { name: 'Bronze Chef', points: 100, icon: '🥉', color: 'from-orange-300 to-orange-500' },
    { name: 'Silver Chef', points: 500, icon: '🥈', color: 'from-gray-300 to-gray-500' },
    { name: 'Gold Chef', points: 1000, icon: '🥇', color: 'from-yellow-300 to-yellow-500' },
    { name: 'Platinum Chef', points: 2000, icon: '💎', color: 'from-blue-300 to-blue-500' },
    { name: 'Master Chef', points: 5000, icon: '👑', color: 'from-purple-300 to-purple-500' }
  ];

  useEffect(() => {
    // Load user profile from localStorage
    const stored = localStorage.getItem('userProfile');
    if (stored) {
      setUserProfile(JSON.parse(stored));
    } else {
      // Initialize default profile
      const defaultProfile = {
        points: 0,
        level: 1,
        badges: [],
        recipesTried: 0,
        cuisinesTried: 0,
        totalFavorites: 0,
        weeksPlanned: 0,
        healthyRecipes: 0,
        recipesShared: 0,
        pantryItems: 0,
        streak: 0,
        wasteReduction: 0,
        displayName: user?.email?.split('@')[0] || 'Guest'
      };
      localStorage.setItem('userProfile', JSON.stringify(defaultProfile));
      setUserProfile(defaultProfile);
    }
  }, [user]);

  useEffect(() => {
    if (userProfile && Object.keys(userProfile).length > 0) {
      loadChallenges();
      loadLeaderboard();
    }
  }, [userProfile]);

  const loadChallenges = () => {
    const updatedChallenges = allChallenges.map(challenge => ({
      ...challenge,
      progress: userProfile?.[challenge.metric] || 0,
      completed: (userProfile?.[challenge.metric] || 0) >= challenge.requirement
    }));

    const active = updatedChallenges.filter(c => !c.completed);
    const completed = updatedChallenges.filter(c => c.completed);

    setActiveChallenges(active);
    setCompletedChallenges(completed);
  };

  const loadLeaderboard = () => {
    // Simulated leaderboard - in real app, this would come from Firestore
    const mockLeaderboard = [
      { rank: 1, name: userProfile?.displayName || 'You', points: userProfile?.points || 0, level: userProfile?.level || 1, avatar: userProfile?.photoURL },
      { rank: 2, name: 'Chef Gordon', points: 2850, level: 12, avatar: null },
      { rank: 3, name: 'Jamie Oliver Fan', points: 2400, level: 10, avatar: null },
      { rank: 4, name: 'Foodie Master', points: 1950, level: 9, avatar: null },
      { rank: 5, name: 'Kitchen Ninja', points: 1600, level: 8, avatar: null }
    ].sort((a, b) => b.points - a.points).map((user, idx) => ({ ...user, rank: idx + 1 }));

    setLeaderboard(mockLeaderboard);
  };

  const completeChallenge = async (challenge) => {
    if ((userProfile?.[challenge.metric] || 0) >= challenge.requirement) {
      const newPoints = (userProfile?.points || 0) + challenge.points;
      const newLevel = Math.floor(newPoints / 500) + 1;
      
      const updatedProfile = {
        ...userProfile,
        points: newPoints,
        level: newLevel,
        badges: [...(userProfile?.badges || []), challenge.badge]
      };
      
      localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
      setUserProfile(updatedProfile);

      toast.success(`🎉 Challenge completed! +${challenge.points} points`, { autoClose: 3000 });
      loadChallenges();
    }
  };

  const getCurrentBadge = () => {
    const currentPoints = userProfile?.points || 0;
    for (let i = badges.length - 1; i >= 0; i--) {
      if (currentPoints >= badges[i].points) {
        return badges[i];
      }
    }
    return badges[0];
  };

  const getNextBadge = () => {
    const currentPoints = userProfile?.points || 0;
    for (let badge of badges) {
      if (currentPoints < badge.points) {
        return badge;
      }
    }
    return null;
  };

  const currentBadge = getCurrentBadge();
  const nextBadge = getNextBadge();

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl relative">
      {/* Floating Trophy Icons */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <FloatingIcon emoji="🏆" delay={0} duration={20} />
        <FloatingIcon emoji="🥇" delay={4} duration={18} />
        <FloatingIcon emoji="⭐" delay={8} duration={22} />
        <FloatingIcon emoji="🎯" delay={12} duration={19} />
      </div>
      
      <div className="relative z-10">
        <FadeIn>
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Challenges & Achievements</h1>
            <p className="text-gray-600">Complete challenges, earn badges, and climb the leaderboard!</p>
          </div>
        </FadeIn>

        {/* Current Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <BouncyCard>
            <div className={`bg-gradient-to-br ${currentBadge.color} rounded-xl p-6 text-white shadow-xl`}>
              <div className="text-5xl mb-2">{currentBadge.icon}</div>
              <h3 className="text-xl font-bold mb-1">Current Rank</h3>
              <p className="text-2xl font-bold">{currentBadge.name}</p>
            </div>
          </BouncyCard>

          <BouncyCard>
            <div className={`bg-gradient-to-br ${themeColors.from} ${themeColors.to} rounded-xl p-6 text-white shadow-xl`}>
              <FaStar className="text-4xl mb-2" />
              <h3 className="text-xl font-bold mb-1">Total Points</h3>
              <p className="text-3xl font-bold">{userProfile?.points || 0}</p>
            </div>
          </BouncyCard>

          <BouncyCard>
            <div className={`bg-gradient-to-br ${themeColors.from} ${themeColors.to} rounded-xl p-6 text-white shadow-xl`}>
              <FaCrown className="text-4xl mb-2" />
              <h3 className="text-xl font-bold mb-1">Level</h3>
              <p className="text-3xl font-bold">{userProfile?.level || 1}</p>
            </div>
          </BouncyCard>
        </div>

      {/* Next Badge Progress */}
      {nextBadge && (
        <FadeIn delay={0.2}>
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Next Achievement</h3>
                <p className="text-gray-600">{nextBadge.name} - {nextBadge.points} points required</p>
              </div>
              <div className="text-4xl">{nextBadge.icon}</div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`bg-gradient-to-r ${themeColors.from} ${themeColors.to} h-4 rounded-full transition-all`}
                style={{ width: `${Math.min(((userProfile?.points || 0) / nextBadge.points) * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {nextBadge.points - (userProfile?.points || 0)} points to go!
            </p>
          </div>
        </FadeIn>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Challenges */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Active Challenges</h2>
            <div className="space-y-4">
              {activeChallenges.map((challenge, index) => (
                <FadeIn key={challenge.id} delay={index * 0.1}>
                  <BouncyCard>
                    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          <div className="text-4xl">{challenge.badge}</div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">{challenge.title}</h3>
                            <p className="text-gray-600 text-sm mb-2">{challenge.description}</p>
                            <span className={`inline-block px-3 py-1 bg-${themeColors.accent}-100 text-${themeColors.accent}-600 rounded-full text-xs font-semibold`}>
                              +{challenge.points} points
                            </span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span>Progress</span>
                          <span>{challenge.progress} / {challenge.requirement}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className={`bg-gradient-to-r ${themeColors.from} ${themeColors.to} h-3 rounded-full transition-all`}
                            style={{ width: `${Math.min((challenge.progress / challenge.requirement) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </BouncyCard>
                </FadeIn>
              ))}
            </div>
          </div>

          {/* Completed Challenges */}
          {completedChallenges.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Completed Challenges</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedChallenges.map(challenge => (
                  <div key={challenge.id} className="bg-green-50 border-2 border-green-500 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{challenge.badge}</div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{challenge.title}</h4>
                        <p className="text-green-600 text-sm font-semibold">✓ Completed</p>
                      </div>
                      <FaAward className="text-green-500 text-2xl" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Leaderboard */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FaTrophy className="text-yellow-500" /> Leaderboard
            </h2>
            <div className="space-y-3">
              {leaderboard.map(user => (
                <div
                  key={user.rank}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    user.name === userProfile?.displayName
                      ? 'bg-orange-50 border-2 border-orange-500'
                      : 'bg-gray-50'
                  }`}
                >
                  <div className="text-lg font-bold text-gray-700 w-8">#{user.rank}</div>
                  {user.avatar ? (
                    <img src={user.avatar} alt="" className="w-10 h-10 rounded-full" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold">
                      {user.name[0]}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">{user.name}</div>
                    <div className="text-sm text-gray-600">Level {user.level}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-orange-600">{user.points}</div>
                    <div className="text-xs text-gray-500">points</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Challenges;
