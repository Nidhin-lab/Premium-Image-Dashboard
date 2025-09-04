import React, { useState, useEffect } from 'react';

const MotionUI = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animations on mount
    setIsVisible(true);

    // Add floating animation keyframes to document
    const style = document.createElement('style');
    style.textContent = `
      @keyframes float {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        33% { transform: translateY(-10px) rotate(1deg); }
        66% { transform: translateY(-5px) rotate(-1deg); }
      }

      @keyframes pulse-ring {
        0% { transform: scale(0.8); opacity: 1; }
        100% { transform: scale(2.4); opacity: 0; }
      }

      @keyframes glow {
        0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.5); }
        50% { box-shadow: 0 0 30px rgba(147, 51, 234, 0.8); }
      }

      @keyframes shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }

      @keyframes bounce-in {
        0% { transform: scale(0.3) rotate(-45deg); opacity: 0; }
        50% { transform: scale(1.1) rotate(-10deg); }
        70% { transform: scale(0.9) rotate(5deg); }
        100% { transform: scale(1) rotate(0deg); opacity: 1; }
      }

      .floating { animation: float 6s ease-in-out infinite; }
      .pulse-ring { animation: pulse-ring 2s cubic-bezier(0.455, 0.03, 0.515, 0.955) infinite; }
      .glow-effect { animation: glow 3s ease-in-out infinite; }
      .shimmer-effect { 
        background: linear-gradient(45deg, transparent, rgba(255,255,255,0.4), transparent);
        background-size: 200% 200%;
        animation: shimmer 2s linear infinite;
      }
      .bounce-in { animation: bounce-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55); }

      .hover-lift {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .hover-lift:hover {
        transform: translateY(-8px) scale(1.02);
        box-shadow: 0 20px 40px rgba(0,0,0,0.15);
      }

      .interactive-button {
        position: relative;
        overflow: hidden;
        transition: all 0.3s ease;
      }
      .interactive-button::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 0;
        height: 0;
        background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%);
        transition: all 0.6s ease;
        transform: translate(-50%, -50%);
        border-radius: 50%;
      }
      .interactive-button:hover::before {
        width: 300px;
        height: 300px;
      }

      .magnetic-hover {
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .parallax-element {
        transition: transform 0.1s ease-out;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Magnetic hover effect
  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    card.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px) rotateX(${y * 0.1}deg) rotateY(${x * 0.1}deg)`;
  };

  const handleMouseLeave = (e) => {
    e.currentTarget.style.transform = 'translate(0px, 0px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <>
      {/* Floating Action Bubbles */}
      <div className="fixed top-20 left-10 z-30 pointer-events-none">
        <div className="floating">
          <div className="w-4 h-4 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full opacity-60"></div>
        </div>
      </div>

      <div className="fixed top-32 right-20 z-30 pointer-events-none">
        <div className="floating" style={{animationDelay: '2s'}}>
          <div className="w-3 h-3 bg-gradient-to-r from-pink-400 to-red-500 rounded-full opacity-50"></div>
        </div>
      </div>

      <div className="fixed bottom-40 left-20 z-30 pointer-events-none">
        <div className="floating" style={{animationDelay: '4s'}}>
          <div className="w-5 h-5 bg-gradient-to-r from-green-400 to-blue-500 rounded-full opacity-40"></div>
        </div>
      </div>

      {/* Enhanced Cursor Trail */}
      <div id="cursor-trail" className="fixed pointer-events-none z-50" style={{
        width: '20px',
        height: '20px',
        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8), transparent)',
        borderRadius: '50%',
        transform: 'translate(-50%, -50%)',
        transition: 'all 0.1s ease',
        mixBlendMode: 'difference'
      }}></div>

      {/* Interactive Demo Cards */}
      {isVisible && (
        <div className="fixed bottom-20 right-20 space-y-4 z-40">
          {/* Pulse Ring Demo */}
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 bg-blue-500 rounded-full pulse-ring"></div>
            <div className="relative w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center bounce-in">
              <span className="text-white font-bold">🎯</span>
            </div>
          </div>

          {/* Glow Effect Demo */}
          <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl glow-effect flex items-center justify-center bounce-in" style={{animationDelay: '0.2s'}}>
            <span className="text-white font-bold">✨</span>
          </div>

          {/* Interactive Button Demo */}
          <button 
            className="interactive-button w-16 h-16 bg-gradient-to-r from-green-500 to-teal-500 rounded-xl flex items-center justify-center text-white font-bold hover-lift bounce-in"
            style={{animationDelay: '0.4s'}}
          >
            🚀
          </button>
        </div>
      )}
    </>
  );
};

export const MotionEnhancer = () => {
  useEffect(() => {
    // Enhanced cursor trail
    let mouseX = 0, mouseY = 0;
    let trailX = 0, trailY = 0;

    const updateCursorTrail = () => {
      trailX += (mouseX - trailX) * 0.1;
      trailY += (mouseY - trailY) * 0.1;

      const trail = document.getElementById('cursor-trail');
      if (trail) {
        trail.style.left = trailX + 'px';
        trail.style.top = trailY + 'px';
      }

      requestAnimationFrame(updateCursorTrail);
    };

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    document.addEventListener('mousemove', handleMouseMove);
    updateCursorTrail();

    
    const addMotionToElements = () => {
      // Enhance existing buttons
      const buttons = document.querySelectorAll('button:not(.motion-enhanced)');
      buttons.forEach(button => {
        button.classList.add('hover-lift', 'motion-enhanced');
      });

      // Enhance existing cards
      const cards = document.querySelectorAll('.glass-effect:not(.motion-enhanced)');
      cards.forEach(card => {
        card.classList.add('hover-lift', 'motion-enhanced');
      });

      // Add magnetic effect to navigation items
      const navItems = document.querySelectorAll('nav a:not(.motion-enhanced)');
      navItems.forEach(item => {
        item.classList.add('magnetic-hover', 'motion-enhanced');

        item.addEventListener('mouseenter', (e) => {
          e.target.style.transform = 'scale(1.1)';
        });

        item.addEventListener('mouseleave', (e) => {
          e.target.style.transform = 'scale(1)';
        });
      });
    };

    
    setTimeout(addMotionToElements, 1000);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return null;
};

export default MotionUI;
