import React, { useState, useEffect } from 'react';

const NotificationSystem = () => {
  const [notifications, setNotifications] = useState([]);

  // Smart contextual notifications based on current page
  useEffect(() => {
    const getContextualMessage = () => {
      const currentPath = window.location.pathname;

      if (currentPath === '/gallery') {
        return [
          { text: '🖼️ Gallery loaded with lazy loading optimization', type: 'success', icon: '⚡' },
          { text: '🔍 Search functionality ready - try typing keywords', type: 'info', icon: '🔎' },
          { text: '📐 Switch between grid and masonry views available', type: 'info', icon: '🔄' },
          { text: '👆 Click any image for full-screen preview', type: 'info', icon: '🖼️' },
          { text: '⏬ Scroll down to load more images automatically', type: 'info', icon: '📱' },
          { text: '🏷️ Image tags help organize your collection', type: 'info', icon: '🏷️' }
        ];
      } else if (currentPath === '/annotations') {
        return [
          { text: '🏷️ Annotation tool activated - select an image first', type: 'success', icon: '🎯' },
          { text: '✏️ Draw rectangles to highlight image areas', type: 'info', icon: '✏️' },
          { text: '📝 Add descriptive labels to your selections', type: 'info', icon: '📝' },
          { text: '💾 Annotations save automatically as you work', type: 'success', icon: '💾' },
          { text: '🖱️ Click and drag to create annotation boxes', type: 'info', icon: '🖱️' },
          { text: '🎨 Canvas ready for precise area selection', type: 'info', icon: '🎨' }
        ];
      } else {
        return [
          { text: '🏠 Welcome to your photo management dashboard', type: 'info', icon: '👋' },
          { text: '🎨 Beautiful glass morphism UI activated', type: 'success', icon: '✨' },
          { text: '🌙 Toggle dark/light themes with top-right button', type: 'info', icon: '🌓' },
          { text: '🤖 AI Assistant ready - click bottom-right button', type: 'info', icon: '🤖' },
          { text: '📸 Navigate to Gallery to explore image features', type: 'info', icon: '📸' },
          { text: '🔐 Secure JWT authentication protecting your session', type: 'success', icon: '🔒' }
        ];
      }
    };

    const interval = setInterval(() => {
      const contextualMessages = getContextualMessage();
      const randomMessage = contextualMessages[Math.floor(Math.random() * contextualMessages.length)];

      const newNotification = {
        id: Date.now(),
        ...randomMessage,
        timestamp: new Date().toLocaleTimeString()
      };

      setNotifications(prev => [...prev.slice(-2), newNotification]);

      // Auto remove after 4 seconds
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== newNotification.id));
      }, 4000);

    }, 8000); // New notification every 8 seconds

    // Show immediate welcome notification
    const welcomeMessage = getContextualMessage()[0];
    const welcomeNotification = {
      id: Date.now(),
      ...welcomeMessage,
      timestamp: new Date().toLocaleTimeString()
    };
    setNotifications([welcomeNotification]);

    return () => clearInterval(interval);
  }, []);

  const getNotificationStyles = (type) => {
    switch (type) {
      case 'success':
        return 'border-green-200 dark:border-green-700 bg-green-50/90 dark:bg-green-900/30';
      case 'achievement':
        return 'border-yellow-200 dark:border-yellow-700 bg-yellow-50/90 dark:bg-yellow-900/30';
      case 'info':
      default:
        return 'border-blue-200 dark:border-blue-700 bg-blue-50/90 dark:bg-blue-900/30';
    }
  };

  const getIconBg = (type) => {
    switch (type) {
      case 'success':
        return 'bg-gradient-to-r from-green-500 to-emerald-500';
      case 'achievement':
        return 'bg-gradient-to-r from-yellow-500 to-orange-500';
      case 'info':
      default:
        return 'bg-gradient-to-r from-blue-500 to-purple-500';
    }
  };

  return (
    <div className="fixed top-6 right-6 z-40 space-y-3 pointer-events-none">
      {notifications.map((notification, index) => (
        <div
          key={notification.id}
          className={`backdrop-blur-lg rounded-xl p-4 shadow-2xl border transform transition-all duration-500 max-w-sm pointer-events-auto ${getNotificationStyles(notification.type)} ${
            index === notifications.length - 1 ? 'animate-slide-up' : ''
          }`}
          style={{
            transform: `translateY(${index * 10}px) scale(${1 - index * 0.05})`,
            opacity: 1 - index * 0.2
          }}
        >
          <div className="flex items-start space-x-3">
            <div className={`w-10 h-10 ${getIconBg(notification.type)} rounded-full flex items-center justify-center flex-shrink-0`}>
              <span className="text-white font-bold text-sm">{notification.icon}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 dark:text-white leading-tight">
                {notification.text}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {notification.timestamp}
              </p>
            </div>
            <button 
              onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors flex-shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationSystem;
