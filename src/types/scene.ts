export type SceneId =
  | 'menu'
  | 'scene1_radio'
  | 'scene2_briefing'
  | 'scene3_launch'
  | 'scene4_arcade'
  | 'scene5_space_rangers'
  | 'scene6_recipe_reveal'
  | 'victory';

export interface SceneProps {
  onNextScene: (sceneId: SceneId) => void;
  onGoToMenu: () => void;
}
