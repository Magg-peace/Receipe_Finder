import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaPlay, FaPause, FaStepForward, FaStepBackward, FaTimes, FaMicrophone, FaCheck, FaClock, FaTrophy } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { toast } from 'react-toastify';
import { trackRecipeCompletion } from '../utils/challengeTracking';

const CookingMode = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const recipe = location.state?.recipe;

  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerDuration, setTimerDuration] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [checkedIngredients, setCheckedIngredients] = useState([]);
  const [recipeCompleted, setRecipeCompleted] = useState(false);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  // Parse instructions into steps
  const steps = Array.isArray(recipe?.instructions) 
    ? recipe.instructions 
    : (recipe?.instructions?.split('\n').filter(line => line.trim()) || []);

  // Voice commands
  useEffect(() => {
    if (transcript && listening) {
      const command = transcript.toLowerCase();
      
      if (command.includes('next') || command.includes('forward')) {
        handleNext();
        resetTranscript();
      } else if (command.includes('previous') || command.includes('back')) {
        handlePrevious();
        resetTranscript();
      } else if (command.includes('repeat') || command.includes('again')) {
        speakStep(currentStep);
        resetTranscript();
      } else if (command.includes('timer')) {
        const minutes = extractMinutes(command);
        if (minutes > 0) {
          startTimer(minutes);
          resetTranscript();
        }
      } else if (command.includes('done') || command.includes('complete')) {
        markStepComplete();
        resetTranscript();
      }
    }
  }, [transcript]);

  // Extract minutes from voice command
  const extractMinutes = (text) => {
    const match = text.match(/(\d+)\s*(minute|min)/i);
    return match ? parseInt(match[1]) : 0;
  };

  // Text-to-speech for step instructions
  const speakStep = (stepIndex) => {
    if (voiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(steps[stepIndex]);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  // Auto-advance when step is completed
  useEffect(() => {
    if (isPlaying && completedSteps.includes(currentStep)) {
      const timer = setTimeout(() => {
        if (currentStep < steps.length - 1) {
          handleNext();
        } else {
          setIsPlaying(false);
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [completedSteps, currentStep, isPlaying]);

  // Timer countdown
  useEffect(() => {
    let interval;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setTimerActive(false);
            playTimerSound();
            speakText('Timer finished!');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds]);

  const playTimerSound = () => {
    // Play browser notification sound
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZWA0PVanl8KhlHAU7k9X1xnsuBSh+zfDajz4WE2K36+WXVBMJSqLi9LNpIgU2jdT1v3YqBCqCzvDejEAEE2K46eOcVhQIPZjb88p5KwUvgtDx0oNABRVpvO3lnFoUCUqh5PKyayMFN4/T9b95LAQtg87x1IE/BBZru+rkmVgUCj6Y3PLKeCsFMIPQ8dCCP...==');
    audio.play().catch(() => {});
  };

  const speakText = (text) => {
    if (voiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      if (voiceEnabled) {
        speakStep(nextStep);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      if (voiceEnabled) {
        speakStep(prevStep);
      }
    }
  };

  const markStepComplete = () => {
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
    }
  };

  const startTimer = (minutes) => {
    const seconds = minutes * 60;
    setTimerDuration(seconds);
    setTimerSeconds(seconds);
    setTimerActive(true);
    speakText(`Timer set for ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`);
  };

  const stopTimer = () => {
    setTimerActive(false);
    setTimerSeconds(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startVoiceListening = () => {
    if (browserSupportsSpeechRecognition) {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  const stopVoiceListening = () => {
    SpeechRecognition.stopListening();
  };

  const toggleIngredient = (index) => {
    if (checkedIngredients.includes(index)) {
      setCheckedIngredients(checkedIngredients.filter(i => i !== index));
    } else {
      setCheckedIngredients([...checkedIngredients, index]);
    }
  };

  const handleExit = () => {
    // Check if recipe is completed (all steps done)
    if (completedSteps.length === steps.length && !recipeCompleted) {
      setRecipeCompleted(true);
      const result = trackRecipeCompletion(recipe);
      if (result.success) {
        toast.success(`🎉 Recipe completed! +${result.pointsEarned} points earned!`, { autoClose: 4000 });
        toast.info(`⭐ Level ${result.newLevel} | ${result.newPoints} total points`, { autoClose: 4000 });
        if (result.streak > 1) {
          toast.success(`🔥 ${result.streak} day streak!`, { autoClose: 3000 });
        }
      }
    }
    
    window.speechSynthesis.cancel();
    SpeechRecognition.stopListening();
    navigate(-1);
  };

  if (!recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">No Recipe Loaded</h2>
          <button
            onClick={() => navigate('/')}
            className="bg-orange-500 text-white px-6 py-3 rounded-xl hover:bg-orange-600 transition"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{recipe.title}</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Step {currentStep + 1} of {steps.length}
            </p>
          </div>
          <button
            onClick={handleExit}
            className="bg-red-500 text-white p-3 rounded-full hover:bg-red-600 transition"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Cooking Area */}
          <div className="lg:col-span-2">
            {/* Current Step Display */}
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-12 mb-6"
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl flex items-center justify-center text-2xl font-bold shadow-lg">
                  {currentStep + 1}
                </div>
                <div className="flex-1">
                  <h2 className="text-4xl font-bold text-gray-800 dark:text-white leading-relaxed">
                    {steps[currentStep]}
                  </h2>
                </div>
                {completedSteps.includes(currentStep) && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex-shrink-0"
                  >
                    <FaCheck className="text-5xl text-green-500" />
                  </motion.div>
                )}
              </div>

              {/* Navigation Controls */}
              <div className="flex gap-4 mt-8">
                <button
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                  className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white py-4 px-6 rounded-2xl font-bold text-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <FaStepBackward /> Previous
                </button>
                <button
                  onClick={markStepComplete}
                  className="flex-1 bg-green-500 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:bg-green-600 transition flex items-center justify-center gap-2"
                >
                  <FaCheck /> Mark Complete
                </button>
                <button
                  onClick={handleNext}
                  disabled={currentStep === steps.length - 1}
                  className="flex-1 bg-orange-500 text-white py-4 px-6 rounded-2xl font-bold text-lg hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  Next <FaStepForward />
                </button>
              </div>
            </motion.div>

            {/* Timer Controls */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold mb-4 dark:text-white flex items-center gap-2">
                <FaClock /> Timer
              </h3>
              {timerActive ? (
                <div className="text-center">
                  <div className="text-6xl font-bold text-orange-500 mb-4">
                    {formatTime(timerSeconds)}
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-4">
                    <div
                      className="bg-orange-500 h-4 rounded-full transition-all"
                      style={{ width: `${(timerSeconds / timerDuration) * 100}%` }}
                    ></div>
                  </div>
                  <button
                    onClick={stopTimer}
                    className="bg-red-500 text-white px-8 py-3 rounded-xl hover:bg-red-600 transition font-bold"
                  >
                    Stop Timer
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {[1, 5, 10, 15].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => startTimer(mins)}
                      className="bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 py-3 rounded-xl hover:bg-orange-200 dark:hover:bg-orange-900/60 transition font-bold"
                    >
                      {mins} min
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Voice Commands Info */}
            <div className="mt-6 bg-blue-50 dark:bg-blue-900/30 border-2 border-blue-200 dark:border-blue-700 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-blue-800 dark:text-blue-300">
                  🎤 Voice Commands
                </h3>
                {browserSupportsSpeechRecognition && (
                  <button
                    onClick={listening ? stopVoiceListening : startVoiceListening}
                    className={`px-4 py-2 rounded-full font-medium transition ${
                      listening 
                        ? 'bg-red-500 text-white animate-pulse' 
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    {listening ? 'Stop Listening' : 'Start Listening'}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
                  <span className="font-bold text-blue-600 dark:text-blue-400">"Next"</span> - Next step
                </div>
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
                  <span className="font-bold text-blue-600 dark:text-blue-400">"Previous"</span> - Previous step
                </div>
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
                  <span className="font-bold text-blue-600 dark:text-blue-400">"Repeat"</span> - Repeat step
                </div>
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
                  <span className="font-bold text-blue-600 dark:text-blue-400">"Done"</span> - Mark complete
                </div>
              </div>
              {listening && (
                <div className="mt-4 p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Listening: <span className="font-bold text-blue-600 dark:text-blue-400">{transcript || '...'}</span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Ingredients Checklist */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sticky top-6">
              <h3 className="text-xl font-bold mb-4 dark:text-white">📝 Ingredients</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {recipe.ingredients.map((ing, index) => (
                  <button
                    key={index}
                    onClick={() => toggleIngredient(index)}
                    className={`w-full text-left p-3 rounded-lg transition ${
                      checkedIngredients.includes(index)
                        ? 'bg-green-100 dark:bg-green-900/40 border-2 border-green-500'
                        : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        checkedIngredients.includes(index)
                          ? 'bg-green-500 border-green-500'
                          : 'border-gray-300 dark:border-gray-600'
                      }`}>
                        {checkedIngredients.includes(index) && (
                          <FaCheck className="text-white text-xs" />
                        )}
                      </div>
                      <span className={`${
                        checkedIngredients.includes(index) 
                          ? 'line-through text-gray-500 dark:text-gray-500' 
                          : 'text-gray-800 dark:text-white'
                      }`}>
                        {ing.measure || ''} {ing.name || ing}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Progress */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</span>
                  <span className="text-sm font-bold text-orange-500">
                    {completedSteps.length}/{steps.length} steps
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-orange-400 to-orange-600 h-3 rounded-full transition-all"
                    style={{ width: `${(completedSteps.length / steps.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookingMode;
