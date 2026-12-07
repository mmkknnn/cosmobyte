import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { GameContainer } from './components/GameContainer';
import { MainMenuScene } from './scenes/MainMenuScene';
import { Scene1RadioRoom } from './scenes/Scene1RadioRoom';
import { Scene2ExpeditionHall } from './scenes/Scene2ExpeditionHall';
import { Scene3RocketCockpit } from './scenes/Scene3RocketCockpit';
import { Scene4ArcadeFlight } from './scenes/Scene4ArcadeFlight';
import { Scene5SpaceRangers } from './scenes/Scene5SpaceRangers';
import { Scene6RecipeReveal } from './scenes/Scene6RecipeReveal';
import { VictoryScene } from './scenes/VictoryScene';
import type { SceneId } from './types/scene';
import './App.css';

const SceneRouter: React.FC = () => {
  const { currentScene, setScene } = useGame();

  const handleNextScene = (nextSceneId: SceneId) => {
    setScene(nextSceneId);
  };

  const handleGoToMenu = () => {
    setScene('menu');
  };

  switch (currentScene) {
    case 'menu':
      return <MainMenuScene onNextScene={handleNextScene} onGoToMenu={handleGoToMenu} />;
    case 'scene1_radio':
      return <Scene1RadioRoom onNextScene={handleNextScene} onGoToMenu={handleGoToMenu} />;
    case 'scene2_briefing':
      return <Scene2ExpeditionHall onNextScene={handleNextScene} onGoToMenu={handleGoToMenu} />;
    case 'scene3_launch':
      return <Scene3RocketCockpit onNextScene={handleNextScene} onGoToMenu={handleGoToMenu} />;
    case 'scene4_arcade':
      return <Scene4ArcadeFlight onNextScene={handleNextScene} onGoToMenu={handleGoToMenu} />;
    case 'scene5_space_rangers':
      return <Scene5SpaceRangers onNextScene={handleNextScene} onGoToMenu={handleGoToMenu} />;
    case 'scene6_recipe_reveal':
      return <Scene6RecipeReveal onNextScene={handleNextScene} onGoToMenu={handleGoToMenu} />;
    case 'victory':
      return <VictoryScene onNextScene={handleNextScene} onGoToMenu={handleGoToMenu} />;
    default:
      return <MainMenuScene onNextScene={handleNextScene} onGoToMenu={handleGoToMenu} />;
  }
};

export function App() {
  return (
    <GameProvider>
      <GameContainer>
        <SceneRouter />
      </GameContainer>
    </GameProvider>
  );
}

export default App;
