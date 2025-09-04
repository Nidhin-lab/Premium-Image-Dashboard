import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const VoiceCommands = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [lastCommand, setLastCommand] = useState('');
  const [showCommands, setShowCommands] = useState(false);
  const recognitionRef = useRef(null);
  const navigate = useNavigate();

  // Voice commands mapping
  const commands = {
    'open gallery': () => navigate('/gallery'),
    'go to gallery': () => navigate('/gallery'),
    'show gallery': () => navigate('/gallery'),
    'open annotations': () => navigate('/annotations'),
    'go to annotations': () => navigate('/annotations'),
    'show annotations': () => navigate('/annotations'),
    'go home': () => navigate('/'),
    'go to home': () => navigate('/'),
    'show home': () => navigate('/'),
    'switch theme': () => document.querySelector('[aria-label="Toggle theme"]')?.click(),
    'toggle theme': () => document.querySelector('[aria-label="Toggle theme"]')?.click(),
    'dark mode': () => document.querySelector('[aria-label="Toggle theme"]')?.click(),
    'light mode': () => document.querySelector('[aria-label="Toggle theme"]')?.click(),
    'help': () => setShowCommands(true),
    'show commands': () => setShowCommands(true),
    'what can you do': () => setShowCommands(true)
  };

  useEffect(() => {
    // Check if browser supports speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setIsSupported(true);

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();

      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const currentTranscript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');

        setTranscript(currentTranscript);

        // Check for commands in final results
        if (event.results[event.results.length - 1].isFinal) {
          const command = currentTranscript.toLowerCase().trim();
          executeCommand(command);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [navigate]);

  const executeCommand = (command) => {
    for (const [trigger, action] of Object.entries(commands)) {
      if (command.includes(trigger)) {
        setLastCommand(trigger);
        action();

        // Show success notification
        showNotification(`✅ Command executed: "${trigger}"`);
        return;
      }
    }

    // Unknown command
    showNotification(`❓ Unknown command: "${command}"`);
  };

  const showNotification = (message) => {
    // Create temporary notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-20 right-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-slide-up';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  };

  const toggleListening = () => {
    if (!isSupported) {
      alert('Voice recognition not supported in this browser');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setTranscript('');
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
      setTranscript('');
    }
  };

  if (!isSupported) return null;

  return (
    <>
      {/* Voice Command Button */}
      <button
        onClick={toggleListening}
        className={`fixed bottom-28 left-6 w-14 h-14 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 z-50 flex items-center justify-center text-2xl ${
          isListening 
            ? 'bg-gradient-to-r from-red-500 to-pink-500 animate-pulse shadow-red-500/25' 
            : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-green-500/25'
        }`}
        title={isListening ? 'Stop Voice Commands' : 'Start Voice Commands'}
      >
        {isListening ? '🛑' : '🎤'}
      </button>

      {/* Live Transcript */}
      {isListening && (
        <div className="fixed bottom-48 left-6 max-w-xs bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg rounded-xl p-4 border border-white/30 dark:border-gray-700/50 shadow-2xl z-50">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-gray-800 dark:text-white">Listening...</span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {transcript || 'Say something...'}
          </p>
        </div>
      )}

      {/* Help Button */}
      <button
        onClick={() => setShowCommands(true)}
        className="fixed bottom-48 right-6 w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-full shadow-xl hover:shadow-yellow-500/25 transition-all duration-300 transform hover:scale-110 z-50 flex items-center justify-center"
        title="Voice Commands Help"
      >
        <span className="text-lg">❓</span>
      </button>

      {/* Commands Help Modal */}
      {showCommands && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white">🎤 Voice Commands</h3>
              <button
                onClick={() => setShowCommands(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Click the microphone button and say any of these commands:
              </div>

              <div className="grid gap-3">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                  <h4 className="font-semibold text-blue-700 dark:text-blue-300 mb-1">Navigation</h4>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• "Open gallery" / "Go to gallery"</li>
                    <li>• "Open annotations"</li>
                    <li>• "Go home"</li>
                  </ul>
                </div>

                <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                  <h4 className="font-semibold text-purple-700 dark:text-purple-300 mb-1">Appearance</h4>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• "Switch theme" / "Toggle theme"</li>
                    <li>• "Dark mode" / "Light mode"</li>
                  </ul>
                </div>

                <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-lg">
                  <h4 className="font-semibold text-green-700 dark:text-green-300 mb-1">Help</h4>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• "Help" / "Show commands"</li>
                    <li>• "What can you do"</li>
                  </ul>
                </div>
              </div>

              {lastCommand && (
                <div className="mt-4 p-3 bg-green-100 dark:bg-green-900/30 border-l-4 border-green-500 rounded">
                  <p className="text-sm text-green-700 dark:text-green-300">
                    <strong>Last command:</strong> "{lastCommand}"
                  </p>
                </div>
              )}

              <div className="mt-6 text-xs text-gray-500 dark:text-gray-400 text-center">
                <p>🎯 Tip: Speak clearly and wait for the microphone to stop listening before speaking again</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VoiceCommands;
