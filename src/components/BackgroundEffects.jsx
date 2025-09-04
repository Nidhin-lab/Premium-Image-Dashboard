import React from 'react';
import { motion } from 'framer-motion';

const BackgroundEffects = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Animated Gradient Orbs */}
      <motion.div
        className="absolute rounded-full opacity-60 blur-3xl"
        style={{
          width: 400,
          height: 400,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          top: '10%',
          left: '5%'
        }}
        animate={{
          x: [0, 100, 0],
          y: [0, 50, 0],
          scale: [1, 1.2, 1]
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut'
        }}
      />

      <motion.div
        className="absolute rounded-full opacity-50 blur-3xl"
        style={{
          width: 300,
          height: 300,
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          top: '60%',
          right: '10%'
        }}
        animate={{
          x: [0, -80, 0],
          y: [0, -60, 0],
          scale: [1, 0.8, 1]
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
          delay: 2
        }}
      />

      <motion.div
        className="absolute rounded-full opacity-40 blur-3xl"
        style={{
          width: 350,
          height: 350,
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          bottom: '20%',
          left: '40%'
        }}
        animate={{
          x: [0, 60, 0],
          y: [0, -40, 0],
          rotate: [0, 180, 360]
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
          delay: 1
        }}
      />

      {/* Floating Particles */}
      <div className="particles-container">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`
            }}
            animate={{
              y: [0, -100, 0],
              x: [0, Math.random() * 50 - 25, 0],
              opacity: [0.6, 1, 0.6]
            }}
            transition={{
              duration: 8 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: 'easeInOut'
            }}
          />
        ))}
      </div>

      {/* Floating Code Text */}
      <motion.div
        className="absolute text-4xl font-mono text-white/10 select-none"
        style={{ top: '30%', left: '15%' }}
        animate={{
          y: [0, -20, 0],
          rotate: [0, 5, 0],
          opacity: [0.1, 0.2, 0.1]
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          repeatType: 'mirror'
        }}
      >
        {'{ "developer": "Nidhin R" }'}
      </motion.div>

      <motion.div
        className="absolute text-2xl font-mono text-purple-300/10 select-none"
        style={{ bottom: '25%', right: '20%' }}
        animate={{
          y: [0, 15, 0],
          x: [0, -10, 0],
          opacity: [0.1, 0.15, 0.1]
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          repeatType: 'mirror',
          delay: 3
        }}
      >
        console.log("Premium Dashboard");
      </motion.div>
    </div>
  );
};

export default BackgroundEffects;
