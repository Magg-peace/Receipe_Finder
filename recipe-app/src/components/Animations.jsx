// Floating Animation Component for Recipe App
import React from 'react';
import { motion } from 'framer-motion';

export const FloatingIcons = () => {
  const icons = [
    { emoji: '🍕', delay: 0, duration: 15 },
    { emoji: '🍔', delay: 2, duration: 18 },
    { emoji: '🍰', delay: 4, duration: 16 },
    { emoji: '🥗', delay: 6, duration: 17 },
    { emoji: '🍜', delay: 8, duration: 19 },
    { emoji: '🍪', delay: 10, duration: 15 },
    { emoji: '🥑', delay: 1, duration: 16 },
    { emoji: '🍓', delay: 3, duration: 17 },
    { emoji: '🥕', delay: 5, duration: 18 },
    { emoji: '🍉', delay: 7, duration: 16 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {icons.map((icon, index) => (
        <motion.div
          key={index}
          className="absolute text-4xl md:text-6xl opacity-20"
          initial={{
            x: Math.random() * window.innerWidth,
            y: window.innerHeight + 100,
          }}
          animate={{
            y: -200,
            x: [
              Math.random() * window.innerWidth,
              Math.random() * window.innerWidth,
              Math.random() * window.innerWidth,
            ],
            rotate: [0, 360],
          }}
          transition={{
            duration: icon.duration,
            delay: icon.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          {icon.emoji}
        </motion.div>
      ))}
    </div>
  );
};

export const FloatingIcon = ({ emoji, delay = 0, duration = 15, size = 'text-4xl' }) => {
  return (
    <motion.div
      className={`absolute ${size} opacity-20`}
      initial={{
        x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 800),
        y: typeof window !== 'undefined' ? window.innerHeight + 100 : 900,
      }}
      animate={{
        y: -200,
        x: [
          Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 800),
          Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 800),
        ],
        rotate: [0, 360],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'linear',
      }}
    >
      {emoji}
    </motion.div>
  );
};

export const SparkleEffect = ({ children }) => {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
    >
      {children}
    </motion.div>
  );
};

export const SlideInFromLeft = ({ children, delay = 0 }) => {
  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 100,
        damping: 15,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
};

export const SlideInFromRight = ({ children, delay = 0 }) => {
  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 100,
        damping: 15,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
};

export const FadeIn = ({ children, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        delay,
        ease: 'easeOut',
      }}
    >
      {children}
    </motion.div>
  );
};

export const BouncyCard = ({ children }) => {
  return (
    <motion.div
      whileHover={{
        y: -10,
        transition: {
          type: 'spring',
          stiffness: 400,
          damping: 10,
        },
      }}
      whileTap={{ scale: 0.98 }}
    >
      {children}
    </motion.div>
  );
};

export const PulseGlow = ({ children }) => {
  return (
    <motion.div
      animate={{
        boxShadow: [
          '0 0 0px rgba(255, 119, 119, 0)',
          '0 0 20px rgba(255, 119, 119, 0.5)',
          '0 0 0px rgba(255, 119, 119, 0)',
        ],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {children}
    </motion.div>
  );
};
