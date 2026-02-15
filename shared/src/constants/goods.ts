import { Good, PrimaryGood, IntermediateGood, FinalGood10, FinalGood30 } from '../types/game-state';

export const PRIMARY_GOODS: PrimaryGood[] = [
  'rubber_ducks', 'plastic_beads', 'solar_panels', 'blue_paint', 'phone_booths'
];

export const INTERMEDIATE_GOODS: IntermediateGood[] = [
  'satellites', 'linear_accelerator', 'invisible_ducks', 'modern_radio', 'diet_pills'
];

export const FINAL_GOODS_10: FinalGood10[] = ['economy', 'modern_art', 'science'];
export const FINAL_GOODS_30: FinalGood30[] = ['religion', 'politics', 'medicine', 'military'];

export interface Recipe {
  inputs: Good[];
  output: IntermediateGood | FinalGood10 | FinalGood30;
  vpOnBuild: number;
}

// Intermediate recipes (2 primary goods -> 1 intermediate)
export const INTERMEDIATE_RECIPES: Recipe[] = [
  { inputs: ['solar_panels', 'plastic_beads'], output: 'satellites', vpOnBuild: 2 },
  { inputs: ['solar_panels', 'rubber_ducks'], output: 'linear_accelerator', vpOnBuild: 2 },
  { inputs: ['blue_paint', 'rubber_ducks'], output: 'invisible_ducks', vpOnBuild: 2 },
  { inputs: ['phone_booths', 'plastic_beads'], output: 'modern_radio', vpOnBuild: 2 },
  { inputs: ['blue_paint', 'phone_booths'], output: 'diet_pills', vpOnBuild: 2 },
];

// Final 10VP recipes (2 intermediates -> 1 final)
export const FINAL_10_RECIPES: Recipe[] = [
  { inputs: ['satellites', 'modern_radio'], output: 'economy', vpOnBuild: 5 },
  { inputs: ['invisible_ducks', 'linear_accelerator'], output: 'modern_art', vpOnBuild: 5 },
  { inputs: ['diet_pills', 'satellites'], output: 'science', vpOnBuild: 5 },
];

// Final 30VP recipes (3 intermediates -> 1 final)
export const FINAL_30_RECIPES: Recipe[] = [
  { inputs: ['satellites', 'invisible_ducks', 'diet_pills'], output: 'religion', vpOnBuild: 10 },
  { inputs: ['linear_accelerator', 'modern_radio', 'diet_pills'], output: 'politics', vpOnBuild: 10 },
  { inputs: ['satellites', 'linear_accelerator', 'modern_radio'], output: 'medicine', vpOnBuild: 10 },
  { inputs: ['invisible_ducks', 'modern_radio', 'diet_pills'], output: 'military', vpOnBuild: 10 },
];

export const ALL_RECIPES: Recipe[] = [
  ...INTERMEDIATE_RECIPES,
  ...FINAL_10_RECIPES,
  ...FINAL_30_RECIPES,
];

export function getGoodDisplayName(good: Good): string {
  return good.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export function getGoodCategory(good: Good): 'primary' | 'intermediate' | 'final_10' | 'final_30' {
  if ((PRIMARY_GOODS as string[]).includes(good)) return 'primary';
  if ((INTERMEDIATE_GOODS as string[]).includes(good)) return 'intermediate';
  if ((FINAL_GOODS_10 as string[]).includes(good)) return 'final_10';
  return 'final_30';
}
