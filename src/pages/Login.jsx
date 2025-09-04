import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';

const Login = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [notification, setNotification] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();

  const showNotification = (type, message, duration = 3000) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), duration);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulate authentication delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      const success = await login(credentials.username, credentials.password);

      if (success) {
        setShowSuccess(true);
        showNotification('success', `Welcome back, ${credentials.username}! Authentication successful!`, 2000);

        // Professional success sequence
        setTimeout(() => {
          showNotification('info', 'Redirecting to your dashboard...', 1500);
        }, 2000);

        // The AuthContext will handle the actual redirect
      } else {
        showNotification('error', 'Invalid credentials. Please try again.', 4000);
      }
    } catch (error) {
      const errorMessage = error.message || 'Authentication failed';

      if (errorMessage.includes('Invalid username or password')) {
        showNotification('error', 'Invalid username or password. Please check your credentials.', 4000);
      } else if (errorMessage.includes('Username and password are required')) {
        showNotification('error', 'Please enter both username and password.', 4000);
      } else {
        showNotification('error', 'Authentication service unavailable. Please try again.', 4000);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const SuccessAnimation = () => (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0 }}
      className="fixed inset-0 bg-green-500/20 backdrop-blur-sm flex items-center justify-center z-50"
    >
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-2xl border-4 border-green-500 text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 0.6 }}
          className="text-6xl text-green-500 mb-4"
        >
          ✅
        </motion.div>
        <h2 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">
          Authentication Successful!
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Welcome to your Premium Dashboard
        </p>
        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 2 }}
            className="h-full bg-gradient-to-r from-green-400 to-green-600"
          />
        </div>
      </motion.div>
    </motion.div>
  );

  const NotificationToast = ({ notification }) => (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg min-w-[300px] ${
            notification.type === 'success' 
              ? 'bg-green-500 text-white' 
              : notification.type === 'error'
              ? 'bg-red-500 text-white'
              : 'bg-blue-500 text-white'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="text-2xl">
              {notification.type === 'success' && '🎉'}
              {notification.type === 'error' && '❌'}
              {notification.type === 'info' && '🚀'}
            </div>
            <div>
              <p className="font-medium">{notification.message}</p>
              <p className="text-sm opacity-75">⚡ Developed by Nidhin R</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Enhanced Man Hiding Face Animation with Funny Effects
  const ManHidingFace = () => {
    const isTyping = credentials.password.length > 0;

    return (
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ 
          opacity: 1, 
          x: 0,
          // Funny wobble effect when typing
          rotate: isTyping ? [0, 5, -5, 0] : 0
        }}
        transition={{ 
          duration: 0.5,
          rotate: { repeat: isTyping ? Infinity : 0, duration: 0.8 }
        }}
        className="absolute -top-24 -right-12 w-40 h-40 z-20"
        whileHover={{ 
          scale: 1.1,
          rotate: 360,
          transition: { duration: 0.8 }
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 160 140"
          fill="none"
          className="w-full h-full"
        >
          {/* Head with funny bouncing animation */}
          <motion.circle 
            cx="80" 
            cy="60" 
            r="35" 
            fill="#F4D1C1" 
            stroke="#E8B894" 
            strokeWidth="2"
            animate={isTyping ? {
              r: [35, 37, 35],
              fill: ["#F4D1C1", "#FFB6C1", "#F4D1C1"]
            } : {}}
            transition={{ duration: 0.6, repeat: isTyping ? Infinity : 0 }}
          />

          {/* Hair */}
          <motion.path 
            d="M50 35 Q80 20 110 35 Q115 45 105 55 Q80 25 55 55 Q45 45 50 35 Z" 
            fill="#8B4513"
            animate={isTyping ? {
              d: [
                "M50 35 Q80 20 110 35 Q115 45 105 55 Q80 25 55 55 Q45 45 50 35 Z",
                "M48 33 Q80 18 112 33 Q117 43 107 53 Q80 23 53 53 Q43 43 48 33 Z",
                "M50 35 Q80 20 110 35 Q115 45 105 55 Q80 25 55 55 Q45 45 50 35 Z"
              ]
            } : {}}
            transition={{ duration: 1, repeat: isTyping ? Infinity : 0 }}
          />

          {/* Body/Shoulders */}
          <ellipse cx="80" cy="115" rx="30" ry="25" fill="#4169E1" />

          {/* Eyes - Visible when NOT typing with blinking effect */}
          {!isTyping && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: [1, 1, 0, 1, 1, 1, 1],
                scale: [1, 1, 0.8, 1, 1, 1, 1]
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity, 
                times: [0, 0.1, 0.15, 0.2, 0.25, 0.8, 1] 
              }}
            >
              {/* Left eye */}
              <circle cx="70" cy="55" r="4" fill="#000" />
              <circle cx="71" cy="53" r="1.5" fill="#FFF" />

              {/* Right eye */}
              <circle cx="90" cy="55" r="4" fill="#000" />
              <circle cx="91" cy="53" r="1.5" fill="#FFF" />

              {/* Eyebrows */}
              <path d="M65 48 Q70 45 75 48" stroke="#8B4513" strokeWidth="2" strokeLinecap="round" />
              <path d="M85 48 Q90 45 95 48" stroke="#8B4513" strokeWidth="2" strokeLinecap="round" />
            </motion.g>
          )}

          {/* Nose */}
          <circle cx="80" cy="65" r="2" fill="#E8B894" />

          {/* Mouth - changes expression */}
          {!isTyping ? (
            <path d="M75 75 Q80 80 85 75" stroke="#C89A7A" strokeWidth="2" strokeLinecap="round" fill="none" />
          ) : (
            <motion.ellipse 
              cx="80" 
              cy="75" 
              rx="6" 
              ry="3" 
              fill="#C89A7A"
              animate={{
                ry: [3, 5, 3],
                rx: [6, 4, 6]
              }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          )}

          {/* Hands covering eyes when typing with shaking effect */}
          {isTyping && (
            <motion.g
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
                x: [0, -2, 2, 0], // Funny shaking effect
                y: [0, -1, 1, 0]
              }}
              transition={{ 
                opacity: { duration: 0.4 },
                scale: { duration: 0.4 },
                x: { duration: 0.3, repeat: Infinity },
                y: { duration: 0.3, repeat: Infinity, delay: 0.15 }
              }}
            >
              {/* Left hand */}
              <ellipse cx="62" cy="55" rx="12" ry="18" fill="#F4D1C1" transform="rotate(-20 62 55)" />

              {/* Right hand */}
              <ellipse cx="98" cy="55" rx="12" ry="18" fill="#F4D1C1" transform="rotate(20 98 55)" />

              {/* Fingers - Left hand */}
              <rect x="54" y="45" width="3" height="10" rx="1.5" fill="#E8B894" transform="rotate(-25 55.5 50)" />
              <rect x="57" y="43" width="3" height="12" rx="1.5" fill="#E8B894" transform="rotate(-20 58.5 49)" />
              <rect x="60" y="44" width="3" height="11" rx="1.5" fill="#E8B894" transform="rotate(-15 61.5 49.5)" />

              {/* Fingers - Right hand */}
              <rect x="103" y="45" width="3" height="10" rx="1.5" fill="#E8B894" transform="rotate(25 104.5 50)" />
              <rect x="100" y="43" width="3" height="12" rx="1.5" fill="#E8B894" transform="rotate(20 101.5 49)" />
              <rect x="97" y="44" width="3" height="11" rx="1.5" fill="#E8B894" transform="rotate(15 98.5 49.5)" />
            </motion.g>
          )}

          {/* Speech bubble with message and bouncing animation */}
          {isTyping && (
            <motion.g
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ 
                opacity: 1, 
                scale: [1, 1.1, 1],
                y: [0, -5, 0]
              }}
              transition={{ 
                opacity: { delay: 0.3, duration: 0.4 },
                scale: { duration: 1, repeat: Infinity, delay: 0.3 },
                y: { duration: 1.5, repeat: Infinity, delay: 0.3 }
              }}
            >
              {/* Speech bubble */}
              <ellipse cx="130" cy="30" rx="28" ry="18" fill="#FFFFFF" stroke="#E5E5E5" strokeWidth="2" />

              {/* Speech bubble tail */}
              <path d="M110 40 L100 50 L115 45 Z" fill="#FFFFFF" stroke="#E5E5E5" strokeWidth="2" />

              {/* Text in speech bubble */}
              <text x="130" y="25" textAnchor="middle" fill="#333" fontSize="9" fontWeight="600">
                I will close
              </text>
              <text x="130" y="36" textAnchor="middle" fill="#333" fontSize="9" fontWeight="600">
                my eyes!
              </text>
            </motion.g>
          )}

          {/* Arms */}
          {isTyping && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: 1,
                rotate: [0, 2, -2, 0] // Slight arm movement
              }}
              transition={{ 
                opacity: { duration: 0.3 },
                rotate: { duration: 0.8, repeat: Infinity }
              }}
            >
              {/* Left arm */}
              <ellipse cx="55" cy="85" rx="8" ry="20" fill="#F4D1C1" transform="rotate(-30 55 85)" />

              {/* Right arm */}
              <ellipse cx="105" cy="85" rx="8" ry="20" fill="#F4D1C1" transform="rotate(30 105 85)" />
            </motion.g>
          )}
        </svg>

        {/* Additional funny text below when typing with bouncing animation */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ 
              opacity: 1, 
              y: [0, -5, 0],
              scale: [1, 1.05, 1]
            }}
            transition={{ 
              opacity: { delay: 0.5 },
              y: { duration: 1, repeat: Infinity, delay: 0.5 },
              scale: { duration: 1.2, repeat: Infinity, delay: 0.5 }
            }}
            className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs px-4 py-2 rounded-full whitespace-nowrap shadow-lg"
          >
            🙈 Can't see anything!
          </motion.div>
        )}

        {/* Funny sweat drops when typing */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1, repeat: Infinity, delay: 1 }}
            className="absolute top-4 left-8"
          >
            <div className="text-blue-400 text-lg">💧</div>
          </motion.div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 flex items-center justify-center p-4">
      {/* Background Animation */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-10 opacity-50">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-gradient-to-r from-blue-400 to-purple-400"
              style={{
                width: Math.random() * 100 + 20,
                height: Math.random() * 100 + 20,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: Math.random() * 3 + 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      </div>

      {/* Main Login Card */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Theme Toggle - RELOCATED to bottom left for better visibility */}
        <div className="fixed bottom-6 left-6 z-30">
          <ThemeToggle />
        </div>

        {/* Login Form */}
        <div className="glass-effect rounded-2xl p-8 border border-white/20 dark:border-gray-700/50 shadow-2xl relative overflow-visible">
          {/* Man Hiding Face Animation */}
          <ManHidingFace />

          <div className="text-center mb-8">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4"
            >
              <span className="text-2xl font-bold text-white">N</span>
            </motion.div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Premium Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              ⚡ Developed by Nidhin R ⚡
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Username
              </label>
              <motion.input
                whileFocus={{ scale: 1.02 }}
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                className="w-full p-4 bg-white/50 dark:bg-gray-800/50 border-2 border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
                placeholder="Enter your username"
                required
                disabled={isLoading}
              />
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <motion.input
                  whileFocus={{ scale: 1.02 }}
                  type={showPassword ? "text" : "password"}
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full p-4 pr-20 bg-white/50 dark:bg-gray-800/50 border-2 border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
                  placeholder="Enter your password"
                  required
                  disabled={isLoading}
                />

                {/* Show/Hide Password Button */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 px-3 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-md hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  tabIndex={-1}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full mr-2"
                  />
                  Authenticating...
                </div>
              ) : (
                '🚀 Sign In to Dashboard'
              )}
            </motion.button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-2">
              🎯 Demo Credentials:
            </p>
            <div className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
              <p><strong>Username:</strong> admin / user / demo</p>
              <p><strong>Password:</strong> password / admin / demo</p>
            </div>
          </div>

          {/* Features */}
          <div className="mt-6 text-center">
            <div className="flex justify-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                JWT Auth
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                Secure
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                Fast
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Success Animation Overlay */}
      <AnimatePresence>
        {showSuccess && <SuccessAnimation />}
      </AnimatePresence>

      {/* Notification Toast */}
      <NotificationToast notification={notification} />
    </div>
  );
};

export default Login;
