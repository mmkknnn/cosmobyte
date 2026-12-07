import React, { useState } from 'react';
import type { SceneProps } from '../types/scene';
import { HeaderUI } from '../components/HeaderUI';
import { DialogueBox } from '../components/DialogueBox';
import { SCENE6_RECIPE_DIALOGUE } from '../config/dialogues';
import { ASSETS } from '../config/assets';
import { soundManager } from '../audio/soundManager';
import { Sparkles, Star, ChevronRight } from 'lucide-react';
import './Scene6RecipeReveal.css';

const RECIPE_INGREDIENTS = [
  { id: 1, title: 'Дружба', note: 'Спорили, шутили и всё равно держались вместе' },
  { id: 2, title: 'Сплочённость команды', note: 'Каждый знает, что остальные прикроют' },
  { id: 3, title: 'Хорошее настроение', note: 'Даже в открытом космосе' }
];

export const Scene6RecipeReveal: React.FC<SceneProps> = ({ onNextScene }) => {
  const [dialogueIndex, setDialogueIndex] = useState<number>(0);
  const [showRecipe, setShowRecipe] = useState<boolean>(false);

  const handleDialogueComplete = () => {
    soundManager.playVictory();
    setShowRecipe(true);
  };

  const handleContinue = () => {
    soundManager.playClick();
    onNextScene('victory');
  };

  return (
    <div className="scene-container recipe-container">
      <HeaderUI />

      <div
        className="scene-bg"
        style={{ backgroundImage: `url(${ASSETS.backgrounds.space.url})` }}
      >
        <div className="recipe-space-ambient" />
      </div>

      <div className="recipe-stars-glow" />

      {!showRecipe && (
        <DialogueBox
          lines={SCENE6_RECIPE_DIALOGUE}
          currentLineIndex={dialogueIndex}
          onAdvance={() => setDialogueIndex(prev => prev + 1)}
          onComplete={handleDialogueComplete}
        />
      )}

      {showRecipe && (
        <div className="recipe-card-overlay">
          <div className="recipe-card">
            <div className="recipe-card-badge">
              <Sparkles size={16} color="#facc15" />
              <span>РАСШИФРОВКА ЗАВЕРШЕНА</span>
              <Sparkles size={16} color="#facc15" />
            </div>

            <h1 className="recipe-card-title">СЕКРЕТНЫЙ РЕЦЕПТ КОСМИЧЕСКОГО ЧУДА</h1>
            <p className="recipe-card-intro">
              Всего три ингредиента:
            </p>

            <ol className="recipe-ingredients">
              {RECIPE_INGREDIENTS.map(item => (
                <li key={item.id} className="recipe-ingredient">
                  <Star size={18} className="recipe-ingredient-star" />
                  <div className="recipe-ingredient-text">
                    <span className="recipe-ingredient-title">{item.title}</span>
                    <span className="recipe-ingredient-note">{item.note}</span>
                  </div>
                </li>
              ))}
            </ol>

            <p className="recipe-card-footer">
              Рецепт передан капитану Хоре. С Новым годом! 🎄
            </p>

            <button className="recipe-continue-btn" onClick={handleContinue}>
              <span>ПЕРЕДАТЬ ПОЗДРАВЛЕНИЕ</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
