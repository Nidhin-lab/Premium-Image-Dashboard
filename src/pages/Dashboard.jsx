import React, { useState } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import PhotoGallery from './PhotoGallery';
import ImageAnnotation from './ImageAnnotation';
import AIAssistant from '../components/AIAssistant';
import NotificationSystem from '../components/NotificationSystem';
import VoiceCommands from '../components/VoiceCommands';
import MotionUI, { MotionEnhancer } from '../components/MotionUI';
import BackgroundEffects from '../components/BackgroundEffects'; 

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const navigation = [
    { name: 'Gallery', href: '/gallery', icon: '🖼️' },
    { name: 'Annotations', href: '/annotations', icon: '🏷️' },
  ];

  const DashboardHome = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Welcome to Your Dashboard
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          Hello, <span className="font-semibold text-blue-600 dark:text-blue-400">{user?.username}</span>!
        </p>
        <div className="text-gray-500 dark:text-gray-400">
          🚀 Experience the future of photo management
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mt-16">
        <NavLink to="/gallery" className="group">
          <div className="glass-effect rounded-2xl p-8 hover:bg-white/20 dark:hover:bg-gray-800/30 transition-all duration-300 transform group-hover:scale-105 border border-white/20 dark:border-gray-700/50 hover:shadow-2xl">
            <div className="text-5xl mb-4 group-hover:animate-bounce">🖼️</div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Photo Gallery</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">Browse and manage your image collection with advanced features</p>
            <div className="text-blue-500 font-semibold group-hover:text-blue-600 transition-colors">
              Explore Gallery →
            </div>
          </div>
        </NavLink>

        <NavLink to="/annotations" className="group">
          <div className="glass-effect rounded-2xl p-8 hover:bg-white/20 dark:hover:bg-gray-800/30 transition-all duration-300 transform group-hover:scale-105 border border-white/20 dark:border-gray-700/50 hover:shadow-2xl">
            <div className="text-5xl mb-4 group-hover:animate-bounce">🏷️</div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Image Annotation</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">Add tags and annotations with precision tools</p>
            <div className="text-purple-500 font-semibold group-hover:text-purple-600 transition-colors">
              Start Annotating →
            </div>
          </div>
        </NavLink>
      </div>

      {/* Enhanced Active Features */}
      <div className="mt-16 text-center">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-8 animate-pulse">🏆 Active Features</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { icon: '🤖', title: 'AI Assistant', color: 'from-blue-400 to-blue-600' },
            { icon: '🔔', title: 'Notifications', color: 'from-green-400 to-green-600' },
            { icon: '🎤', title: 'Voice Commands', color: 'from-purple-400 to-purple-600' },
            { icon: '✨', title: 'Smart Annotation with Export Facility', color: 'from-pink-400 to-pink-600' }
          ].map((feature, index) => (
            <div 
              key={index} 
              className="glass-effect rounded-xl p-6 border border-white/20 dark:border-gray-700/50 hover:scale-105 transition-all duration-300 group cursor-pointer hover:shadow-xl"
              style={{ 
                animation: `float ${3 + index * 0.5}s ease-in-out infinite`,
                animationDelay: `${index * 0.2}s` 
              }}
            >
              <div className="text-3xl mb-2 group-hover:animate-spin transition-transform duration-500">
                {feature.icon}
              </div>
              <div className="text-gray-800 dark:text-white font-semibold mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {feature.title}
              </div>
              <div className={`h-1 rounded-full bg-gradient-to-r ${feature.color} opacity-70 group-hover:opacity-100 transition-opacity`}></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 relative">
      {/* ADD BACKGROUND EFFECTS - adds the moving animations */}
      <BackgroundEffects />

      {/* Navigation - with backdrop blur */}
      <nav className="glass-effect border-b border-white/20 dark:border-gray-700/50 sticky top-0 z-50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3 animate-pulse">
                    <span className="text-white font-bold">N</span>
                  </div>
                  <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Dashboard
                  </span>
                </div>
              </div>
              <div className="hidden md:ml-6 md:flex md:space-x-8">
                <NavLink
                  to="/"
                  className={({ isActive }) => `px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                    isActive && location.pathname === '/' 
                      ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400 shadow-lg' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-white/20 dark:hover:bg-gray-700/30'
                  }`}
                >
                  Home
                </NavLink>
                {navigation.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive }) => `px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                      isActive 
                        ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400 shadow-lg' 
                        : 'text-gray-700 dark:text-gray-300 hover:bg-white/20 dark:hover:bg-gray-700/30'
                    }`}
                  >
                    <span className="mr-2">{item.icon}</span>
                    {item.name}
                  </NavLink>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-500/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-500/30 transition-all duration-200 font-medium hover:scale-105 hover:shadow-lg"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 relative z-10">
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/gallery" element={<PhotoGallery />} />
          <Route path="/annotations" element={<ImageAnnotation />} />
        </Routes>
      </main>

      {/*  MODERN FOOTER */}
      <footer className="mt-16 relative overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 animate-gradient-x"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/30 to-purple-800/30"></div>

        {/* Floating orbs in footer */}
        <div className="absolute top-4 left-10 w-20 h-20 bg-white/20 rounded-full blur-xl animate-bounce" style={{ animationDelay: '0s', animationDuration: '3s' }}></div>
        <div className="absolute bottom-4 right-10 w-16 h-16 bg-yellow-300/30 rounded-full blur-lg animate-bounce" style={{ animationDelay: '1s', animationDuration: '4s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-12 h-12 bg-cyan-400/25 rounded-full blur-md animate-bounce" style={{ animationDelay: '2s', animationDuration: '5s' }}></div>

        <div className="relative z-10 border-t border-white/20 dark:border-gray-700/50">
          <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              {/*  developer credit with animation */}
              <div className="mb-8">
                <h1 className="text-4xl md:text-6xl font-black mb-4 animate-text-gradient bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 bg-clip-text text-transparent">
                  ⚡ Developed by Nidhin R ⚡
                </h1>
                <p className="text-lg text-white/90 mb-6 animate-pulse">
                  🚀 Premium Dashboard with Advanced Features
                </p>
                <div className="inline-block">
                  <a 
                    href="mailto:r.nidhinofficial@gmail.com"
                    className="inline-flex items-center px-6 py-3 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-full hover:bg-white/30 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl font-medium"
                  >
                    📧 r.nidhinofficial@gmail.com
                  </a>
                </div>
              </div>

              {/* Enhanced feature cards */}
              <div className="grid md:grid-cols-3 gap-8 mb-8">
                {[
                  { icon: '🎨', title: 'Modern Design', desc: 'Glassmorphism UI with stunning animations' },
                  { icon: '🚀', title: 'Advanced Features', desc: 'AI-powered annotation & gallery management' },
                  { icon: '🌓', title: 'Adaptive Themes', desc: 'Switch effortlessly between dark and light modes for optimal viewing' }
                ].map((feature, index) => (
                  <div 
                    key={index}
                    className="glass-effect rounded-xl p-6 border border-white/20 backdrop-blur-sm hover:scale-105 transition-all duration-300 hover:bg-white/10 group"
                    style={{ 
                      animation: `fadeInUp 0.6s ease-out`,
                      animationDelay: `${index * 0.2}s`,
                      animationFillMode: 'both'
                    }}
                  >
                    <div className="text-4xl mb-3 group-hover:animate-bounce">{feature.icon}</div>
                    <h3 className="font-bold text-white mb-2 text-lg group-hover:text-yellow-300 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-white/80 text-sm">
                      {feature.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Status indicators */}
              <div className="border-t border-white/20 pt-6">
                <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-white/80">
                  {[
                    { label: 'Live Dashboard', color: 'bg-green-500' },
                    { label: 'Secure Authentication', color: 'bg-blue-500' },
                    { label: 'Smart Annotations', color: 'bg-purple-500' },
                    { label: 'Export Ready', color: 'bg-pink-500' }
                  ].map((status, index) => (
                    <span key={index} className="flex items-center gap-2 hover:text-white transition-colors">
                      <span className={`w-2 h-2 ${status.color} rounded-full animate-pulse`}></span>
                      {status.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Core Components */}
      <AIAssistant />
      <NotificationSystem />
      <VoiceCommands />
      <MotionUI />
      <MotionEnhancer />
    </div>
  );
};

export default Dashboard;
