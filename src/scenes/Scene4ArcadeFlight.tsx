import React, { useState, useEffect, useRef } from 'react';
import type { SceneProps } from '../types/scene';
import { HeaderUI } from '../components/HeaderUI';
import { DialogueBox } from '../components/DialogueBox';
import { SCENE4_VICTORY_DIALOGUE } from '../config/dialogues';
import { ASSETS } from '../config/assets';
import { FALLING_OBSTACLES, getRandomFallingObstacle, type FallingObstacleConfig } from '../config/obstacles';
import { soundManager } from '../audio/soundManager';
import { spawnEffect, updateEffects, drawEffects, drawEngineFlame, type VisualEffect } from '../effects/visualEffects';
import { Shield, RotateCcw } from 'lucide-react';
import './Scene4ArcadeFlight.css';

interface BaseObstacle {
  id: number;
  type: 'bird' | 'falling';
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  animFrame: number;
}

interface BirdObstacle extends BaseObstacle {
  type: 'bird';
  direction: 'left' | 'right';
  baseY: number;
  bobPhase: number;
}

interface FallingObstacle extends BaseObstacle {
  type: 'falling';
  config: FallingObstacleConfig;
  rotation: number;
  rotationSpeed: number;
}

type Obstacle = BirdObstacle | FallingObstacle;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const MAX_STAGE = 2;

export const Scene4ArcadeFlight: React.FC<SceneProps> = ({ onNextScene, onGoToMenu }) => {
  // Game states: 'playing' | 'stage_transition' | 'game_over' | 'orbit_celebration'
  const [gameState, setGameState] = useState<'playing' | 'stage_transition' | 'game_over' | 'orbit_celebration'>('playing');
  const [stage, setStage] = useState<number>(1); // 1, 2 (MAX_STAGE)
  const [lives, setLives] = useState<number>(3);
  const [progress, setProgress] = useState<number>(0); // 0 to 100%
  const [stageAnnouncement, setStageAnnouncement] = useState<string>('СТУПЕНЬ I: АТМОСФЕРА');
  const [celebrationDialogueIndex, setCelebrationDialogueIndex] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});

  // Preload all sprite placeholder images from asset registry
  useEffect(() => {
    const urls: Record<string, string> = {
      rocket1: ASSETS.sprites.rocket,
      rocket2: ASSETS.sprites.rocket_stage2,
      bird: ASSETS.sprites.bird,
      explosion: ASSETS.effects.explosion,
      engine_fire: ASSETS.effects.engine_fire,
      stage_separation: ASSETS.effects.stage_separation
    };

    // Add all falling obstacle images from config
    FALLING_OBSTACLES.forEach(obs => {
      urls[obs.id] = obs.imageUrl;
    });

    Object.entries(urls).forEach(([key, url]) => {
      const img = new Image();
      img.src = url;
      imagesRef.current[key] = img;
    });
  }, []);

  // References for mutable game loop state
  const stateRef = useRef({
    gameState: 'playing',
    stage: 1,
    lives: 3,
    progress: 0,
    rocketX: 640,
    rocketY: 570,
    rocketVx: 0,
    invulnerableTime: 0,
    screenShake: 0,
    lastTime: performance.now(),
    isLeftPressed: false,
    isRightPressed: false,
    obstacles: [] as Obstacle[],
    particles: [] as Particle[],
    effects: [] as VisualEffect[],
    stars: [] as { x: number; y: number; speed: number; size: number; color: string }[],
    clouds: [] as { x: number; y: number; speed: number; width: number; height: number; opacity: number }[],
    nextObstacleId: 1,
    obstacleTimer: 0,
    stageTransitionTimer: 0
  });

  // Keep stateRef synced with React state
  useEffect(() => {
    stateRef.current.gameState = gameState;
  }, [gameState]);

  // Touch control callbacks
  const handleTouchLeftStart = () => { stateRef.current.isLeftPressed = true; };
  const handleTouchLeftEnd = () => { stateRef.current.isLeftPressed = false; };
  const handleTouchRightStart = () => { stateRef.current.isRightPressed = true; };
  const handleTouchRightEnd = () => { stateRef.current.isRightPressed = false; };

  // Restart minigame
  const handleRestartGame = () => {
    soundManager.playClick();
    const st = stateRef.current;
    st.gameState = 'playing';
    st.stage = 1;
    st.lives = 3;
    st.progress = 0;
    st.rocketX = 640;
    st.invulnerableTime = 0;
    st.screenShake = 0;
    st.obstacles = [];
    st.particles = [];
    st.obstacleTimer = 0;
    st.lastTime = performance.now();

    setGameState('playing');
    setStage(1);
    setLives(3);
    setProgress(0);
    setStageAnnouncement('СТУПЕНЬ I: АТМОСФЕРА');
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        stateRef.current.isLeftPressed = true;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        stateRef.current.isRightPressed = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        stateRef.current.isLeftPressed = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        stateRef.current.isRightPressed = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Handle Tab Blur / Pause & Resume
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stateRef.current.isLeftPressed = false;
        stateRef.current.isRightPressed = false;
      } else {
        stateRef.current.lastTime = performance.now();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Main Canvas Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize stars & clouds
    const stars: { x: number; y: number; speed: number; size: number; color: string }[] = [];
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        speed: 1 + Math.random() * 4,
        size: 1 + Math.random() * 2,
        color: ['#ffffff', '#38bdf8', '#c084fc', '#f472b6'][Math.floor(Math.random() * 4)]
      });
    }
    stateRef.current.stars = stars;

    const clouds: { x: number; y: number; speed: number; width: number; height: number; opacity: number }[] = [];
    for (let i = 0; i < 10; i++) {
      clouds.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        speed: 0.5 + Math.random() * 1.5,
        width: 120 + Math.random() * 160,
        height: 40 + Math.random() * 60,
        opacity: 0.15 + Math.random() * 0.25
      });
    }
    stateRef.current.clouds = clouds;

    // Developer / QA testing helper
    (window as unknown as { __COSMOBYTE_SKIP_TO_ORBIT__?: () => void }).__COSMOBYTE_SKIP_TO_ORBIT__ = () => {
      stateRef.current.stage = 2;
      stateRef.current.progress = 100;
      stateRef.current.gameState = 'orbit_celebration';
      stateRef.current.obstacles = [];
      setStage(2);
      setProgress(100);
      setGameState('orbit_celebration');
    };

    (window as unknown as { __COSMOBYTE_FINISH_STAGE__?: () => void }).__COSMOBYTE_FINISH_STAGE__ = () => {
      if (stateRef.current.gameState === 'playing') {
        stateRef.current.progress = 100;
      }
    };

    let animId: number;

    const gameLoop = (now: number) => {
      const st = stateRef.current;
      let dt = (now - st.lastTime) / 1000;
      st.lastTime = now;

      // Cap delta time to prevent tunneling during lag/tab switch
      if (dt > 0.1) dt = 0.1;

      // 1. UPDATE GAME LOGIC
      if (st.gameState === 'playing') {
        // Rocket movement - accelerated & agile
        const moveSpeed = 740;
        if (st.isLeftPressed) {
          st.rocketVx = -moveSpeed;
        } else if (st.isRightPressed) {
          st.rocketVx = moveSpeed;
        } else {
          st.rocketVx *= 0.72; // responsive crisp deceleration
        }

        st.rocketX += st.rocketVx * dt;
        // Keep within play zone boundaries
        const minX = 320;
        const maxX = 960;
        if (st.rocketX < minX) { st.rocketX = minX; st.rocketVx = 0; }
        if (st.rocketX > maxX) { st.rocketX = maxX; st.rocketVx = 0; }

        // Progress increment
        const stageRate = st.stage === 1 ? 4.2 : 4.9;
        st.progress += stageRate * dt;
        setProgress(Math.min(100, Math.floor(st.progress)));

        // Invulnerability timer decay
        if (st.invulnerableTime > 0) {
          st.invulnerableTime -= dt;
        }

        // Screen shake decay
        if (st.screenShake > 0) {
          st.screenShake -= dt * 15;
          if (st.screenShake < 0) st.screenShake = 0;
        }

        // Stage completion check
        if (st.progress >= 100) {
          if (st.stage < MAX_STAGE) {
            soundManager.playStageSeparation();
            spawnEffect(st.effects, { sprite: 'stage_separation', x: st.rocketX, y: st.rocketY, size: 200, duration: 0.9, growth: 0.6 });
            st.gameState = 'stage_transition';
            st.stageTransitionTimer = 2.4;
            setGameState('stage_transition');

            // Emit separation pyrotechnic burst particles
            for (let i = 0; i < 40; i++) {
              st.particles.push({
                x: st.rocketX + (Math.random() - 0.5) * 30,
                y: st.rocketY + 40,
                vx: (Math.random() - 0.5) * 350,
                vy: (Math.random() * 200) + 100,
                life: 1.2,
                maxLife: 1.2,
                color: ['#ffffff', '#facc15', '#f97316', '#38bdf8'][Math.floor(Math.random() * 4)],
                size: 2 + Math.random() * 4
              });
            }

            setStageAnnouncement('СТУПЕНЬ I СБРОШЕНА! ВКЛЮЧЕНИЕ СТУПЕНИ II: ВЫХОД В КОСМОС');
          } else {
            soundManager.playVictory();
            st.gameState = 'orbit_celebration';
            setGameState('orbit_celebration');
            st.obstacles = [];
          }
        }

        // Spawn obstacles
        const spawnInterval = st.stage === 1 ? 0.95 : 0.7;
        st.obstacleTimer += dt;
        if (st.obstacleTimer >= spawnInterval) {
          st.obstacleTimer = 0;

          // Birds are flying obstacles of the atmosphere; falling objects appear in both stages
          const canSpawnBirds = true;
          const isBird = canSpawnBirds && Math.random() < 0.5;

          if (isBird) {
            // Birds stream downwards past the rocket as the rocket rockets upwards!
            // Spawn at the top (Y = -50..60) and travel diagonally down-left or down-right
            const startFromLeft = Math.random() > 0.5;
            const startX = startFromLeft ? (280 + Math.random() * 200) : (780 + Math.random() * 200);
            const startY = -50;
            // Downward relative motion + horizontal diagonal drift
            const vx = (startFromLeft ? 1 : -1) * (120 + Math.random() * 90);
            const vy = 260 + Math.random() * 80 + st.stage * 40;

            st.obstacles.push({
              id: st.nextObstacleId++,
              type: 'bird',
              x: startX,
              y: startY,
              width: 52,
              height: 48,
              vx,
              vy,
              direction: vx > 0 ? 'right' : 'left',
              baseY: startY,
              bobPhase: Math.random() * Math.PI * 2,
              animFrame: 0
            });
          } else {
            // Spawn a falling obstacle from the configurable registry
            const obsConfig = getRandomFallingObstacle(st.stage);
            const speedMult = obsConfig.speedMultiplier ?? 1.0;
            const rotSpeed = obsConfig.rotationSpeed ?? 1.2;

            st.obstacles.push({
              id: st.nextObstacleId++,
              type: 'falling',
              x: 340 + Math.random() * 600,
              y: -60,
              width: obsConfig.width,
              height: obsConfig.height,
              vx: (Math.random() - 0.5) * 60,
              vy: (220 + Math.random() * 100 + st.stage * 70) * speedMult,
              config: obsConfig,
              rotation: Math.random() * Math.PI * 2,
              rotationSpeed: (Math.random() > 0.5 ? 1 : -1) * rotSpeed,
              animFrame: 0
            });
          }
        }

        // Player Rocket Hitbox (rocket is centered at rocketX, rocketY)
        // Stage 1: 52x100, Stage 2: 44x90
        const rocketW = st.stage === 1 ? 52 : 44;
        const rocketH = st.stage === 1 ? 100 : 90;
        const rocketHitbox = {
          left: st.rocketX - rocketW / 2 + 6,
          right: st.rocketX + rocketW / 2 - 6,
          top: st.rocketY - rocketH / 2 + 8,
          bottom: st.rocketY + rocketH / 2 - 8
        };

        // Update obstacles & check collisions
        for (let i = st.obstacles.length - 1; i >= 0; i--) {
          const obs = st.obstacles[i];
          obs.x += obs.vx * dt;
          obs.y += obs.vy * dt;
          obs.animFrame += dt * 8;

          if (obs.type === 'bird') {
            // Gentle atmospheric wave flutter
            obs.bobPhase += dt * 8;
            obs.x += Math.cos(obs.bobPhase) * 20 * dt;
          } else if (obs.type === 'falling') {
            obs.rotation += obs.rotationSpeed * dt;
          }

          // Hitbox for obstacle
          const obsHitbox = {
            left: obs.x - obs.width / 2 + 4,
            right: obs.x + obs.width / 2 - 4,
            top: obs.y - obs.height / 2 + 4,
            bottom: obs.y + obs.height / 2 - 4
          };

          // AABB Collision check
          const isColliding =
            obsHitbox.right > rocketHitbox.left &&
            obsHitbox.left < rocketHitbox.right &&
            obsHitbox.bottom > rocketHitbox.top &&
            obsHitbox.top < rocketHitbox.bottom;

          if (isColliding && st.invulnerableTime <= 0) {
            soundManager.playHit();
            st.lives--;
            setLives(st.lives);
            st.invulnerableTime = 1.6;
            st.screenShake = 14;
            spawnEffect(st.effects, { sprite: 'explosion', x: obs.x, y: obs.y, size: 72, duration: 0.55, growth: 0.5 });

            // Explosion sparks
            for (let p = 0; p < 26; p++) {
              st.particles.push({
                x: obs.x,
                y: obs.y,
                vx: (Math.random() - 0.5) * 320,
                vy: (Math.random() - 0.5) * 320,
                life: 0.6,
                maxLife: 0.6,
                color: obs.type === 'bird' ? '#facc15' : '#ef4444',
                size: 2 + Math.random() * 4
              });
            }

            st.obstacles.splice(i, 1);

            if (st.lives <= 0) {
              soundManager.playAlarm();
              st.gameState = 'game_over';
              setGameState('game_over');
              break;
            }
            continue;
          }

          // Despawn obstacles outside screen
          if (obs.y > 760 || obs.x < 180 || obs.x > 1100) {
            st.obstacles.splice(i, 1);
          }
        }

        // Thruster particles
        for (let p = 0; p < 3; p++) {
          st.particles.push({
            x: st.rocketX + (Math.random() - 0.5) * 14,
            y: st.rocketY + rocketH / 2,
            vx: (Math.random() - 0.5) * 40,
            vy: 200 + Math.random() * 200,
            life: 0.4,
            maxLife: 0.4,
            color: st.stage === 2 ? '#93c5fd' : '#38bdf8',
            size: 3 + Math.random() * 5
          });
        }
      } else if (st.gameState === 'stage_transition') {
        st.stageTransitionTimer -= dt;
        if (st.stageTransitionTimer <= 0) {
          st.stage++;
          setStage(st.stage);
          st.progress = 0;
          setProgress(0);
          st.gameState = 'playing';
          setGameState('playing');
        }
      }

      // Update particles
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          st.particles.splice(i, 1);
        }
      }

      // Update stars
      const starBaseSpeed = st.gameState === 'orbit_celebration' ? 20 : 60 + st.stage * 90;
      for (const s of st.stars) {
        s.y += s.speed * (starBaseSpeed / 30) * dt;
        if (s.y > 720) {
          s.y = 0;
          s.x = Math.random() * 1280;
        }
      }

      // 2. RENDER GRAPHICS
      ctx.save();

      // Screen shake translation
      if (st.screenShake > 0) {
        const shakeX = (Math.random() - 0.5) * st.screenShake;
        const shakeY = (Math.random() - 0.5) * st.screenShake;
        ctx.translate(shakeX, shakeY);
      }

      // Background Gradient based on stage
      let bgGrad: CanvasGradient;
      if (st.gameState === 'orbit_celebration') {
        bgGrad = ctx.createLinearGradient(0, 0, 0, 720);
        bgGrad.addColorStop(0, '#030712');
        bgGrad.addColorStop(0.7, '#070c1d');
        bgGrad.addColorStop(1, '#0e1d3e');
      } else if (st.stage === 1) {
        bgGrad = ctx.createLinearGradient(0, 0, 0, 720);
        bgGrad.addColorStop(0, '#0284c7');
        bgGrad.addColorStop(0.6, '#0369a1');
        bgGrad.addColorStop(1, '#1e3a8a');
      } else {
        bgGrad = ctx.createLinearGradient(0, 0, 0, 720);
        bgGrad.addColorStop(0, '#1e1b4b');
        bgGrad.addColorStop(0.5, '#0f172a');
        bgGrad.addColorStop(1, '#0284c7');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1280, 720);

      // Render Stars
      for (const s of st.stars) {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render Earth Curve in Orbit Celebration
      if (st.gameState === 'orbit_celebration') {
        const earthGrad = ctx.createRadialGradient(640, 1100, 200, 640, 1100, 600);
        earthGrad.addColorStop(0, '#38bdf8');
        earthGrad.addColorStop(0.2, '#0284c7');
        earthGrad.addColorStop(0.4, '#0369a1');
        earthGrad.addColorStop(0.7, '#082f49');
        earthGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = earthGrad;
        ctx.beginPath();
        ctx.arc(640, 1100, 580, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 25;
        ctx.beginPath();
        ctx.arc(640, 1100, 580, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Flight Corridor Boundary Guidelines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(300, 0, 680, 720);

      // Render Obstacles (USING ACTUAL PLACEHOLDER IMAGES!)
      for (const obs of st.obstacles) {
        ctx.save();
        ctx.translate(obs.x, obs.y);

        if (obs.type === 'bird') {
          // Render Bird Placeholder Image
          const birdImg = imagesRef.current.bird;
          if (obs.direction === 'left') {
            ctx.scale(-1, 1);
          }

          if (birdImg && birdImg.complete && birdImg.naturalWidth > 0) {
            ctx.drawImage(birdImg, -obs.width / 2, -obs.height / 2, obs.width, obs.height);
          } else {
            // Fallback tech placeholder box
            ctx.strokeStyle = '#facc15';
            ctx.strokeRect(-obs.width / 2, -obs.height / 2, obs.width, obs.height);
          }
        } else if (obs.type === 'falling') {
          // Render Falling Obstacle Placeholder Image (Debris, Piano, Satellite, etc.)
          ctx.rotate(obs.rotation);
          const obsImg = imagesRef.current[obs.config.id];

          if (obsImg && obsImg.complete && obsImg.naturalWidth > 0) {
            ctx.drawImage(obsImg, -obs.width / 2, -obs.height / 2, obs.width, obs.height);
          } else {
            ctx.strokeStyle = '#f87171';
            ctx.strokeRect(-obs.width / 2, -obs.height / 2, obs.width, obs.height);
          }
        }

        ctx.restore();
      }

      updateEffects(st.effects, dt);

      // Render Particles
      for (const p of st.particles) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      drawEffects(ctx, st.effects, imagesRef.current);

      if (st.gameState === 'playing') {
        const nozzleY = st.rocketY + (st.stage === 1 ? 112 : 100) / 2 - 6;
        drawEngineFlame(ctx, imagesRef.current.engine_fire, st.rocketX, nozzleY, 40, 110, now);
      }

      // Render Player Rocket (USING ACTUAL PLACEHOLDER IMAGES!)
      const isVisible = st.invulnerableTime <= 0 || Math.floor(st.invulnerableTime * 12) % 2 === 0;
      if (isVisible) {
        ctx.save();
        ctx.translate(st.rocketX, st.rocketY);

        // Pick rocket stage placeholder image from preloaded cache
        const rocketKey = st.stage === 1 ? 'rocket1' : 'rocket2';
        const rocketImg = imagesRef.current[rocketKey];

        const rW = st.stage === 1 ? 56 : 46;
        const rH = st.stage === 1 ? 112 : 100;

        if (rocketImg && rocketImg.complete && rocketImg.naturalWidth > 0) {
          ctx.drawImage(rocketImg, -rW / 2, -rH / 2, rW, rH);
        } else {
          ctx.strokeStyle = '#38bdf8';
          ctx.strokeRect(-rW / 2, -rH / 2, rW, rH);
        }

        // Invulnerable shield bubble
        if (st.invulnerableTime > 0) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(0, 0, 58, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        ctx.restore();
      }

      ctx.restore();

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  const handleCelebrationComplete = () => {
    onNextScene('scene5_space_rangers');
  };

  return (
    <div className="scene-container scene4-container">
      <HeaderUI />

      {/* HTML5 Canvas Viewport */}
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        className="arcade-canvas"
      />

      {/* In-Game Arcade HUD */}
      <div className="arcade-hud-overlay">
        {/* Left: Lives Counter */}
        <div className="hud-card lives-card">
          <span className="hud-card-label">ПРОЧНОСТЬ КОРПУСА:</span>
          <div className="lives-row">
            {[1, 2, 3].map(heartIndex => (
              <div
                key={heartIndex}
                className={`heart-icon-wrapper ${heartIndex <= lives ? 'active' : 'lost'}`}
              >
                <img src={ASSETS.ui.heart} alt="" className="heart-icon" />
              </div>
            ))}
          </div>
        </div>

        {/* Center: Stage & Progress Bar */}
        <div className="hud-card stage-card">
          <div className="stage-header">
            <span className="stage-num-badge">
              <img src={ASSETS.ui.stage_indicator} alt="" className="stage-icon" />
              СТУПЕНЬ {stage} / {MAX_STAGE}
            </span>
            <span className="stage-pct">{progress}%</span>
          </div>
          <div className="stage-progress-track">
            <div
              className="stage-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Right: Controls & Shield status */}
        <div className="hud-card shield-card">
          <Shield size={16} color="#38bdf8" />
          <span className="hud-card-label">УПРАВЛЕНИЕ: [ ◀ ] [ ▶ ] / ТАЧ</span>
        </div>
      </div>

      {/* Stage Separation Banner */}
      {gameState === 'stage_transition' && (
        <div className="stage-separation-banner">
          <div className="stage-sep-inner">
            <span className="sep-tag">ТЕЛЕМЕТРИЯ РАЗДЕЛЕНИЯ СТУПЕНЕЙ</span>
            <h2 className="sep-title">{stageAnnouncement}</h2>
          </div>
        </div>
      )}

      {/* Mobile Touch Navigation Buttons */}
      {gameState === 'playing' && (
        <div className="touch-controls-container">
          <button
            className="touch-btn left"
            onPointerDown={handleTouchLeftStart}
            onPointerUp={handleTouchLeftEnd}
            onPointerCancel={handleTouchLeftEnd}
            aria-label="Влево"
          >
            <img src={ASSETS.ui.touch_arrow_left} alt="" className="touch-arrow-img" />
            <span>ВЛЕВО</span>
          </button>
          <button
            className="touch-btn right"
            onPointerDown={handleTouchRightStart}
            onPointerUp={handleTouchRightEnd}
            onPointerCancel={handleTouchRightEnd}
            aria-label="Вправо"
          >
            <span>ВПРАВО</span>
            <img src={ASSETS.ui.touch_arrow_right} alt="" className="touch-arrow-img" />
          </button>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === 'game_over' && (
        <div className="minigame-defeat-overlay">
          <div className="defeat-modal-card">
            <h2 className="defeat-title">МИССИЯ ПРЕРВАНА</h2>
            <div className="defeat-divider" />
            <p className="defeat-text">
              Критическое повреждение обшивки на Ступени {stage}.
              Команда эвакуирована по аварийному протоколу.
            </p>
            <div className="defeat-actions">
              <button className="defeat-btn retry" onClick={handleRestartGame}>
                <RotateCcw size={18} />
                <span>ПОВТОРИТЬ ПОЛЁТ</span>
              </button>
              <button className="defeat-btn menu" onClick={onGoToMenu}>
                <span>В ГЛАВНОЕ МЕНЮ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Orbit Celebration Dialogue */}
      {gameState === 'orbit_celebration' && (
        <DialogueBox
          lines={SCENE4_VICTORY_DIALOGUE}
          currentLineIndex={celebrationDialogueIndex}
          onAdvance={() => setCelebrationDialogueIndex(prev => prev + 1)}
          onComplete={handleCelebrationComplete}
        />
      )}
    </div>
  );
};
