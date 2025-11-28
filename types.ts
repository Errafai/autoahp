export interface Item {
  id: string;
  name: string;
}

export type Matrix = number[][];

export interface AhpResult {
  criteriaWeights: number[];
  alternativeScores: Record<string, number[]>; // key is criterion ID, value is array of scores matching alternatives order
  globalScores: number[]; // Matching alternatives order
  criteriaCR: number;
  alternativeCRs: Record<string, number>;
}

export interface AhpData {
  goal: string;
  criteria: Item[];
  alternatives: Item[];
  criteriaMatrix: Matrix;
  alternativeMatrices: Record<string, Matrix>; // Keyed by criterion ID
}
