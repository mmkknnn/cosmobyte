import React, { useEffect, useRef } from 'react';
import type { SceneProps } from '../types/scene';
import { HeaderUI } from '../components/HeaderUI';
import { ASSETS } from '../config/assets';
import { soundManager } from '../audio/soundManager';
import { RotateCcw, Home, Sparkles, Star, Award } from 'lucide-react';
import './VictoryScene.css';

export const VictoryScene: React.FC<SceneProps> = ({ onNextScene, onGoToMenu }) => {
  const fireworksCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    soundManager.playVictory();

    // Canvas holiday fireworks & cosmic confetti
    const canvas = fireworksCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const confetti: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      rotation: number;
      rotSpeed: number;
    }[] = [];

    const colors = ['#facc15', '#f43f5e', '#38bdf8', '#4ade80', '#c084fc', '#ffffff'];

    for (let i = 0; i < 90; i++) {
      confetti.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        vx: (Math.random() - 0.5) * 60,
        vy: 30 + Math.random() * 70,
        size: 3 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4
      });
    }

    const loop = () => {
      ctx.clearRect(0, 0, 1280, 720);

      for (const c of confetti) {
        c.y += c.vy * 0.016;
        c.x += c.vx * 0.016;
        c.rotation += c.rotSpeed * 0.016;

        if (c.y > 720) {
          c.y = -10;
          c.x = Math.random() * 1280;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 1.5);
        ctx.restore();
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animId);
  }, []);

  const handlePlayAgain = () => {
    soundManager.playClick();
    onNextScene('scene1_radio');
  };

  const handleMenu = () => {
    soundManager.playClick();
    onGoToMenu();
  };

  return (
    <div className="scene-container victory-container">
      <HeaderUI />

      {/* Orbit Space Background */}
      <div
        className="scene-bg"
        style={{ backgroundImage: `url(${ASSETS.backgrounds.space.url})` }}
      >
        <div className="victory-space-ambient" />
      </div>

      {/* Confetti & Fireworks Canvas */}
      <canvas
        ref={fireworksCanvasRef}
        width={1280}
        height={720}
        className="fireworks-canvas"
      />

      {/* Earth & Cruising Rocket */}
      <div className="orbital-vista">
        <div className="floating-earth-sphere" />
        <div className="shining-star-beacon">
          <Star size={44} className="star-core" />
          <div className="star-rings" />
        </div>
      </div>

      {/* Holiday Greeting Modal Card */}
      <div className="victory-card-wrapper">
        <div className="victory-card">
          <div className="holiday-badge">
            <Sparkles size={16} color="#facc15" />
            <span>НОВОГОДНЕЕ ПОСЛАНИЕ :: ГАЛАКТИКА АКВАБАЙТУС 🦡👨‍🚀</span>
            <Sparkles size={16} color="#facc15" />
          </div>

          <h1 className="victory-title">
            ГЛАВНАЯ ЗВЕЗДА ВОССТАНОВЛЕНА!
          </h1>

          <div className="secret-phrase-callout">
            <span className="secret-label">СЕКРЕТНЫЙ РЕЦЕПТ КОСМИЧЕСКОГО ЧУДА РАЗГАДАН!</span>
          </div>

          {/* Festive Greeting Letter */}
          <div className="holiday-letter-box">
            <p className="greeting-paragraph">
              🚀 <strong>Дорогие экипажи и капитан Хоря!</strong>
            </p>
            <p className="greeting-paragraph">
              Команда <strong>АПОЛЛОН-11</strong> преодолела плотные слои атмосферы, обошла космические вихри и доставила ответ на главный вопрос экспедиции!
            </p>
            <p className="greeting-paragraph highlight">
              «Секретный рецепт космического чуда» — это дружба, сплочённость команды и хорошее настроение. Вот и весь секрет!
            </p>
            <p className="greeting-paragraph">
              Пусть в Новом Году ваши двигатели гудят без перебоев, все курсы ведут к открытиям, а сияние Главной Звезды согревает каждый звёздный отсек!
            </p>
            <div className="greeting-signature">
              <span>С наступающим Новым годом, друзья! Счастливого полёта! 🎄✨</span>
              <span className="sign-crew">— Ваш экипаж Аполлон-11</span>
            </div>
          </div>

          {/* Shards Award */}
          <div className="shards-award-banner">
            <div className="shard-item">
              <Star size={24} className="shard-star glow" />
              <span>ОСКОЛОК ЗВЕЗДЫ #1</span>
            </div>
            <div className="shards-divider">+</div>
            <div className="shard-item">
              <Star size={24} className="shard-star glow" />
              <span>ОСКОЛОК ЗВЕЗДЫ #2</span>
            </div>
            <div className="award-tag">
              <Award size={16} color="#facc15" /> НАГРАДА ЗА ПОЗДРАВЛЕНИЕ ПОЛУЧЕНА
            </div>
          </div>

          {/* Actions */}
          <div className="victory-actions">
            <button className="victory-btn primary" onClick={handlePlayAgain}>
              <RotateCcw size={18} />
              <span>ПОВТОРИТЬ ПОЛЁТ</span>
            </button>
            <button className="victory-btn secondary" onClick={handleMenu}>
              <Home size={18} />
              <span>ГЛАВНОЕ МЕНЮ</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
