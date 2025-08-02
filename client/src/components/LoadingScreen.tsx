import React, { useState, useEffect } from 'react';

interface LoadingScreenProps {
  onLoadingComplete: () => void;
}

export default function LoadingScreen({ onLoadingComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [currentTip, setCurrentTip] = useState(0);

  const loadingTips = [
    "🏝️ Preparando las islas tropicales...",
    "🌊 Cargando las olas del océano...",
    "🗿 Colocando los tótems tiki...",
    "🌺 Plantando las flores de hibisco...",
    "🥥 Recogiendo cocos frescos...",
    "🏖️ Extendiendo las hamacas en la playa..."
  ];

  useEffect(() => {
    const duration = 5000; // 5 seconds
    const interval = 50; // Update every 50ms
    const increment = 100 / (duration / interval);

    const timer = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + increment;
        if (newProgress >= 100) {
          clearInterval(timer);
          setTimeout(() => onLoadingComplete(), 200);
          return 100;
        }
        return newProgress;
      });
    }, interval);

    // Change tips every 800ms
    const tipTimer = setInterval(() => {
      setCurrentTip(prev => (prev + 1) % loadingTips.length);
    }, 800);

    return () => {
      clearInterval(timer);
      clearInterval(tipTimer);
    };
  }, [onLoadingComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-sky-300 via-sky-400 to-cyan-500 flex items-center justify-center">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating palm trees */}
        <div className="absolute top-10 left-10 text-6xl animate-bounce">🌴</div>
        <div className="absolute top-20 right-20 text-5xl animate-bounce" style={{ animationDelay: '1s' }}>🌴</div>
        <div className="absolute bottom-20 left-20 text-7xl animate-bounce" style={{ animationDelay: '2s' }}>🌴</div>
        
        {/* Floating elements */}
        <div className="absolute top-1/4 left-1/3 text-4xl animate-pulse">🌺</div>
        <div className="absolute top-1/3 right-1/4 text-3xl animate-pulse" style={{ animationDelay: '1.5s' }}>🥥</div>
        <div className="absolute bottom-1/3 left-1/2 text-4xl animate-pulse" style={{ animationDelay: '2.5s' }}>🏖️</div>
        
        {/* Tiki statuses */}
        <div className="absolute top-1/2 left-10 text-5xl animate-bounce" style={{ animationDelay: '0.5s' }}>🗿</div>
        <div className="absolute top-1/2 right-10 text-5xl animate-bounce" style={{ animationDelay: '3s' }}>🗿</div>
        
        {/* Ocean waves effect */}
        <div className="absolute bottom-0 left-0 w-full h-20 bg-gradient-to-t from-blue-500 to-transparent opacity-60">
          <div className="flex space-x-4 animate-pulse">
            <div className="text-4xl">🌊</div>
            <div className="text-3xl" style={{ animationDelay: '0.5s' }}>🌊</div>
            <div className="text-4xl" style={{ animationDelay: '1s' }}>🌊</div>
            <div className="text-3xl" style={{ animationDelay: '1.5s' }}>🌊</div>
          </div>
        </div>
      </div>

      {/* Main loading content */}
      <div className="relative z-10 text-center space-y-8 max-w-lg mx-auto px-6">
        {/* Title with tiki aesthetic */}
        <div className="space-y-4">
          <div className="text-6xl font-bold text-white drop-shadow-lg">
            🌴 ISLA BRIDGE 🌴
          </div>
          <div className="text-2xl text-yellow-200 font-bold drop-shadow-md" style={{ fontFamily: 'monospace' }}>
            ¡Aventura Tropical de Construcción de Puentes!
          </div>
        </div>

        {/* Animated tiki loading bar */}
        <div className="space-y-4">
          <div className="bg-black/30 rounded-full p-2 backdrop-blur-sm">
            <div className="bg-yellow-400 rounded-full h-6 transition-all duration-200 flex items-center justify-end pr-2" 
                 style={{ width: `${progress}%` }}>
              <div className="text-xl animate-bounce">🥥</div>
            </div>
          </div>
          
          <div className="text-lg text-white font-bold drop-shadow-md">
            {Math.round(progress)}%
          </div>
        </div>

        {/* Loading tips with tiki style */}
        <div className="bg-black/30 backdrop-blur-sm rounded-lg p-4 border-2 border-yellow-400">
          <div className="text-yellow-200 font-bold text-lg animate-pulse">
            {loadingTips[currentTip]}
          </div>
        </div>

        {/* Decorative bottom border */}
        <div className="flex justify-center space-x-4 text-3xl">
          <span className="animate-bounce">🐚</span>
          <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>⭐</span>
          <span className="animate-bounce" style={{ animationDelay: '0.6s' }}>🌺</span>
          <span className="animate-bounce" style={{ animationDelay: '0.9s' }}>⭐</span>
          <span className="animate-bounce" style={{ animationDelay: '1.2s' }}>🐚</span>
        </div>
      </div>
    </div>
  );
}