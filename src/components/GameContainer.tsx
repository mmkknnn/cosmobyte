import React, { useState, useEffect, useRef } from 'react';
import './GameContainer.css';

interface GameContainerProps {
  children: React.ReactNode;
}

export const GameContainer: React.FC<GameContainerProps> = ({ children }) => {
  const [scale, setScale] = useState<number>(1);
  const [isPortrait, setIsPortrait] = useState<boolean>(false);
  const [showOrientationHint, setShowOrientationHint] = useState<boolean>(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => {
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      // Base target resolution: 1280x720
      const targetWidth = 1280;
      const targetHeight = 720;

      // Margin allowance for screen edges
      const availableWidth = windowWidth;
      const availableHeight = windowHeight;

      const scaleX = availableWidth / targetWidth;
      const scaleY = availableHeight / targetHeight;
      const newScale = Math.min(scaleX, scaleY);

      setScale(Math.max(0.2, newScale));

      // Detect mobile portrait
      const isMobile = windowWidth <= 860 || 'ontouchstart' in window;
      setIsPortrait(isMobile && windowHeight > windowWidth);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return (
    <div className="game-wrapper">
      {/* Non-blocking mobile orientation tip */}
      {isPortrait && showOrientationHint && (
        <div className="orientation-tip">
          <span className="tip-icon">🔄</span>
          <span className="tip-text">Для лучшего опыта рекомендуется повернуть устройство горизонтально</span>
          <button
            className="tip-close"
            onClick={() => setShowOrientationHint(false)}
            aria-label="Закрыть подсказку"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main 1280x720 Letterboxed Game Viewport */}
      <div
        ref={containerRef}
        className="game-viewport"
        style={{
          transform: `scale(${scale})`,
          width: 1280,
          height: 720
        }}
      >
        <div className="game-screen-content">
          {children}
        </div>

        {/* Subtle retro CRT scanline & vignette overlay */}
        <div className="crt-scanlines" />
      </div>
    </div>
  );
};
