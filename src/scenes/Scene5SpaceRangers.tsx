import React, { useState, useEffect, useRef } from 'react';
import type { SceneProps } from '../types/scene';
import { HeaderUI } from '../components/HeaderUI';
import { ASSETS } from '../config/assets';
import { soundManager } from '../audio/soundManager';
import { spawnEffect, updateEffects, drawEffects, drawEngineFlame, type VisualEffect } from '../effects/visualEffects';
import { Compass, Crosshair, Zap, RotateCcw, Star, Radio } from 'lucide-react';
import './Scene5SpaceRangers.css';

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isEnemy: boolean;
  life: number;
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  hp: number;
  shootCooldown: number;
}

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

export const Scene5SpaceRangers: React.FC<SceneProps> = ({ onNextScene, onGoToMenu }) => {
  const [lives, setLives] = useState<number>(3);
  const [shardsCollected, setShardsCollected] = useState<number>(0); // 0, 1, 2
  const [recipeText, setRecipeText] = useState<string>('Секретный рецепт космического чуда: [...]');
  const [missionNotice, setMissionNotice] = useState<string>('СЕНСОРЫ: СЛЕДУЙТЕ ПО СТРЕЛКЕ К ПЕРВОМУ ОСКОЛКУ');
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [radarDistance, setRadarDistance] = useState<number>(1200);
  const [arrowAngleDeg, setArrowAngleDeg] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});

  // Bounded Space World Dimensions (3x larger than 1280x720)
  const WORLD_WIDTH = 2800;
  const WORLD_HEIGHT = 1800;

  // Mutable Game Loop State
  const stateRef = useRef({
    gameState: 'playing', // 'playing' | 'game_over' | 'victory_transition'
    lives: 3,
    shardsCollected: 0,
    playerX: 500,
    playerY: 900,
    playerVx: 0,
    playerVy: 0,
    playerAngle: 0, // radians, 0 = pointing UP
    invulnerableTime: 0,
    screenShake: 0,
    lastTime: performance.now(),
    shootCooldown: 0,
    // Inputs
    isThrust: false,
    isRotateLeft: false,
    isRotateRight: false,
    isFiring: false,
    // Objects
    projectiles: [] as Projectile[],
    enemies: [] as Enemy[],
    particles: [] as Particle[],
    effects: [] as VisualEffect[],
    stars: [] as { x: number; y: number; size: number; color: string }[],
    // Star Shard locations
    shard1: { x: 1400, y: 550, active: true },
    shard2: { x: 2300, y: 1350, active: false },
    nextEnemyId: 1,
    enemySpawnTimer: 0
  });

  // Preload placeholder sprites
  useEffect(() => {
    const urls: Record<string, string> = {
      rangerShip: ASSETS.sprites.space_ranger_ship,
      explosion: ASSETS.effects.explosion,
      engine_fire: ASSETS.effects.engine_fire,
      enemyShip: ASSETS.sprites.enemy_ship,
      starShard: ASSETS.sprites.star_shard,
      laserBolt: ASSETS.sprites.laser_bolt
    };

    Object.entries(urls).forEach(([key, url]) => {
      const img = new Image();
      img.src = url;
      imagesRef.current[key] = img;
    });
  }, []);

  // Keyboard navigation & actions
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        stateRef.current.isThrust = true;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        stateRef.current.isRotateLeft = true;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        stateRef.current.isRotateRight = true;
      } else if (e.code === 'Space') {
        e.preventDefault();
        stateRef.current.isFiring = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        stateRef.current.isThrust = false;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        stateRef.current.isRotateLeft = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        stateRef.current.isRotateRight = false;
      } else if (e.code === 'Space') {
        stateRef.current.isFiring = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // QA Helper for testing shard pickup
    (window as unknown as { __COSMOBYTE_GET_SHARD__?: (num: number) => void }).__COSMOBYTE_GET_SHARD__ = (num: number) => {
      const st = stateRef.current;
      if (num === 1) {
        st.playerX = st.shard1.x;
        st.playerY = st.shard1.y;
        st.playerVx = 0;
        st.playerVy = 0;
      } else if (num === 2) {
        st.playerX = st.shard2.x;
        st.playerY = st.shard2.y;
        st.playerVx = 0;
        st.playerVy = 0;
      }
    };

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Restart after defeat
  const handleRestart = () => {
    soundManager.playClick();
    const st = stateRef.current;
    st.gameState = 'playing';
    st.lives = 3;
    st.playerX = 500;
    st.playerY = 900;
    st.playerVx = 0;
    st.playerVy = 0;
    st.playerAngle = 0;
    st.invulnerableTime = 2.0;
    st.projectiles = [];
    st.enemies = [];
    st.particles = [];
    setLives(3);
    setIsGameOver(false);
  };

  // Main Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Generate static stars in the bounded world
    const stars: { x: number; y: number; size: number; color: string }[] = [];
    for (let i = 0; i < 220; i++) {
      stars.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * WORLD_HEIGHT,
        size: 1 + Math.random() * 2,
        color: ['#ffffff', '#38bdf8', '#c084fc', '#facc15'][Math.floor(Math.random() * 4)]
      });
    }
    stateRef.current.stars = stars;

    // Spawn initial enemy patrol drones
    stateRef.current.enemies = [
      { id: 1, x: 1100, y: 700, vx: 0, vy: 0, angle: 0, hp: 2, shootCooldown: 2 },
      { id: 2, x: 1600, y: 400, vx: 0, vy: 0, angle: 0, hp: 2, shootCooldown: 3 },
      { id: 3, x: 1900, y: 1100, vx: 0, vy: 0, angle: 0, hp: 2, shootCooldown: 1.5 }
    ];

    let animId: number;

    const gameLoop = (now: number) => {
      const st = stateRef.current;
      let dt = (now - st.lastTime) / 1000;
      st.lastTime = now;
      if (dt > 0.1) dt = 0.1;

      // 1. UPDATE LOGIC
      if (st.gameState === 'playing') {
        // Player Rotation
        const turnSpeed = 3.6; // rad/sec
        if (st.isRotateLeft) st.playerAngle -= turnSpeed * dt;
        if (st.isRotateRight) st.playerAngle += turnSpeed * dt;

        // Player Thrust
        const forwardX = Math.sin(st.playerAngle);
        const forwardY = -Math.cos(st.playerAngle);

        if (st.isThrust) {
          const accel = 620;
          st.playerVx += forwardX * accel * dt;
          st.playerVy += forwardY * accel * dt;

          // Thruster flame particles
          for (let p = 0; p < 2; p++) {
            st.particles.push({
              x: st.playerX - forwardX * 24 + (Math.random() - 0.5) * 8,
              y: st.playerY - forwardY * 24 + (Math.random() - 0.5) * 8,
              vx: -forwardX * (180 + Math.random() * 120) + (Math.random() - 0.5) * 40,
              vy: -forwardY * (180 + Math.random() * 120) + (Math.random() - 0.5) * 40,
              life: 0.3,
              maxLife: 0.3,
              color: '#facc15',
              size: 2.5 + Math.random() * 3
            });
          }
        }

        // Friction / drag
        st.playerVx *= 0.975;
        st.playerVy *= 0.975;

        // Speed cap
        const currentSpeed = Math.hypot(st.playerVx, st.playerVy);
        const maxSpeed = 460;
        if (currentSpeed > maxSpeed) {
          st.playerVx = (st.playerVx / currentSpeed) * maxSpeed;
          st.playerVy = (st.playerVy / currentSpeed) * maxSpeed;
        }

        st.playerX += st.playerVx * dt;
        st.playerY += st.playerVy * dt;

        // Bounded Sector Boundaries Check
        const margin = 40;
        if (st.playerX < margin) { st.playerX = margin; st.playerVx = 0; }
        if (st.playerX > WORLD_WIDTH - margin) { st.playerX = WORLD_WIDTH - margin; st.playerVx = 0; }
        if (st.playerY < margin) { st.playerY = margin; st.playerVy = 0; }
        if (st.playerY > WORLD_HEIGHT - margin) { st.playerY = WORLD_HEIGHT - margin; st.playerVy = 0; }

        // Player Firing
        st.shootCooldown -= dt;
        if (st.isFiring && st.shootCooldown <= 0) {
          st.shootCooldown = 0.22;
          soundManager.playLaserShot();

          const boltSpeed = 750;
          // Wingtip offset shots
          const perpX = -forwardY;
          const perpY = forwardX;

          [-12, 12].forEach(offset => {
            st.projectiles.push({
              x: st.playerX + perpX * offset + forwardX * 18,
              y: st.playerY + perpY * offset + forwardY * 18,
              vx: forwardX * boltSpeed + st.playerVx * 0.4,
              vy: forwardY * boltSpeed + st.playerVy * 0.4,
              isEnemy: false,
              life: 1.4
            });
          });
        }

        // Invulnerable / screen shake decay
        if (st.invulnerableTime > 0) st.invulnerableTime -= dt;
        if (st.screenShake > 0) {
          st.screenShake -= dt * 15;
          if (st.screenShake < 0) st.screenShake = 0;
        }

        // Update Projectiles
        for (let i = st.projectiles.length - 1; i >= 0; i--) {
          const b = st.projectiles[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.life -= dt;

          if (b.life <= 0 || b.x < 0 || b.x > WORLD_WIDTH || b.y < 0 || b.y > WORLD_HEIGHT) {
            st.projectiles.splice(i, 1);
            continue;
          }

          // Player projectile hit enemies
          if (!b.isEnemy) {
            for (let e = st.enemies.length - 1; e >= 0; e--) {
              const en = st.enemies[e];
              const dist = Math.hypot(b.x - en.x, b.y - en.y);
              if (dist < 28) {
                // Hit enemy!
                soundManager.playHit();
                en.hp--;
                st.projectiles.splice(i, 1);

                // Sparks
                for (let p = 0; p < 8; p++) {
                  st.particles.push({
                    x: en.x,
                    y: en.y,
                    vx: (Math.random() - 0.5) * 200,
                    vy: (Math.random() - 0.5) * 200,
                    life: 0.4,
                    maxLife: 0.4,
                    color: '#f87171',
                    size: 2 + Math.random() * 3
                  });
                }

                if (en.hp <= 0) {
                  // Destroy enemy!
                  soundManager.playStageSeparation();
                  spawnEffect(st.effects, { sprite: 'explosion', x: en.x, y: en.y, size: 96, duration: 0.7, growth: 0.6 });
                  for (let p = 0; p < 24; p++) {
                    st.particles.push({
                      x: en.x,
                      y: en.y,
                      vx: (Math.random() - 0.5) * 280,
                      vy: (Math.random() - 0.5) * 280,
                      life: 0.8,
                      maxLife: 0.8,
                      color: ['#f87171', '#facc15', '#ffffff'][Math.floor(Math.random() * 3)],
                      size: 3 + Math.random() * 4
                    });
                  }
                  st.enemies.splice(e, 1);
                }
                break;
              }
            }
          } else {
            // Enemy projectile hits player
            const distToPlayer = Math.hypot(b.x - st.playerX, b.y - st.playerY);
            if (distToPlayer < 24 && st.invulnerableTime <= 0) {
              soundManager.playHit();
              st.lives--;
              setLives(st.lives);
              st.invulnerableTime = 1.8;
              st.screenShake = 12;
              spawnEffect(st.effects, { sprite: 'explosion', x: st.playerX, y: st.playerY, size: 64, duration: 0.5, growth: 0.4 });
              st.projectiles.splice(i, 1);

              if (st.lives <= 0) {
                soundManager.playAlarm();
                st.gameState = 'game_over';
                setIsGameOver(true);
                break;
              }
            }
          }
        }

        // Update Enemies (AI Tracking & Shooting)
        for (const en of st.enemies) {
          const dx = st.playerX - en.x;
          const dy = st.playerY - en.y;
          const dist = Math.hypot(dx, dy);

          // Rotate towards player
          const targetAngle = Math.atan2(dx, -dy);
          en.angle = targetAngle;

          // Move towards player if within aggro radius (800px)
          if (dist < 800 && dist > 140) {
            const speed = 140;
            en.vx = Math.sin(en.angle) * speed;
            en.vy = -Math.cos(en.angle) * speed;
          } else {
            en.vx *= 0.95;
            en.vy *= 0.95;
          }

          en.x += en.vx * dt;
          en.y += en.vy * dt;

          // Enemy shooting
          en.shootCooldown -= dt;
          if (dist < 600 && en.shootCooldown <= 0) {
            en.shootCooldown = 2.0 + Math.random() * 1.5;
            const bSpeed = 380;
            st.projectiles.push({
              x: en.x,
              y: en.y,
              vx: Math.sin(en.angle) * bSpeed,
              vy: -Math.cos(en.angle) * bSpeed,
              isEnemy: true,
              life: 2.0
            });
          }

          // Collision with player ship
          if (dist < 36 && st.invulnerableTime <= 0) {
            soundManager.playHit();
            st.lives--;
            setLives(st.lives);
            st.invulnerableTime = 1.8;
            st.screenShake = 14;
            spawnEffect(st.effects, { sprite: 'explosion', x: st.playerX, y: st.playerY, size: 64, duration: 0.5, growth: 0.4 });

            if (st.lives <= 0) {
              soundManager.playAlarm();
              st.gameState = 'game_over';
              setIsGameOver(true);
              break;
            }
          }
        }

        // Active Target: Shard 1 or Shard 2
        const currentTarget = st.shardsCollected === 0 ? st.shard1 : st.shard2;
        const targetDist = Math.hypot(currentTarget.x - st.playerX, currentTarget.y - st.playerY);
        setRadarDistance(Math.round(targetDist));

        // Compute angle towards target for edge arrow
        const angleToTarget = Math.atan2(currentTarget.y - st.playerY, currentTarget.x - st.playerX);
        setArrowAngleDeg(Math.round(angleToTarget * (180 / Math.PI)));

        // Check Star Shard Pickup
        if (targetDist < 48) {
          if (st.shardsCollected === 0 && st.shard1.active) {
            // Collected Shard 1!
            soundManager.playShardCollect();
            st.shard1.active = false;
            st.shard2.active = true;
            st.shardsCollected = 1;
            setShardsCollected(1);
            setRecipeText('Секретный рецепт космического чуда: дружба... [50%]');
            setMissionNotice('⭐ ПЕРВЫЙ ОСКОЛОК НАЙДЕН! СЛЕДУЙТЕ ПО СТРЕЛКЕ КО ВТОРОМУ ОСКОЛКУ!');

            // Spawn reinforcement drones
            st.enemies.push(
              { id: 4, x: 2100, y: 1100, vx: 0, vy: 0, angle: 0, hp: 2, shootCooldown: 1.5 },
              { id: 5, x: 2500, y: 1400, vx: 0, vy: 0, angle: 0, hp: 2, shootCooldown: 2.0 }
            );

            // Shard collection sparkles
            for (let p = 0; p < 40; p++) {
              st.particles.push({
                x: currentTarget.x,
                y: currentTarget.y,
                vx: (Math.random() - 0.5) * 360,
                vy: (Math.random() - 0.5) * 360,
                life: 1.2,
                maxLife: 1.2,
                color: '#facc15',
                size: 3 + Math.random() * 4
              });
            }
          } else if (st.shardsCollected === 1 && st.shard2.active) {
            // Collected Shard 2! Complete Recipe!
            soundManager.playVictory();
            st.shard2.active = false;
            st.shardsCollected = 2;
            setShardsCollected(2);
            setRecipeText('Секретный рецепт космического чуда: дружба, сплочённость команды и хорошее настроение!');
            setMissionNotice('🏆 ОБА ОСКОЛКА СОБРАНЫ! РЕЦЕПТ ПОЛНОСТЬЮ РАСШИФРОВАН! ГЛАВНАЯ ЗВЕЗДА СИЯЕТ!');

            // Transition to recipe reveal scene
            st.gameState = 'victory_transition';
            setTimeout(() => {
              onNextScene('scene6_recipe_reveal');
            }, 3000);
          }
        }
      }

      // Update Particles
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) st.particles.splice(i, 1);
      }

      // 2. RENDER (CAMERA CENTERING)
      ctx.save();

      // Camera view follows player
      const viewW = 1280;
      const viewH = 720;
      const camX = Math.max(0, Math.min(WORLD_WIDTH - viewW, st.playerX - viewW / 2));
      const camY = Math.max(0, Math.min(WORLD_HEIGHT - viewH, st.playerY - viewH / 2));

      // Screen shake
      let shakeOffsetX = 0;
      let shakeOffsetY = 0;
      if (st.screenShake > 0) {
        shakeOffsetX = (Math.random() - 0.5) * st.screenShake;
        shakeOffsetY = (Math.random() - 0.5) * st.screenShake;
      }

      ctx.translate(-camX + shakeOffsetX, -camY + shakeOffsetY);

      // Space Background
      ctx.fillStyle = '#030712';
      ctx.fillRect(camX, camY, viewW, viewH);

      // Starfield in world
      for (const s of st.stars) {
        if (s.x > camX - 10 && s.x < camX + viewW + 10 && s.y > camY - 10 && s.y < camY + viewH + 10) {
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sector Energy Boundary Fence
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(30, 30, WORLD_WIDTH - 60, WORLD_HEIGHT - 60);
      ctx.setLineDash([]);

      // Render Star Shards
      [st.shard1, st.shard2].forEach((shard, idx) => {
        if (shard.active) {
          ctx.save();
          ctx.translate(shard.x, shard.y);

          // Pulsing Star Glow
          const pulse = Math.sin(now / 200) * 8;
          ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
          ctx.beginPath();
          ctx.arc(0, 0, 36 + pulse, 0, Math.PI * 2);
          ctx.fill();

          const shardImg = imagesRef.current.starShard;
          if (shardImg && shardImg.complete && shardImg.naturalWidth > 0) {
            ctx.drawImage(shardImg, -28, -28, 56, 56);
          } else {
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(0, 0, 20, 0, Math.PI * 2);
            ctx.fill();
          }

          // Shard label
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`ОСКОЛОК #${idx + 1}`, 0, 42);

          ctx.restore();
        }
      });

      // Render Enemies
      for (const en of st.enemies) {
        ctx.save();
        ctx.translate(en.x, en.y);
        ctx.rotate(en.angle);

        const enImg = imagesRef.current.enemyShip;
        if (enImg && enImg.complete && enImg.naturalWidth > 0) {
          ctx.drawImage(enImg, -26, -26, 52, 52);
        } else {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-20, -20, 40, 40);
        }

        ctx.restore();
      }

      // Render Projectiles
      for (const b of st.projectiles) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.fillStyle = b.isEnemy ? '#ef4444' : '#38bdf8';
        ctx.shadowColor = b.isEnemy ? '#ef4444' : '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, b.isEnemy ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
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

      // Render Player Space Ranger Ship
      const isVisible = st.invulnerableTime <= 0 || Math.floor(st.invulnerableTime * 14) % 2 === 0;
      if (isVisible) {
        ctx.save();
        ctx.translate(st.playerX, st.playerY);
        ctx.rotate(st.playerAngle);

        if (st.isThrust && st.gameState === 'playing') {
          drawEngineFlame(ctx, imagesRef.current.engine_fire, 0, 24, 30, 72, now);
        }

        const shipImg = imagesRef.current.rangerShip;
        if (shipImg && shipImg.complete && shipImg.naturalWidth > 0) {
          ctx.drawImage(shipImg, -28, -28, 56, 56);
        } else {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(-22, -22, 44, 44);
        }

        // Shield Bubble
        if (st.invulnerableTime > 0) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(0, 0, 36, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      ctx.restore();

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);

    return () => cancelAnimationFrame(animId);
  }, [WORLD_WIDTH, WORLD_HEIGHT, onNextScene]);

  // Touch control handlers
  const handleTouchThrustStart = () => { stateRef.current.isThrust = true; };
  const handleTouchThrustEnd = () => { stateRef.current.isThrust = false; };
  const handleTouchLeftStart = () => { stateRef.current.isRotateLeft = true; };
  const handleTouchLeftEnd = () => { stateRef.current.isRotateLeft = false; };
  const handleTouchRightStart = () => { stateRef.current.isRotateRight = true; };
  const handleTouchRightEnd = () => { stateRef.current.isRotateRight = false; };
  const handleTouchFireStart = () => { stateRef.current.isFiring = true; };
  const handleTouchFireEnd = () => { stateRef.current.isFiring = false; };

  return (
    <div className="scene-container ranger-container">
      <HeaderUI />

      {/* Main Top-Down Canvas */}
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        className="ranger-canvas"
      />

      {/* Space Rangers Navigation Radar Arrow */}
      <div className="target-navigator-hud">
        <div className="radar-arrow-wrapper" style={{ transform: `rotate(${arrowAngleDeg}deg)` }}>
          <div className="radar-arrow-chevron">➤</div>
        </div>
        <div className="radar-info-pill">
          <Compass size={14} className="radar-compass-icon" />
          <span>СИГНАЛ ОСКОЛКА: {radarDistance} М</span>
        </div>
      </div>

      {/* Space Rangers Top Status HUD */}
      <div className="ranger-top-hud">
        {/* Shields / Lives */}
        <div className="hud-card shield-status-card">
          <span className="hud-card-label">СИЛОВОЙ ЩИТ:</span>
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

        {/* Shards Quest Progress */}
        <div className="hud-card shards-quest-card">
          <div className="shards-header">
            <span className="shards-badge">
              <Star size={15} color="#facc15" /> ОСКОЛКИ ЗВЕЗДЫ: {shardsCollected} / 2
            </span>
            <span className="quest-pct">{shardsCollected === 0 ? '0%' : shardsCollected === 1 ? '50%' : '100%'}</span>
          </div>
          <div className="shards-progress-track">
            <div
              className="shards-progress-fill"
              style={{ width: `${shardsCollected * 50}%` }}
            />
          </div>
        </div>

        {/* Controls Reminder */}
        <div className="hud-card ranger-controls-card">
          <Crosshair size={15} color="#38bdf8" />
          <span className="hud-card-label">[W/▲] ТЯГА | [A/D] ПОВОРОТ | [ПРОБЕЛ] ОГОНЬ</span>
        </div>
      </div>

      {/* Secret Recipe Broadcast Banner */}
      <div className="recipe-live-broadcast">
        <div className="broadcast-header">
          <Radio size={14} className="broadcast-icon" />
          <span>РАСШИФРОВКА ПО СИГНАЛУ:</span>
        </div>
        <p className="recipe-live-text">{recipeText}</p>
        <div className="mission-notice-pill">{missionNotice}</div>
      </div>

      {/* Mobile On-Screen Touch Controls */}
      <div className="ranger-touch-controls">
        <div className="touch-dpad-group">
          <button
            className="ranger-touch-btn"
            onPointerDown={handleTouchLeftStart}
            onPointerUp={handleTouchLeftEnd}
            onPointerCancel={handleTouchLeftEnd}
            aria-label="Поворот влево"
          >
            ↺
          </button>
          <button
            className="ranger-touch-btn"
            onPointerDown={handleTouchRightStart}
            onPointerUp={handleTouchRightEnd}
            onPointerCancel={handleTouchRightEnd}
            aria-label="Поворот вправо"
          >
            ↻
          </button>
        </div>

        <div className="touch-actions-group">
          <button
            className="ranger-touch-btn thrust"
            onPointerDown={handleTouchThrustStart}
            onPointerUp={handleTouchThrustEnd}
            onPointerCancel={handleTouchThrustEnd}
            aria-label="Тяга"
          >
            ▲ ТЯГА
          </button>
          <button
            className="ranger-touch-btn fire"
            onPointerDown={handleTouchFireStart}
            onPointerUp={handleTouchFireEnd}
            onPointerCancel={handleTouchFireEnd}
            aria-label="Огонь"
          >
            <Zap size={18} /> ОГОНЬ
          </button>
        </div>
      </div>

      {/* Defeat Modal */}
      {isGameOver && (
        <div className="ranger-defeat-overlay">
          <div className="defeat-modal-card">
            <h2 className="defeat-title">КОРАБЛЬ ОБЕСТОЧЕН</h2>
            <div className="defeat-divider" />
            <p className="defeat-text">
              Пиратские дроны перехватили сигнал. Запустите аварийную перезагрузку реактора!
            </p>
            <div className="defeat-actions">
              <button className="defeat-btn retry" onClick={handleRestart}>
                <RotateCcw size={18} />
                <span>ПЕРЕЗАГРУЗИТЬ СИСТЕМЫ</span>
              </button>
              <button className="defeat-btn menu" onClick={onGoToMenu}>
                <span>В ГЛАВНОЕ МЕНЮ</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
