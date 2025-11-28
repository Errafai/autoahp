import { Matrix } from '../types';

// Random Consistency Index (RI) table for n=1 to 15
const RI_TABLE = [0, 0, 0, 0.58, 0.90, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49, 1.51, 1.48, 1.56, 1.57, 1.59];

export const createMatrix = (size: number): Matrix => {
  return Array(size).fill(0).map(() => Array(size).fill(1));
};

export const updateMatrixValue = (matrix: Matrix, row: number, col: number, value: number): Matrix => {
  const newMatrix = matrix.map(r => [...r]);
  newMatrix[row][col] = value;
  newMatrix[col][row] = value === 0 ? 0 : 1 / value;
  return newMatrix;
};

// Calculate priority vector (weights) using geometric mean or arithmetic mean of normalized columns.
// We use the standard arithmetic mean of normalized columns method.
export const calculateWeights = (matrix: Matrix): number[] => {
  const n = matrix.length;
  if (n === 0) return [];

  // 1. Sum of each column
  const colSums = Array(n).fill(0);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      colSums[j] += matrix[i][j];
    }
  }

  // 2. Normalize matrix and sum rows
  const weights = Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let rowSum = 0;
    for (let j = 0; j < n; j++) {
      // Avoid division by zero if matrix is empty or invalid, though defaults prevent this
      const val = colSums[j] === 0 ? 0 : matrix[i][j] / colSums[j];
      rowSum += val;
    }
    weights[i] = rowSum / n;
  }

  return weights;
};

export const calculateConsistencyRatio = (matrix: Matrix, weights: number[]): number => {
  const n = matrix.length;
  if (n <= 2) return 0; // CR is 0 for n=1 or n=2

  // Calculate Lambda Max
  // Multiply Matrix by Weights Vector
  let weightedSumVector = Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      weightedSumVector[i] += matrix[i][j] * weights[j];
    }
  }

  // Average of (Weighted Sum / Weight)
  let lambdaMaxSum = 0;
  for (let i = 0; i < n; i++) {
    if (weights[i] > 0) {
      lambdaMaxSum += weightedSumVector[i] / weights[i];
    }
  }
  const lambdaMax = lambdaMaxSum / n;

  // CI = (LambdaMax - n) / (n - 1)
  const ci = (lambdaMax - n) / (n - 1);

  // CR = CI / RI
  const ri = RI_TABLE[n] || 1.59; // Fallback for large n
  return ci / ri;
};

export const calculateGlobalScores = (
  criteriaWeights: number[],
  alternativeScoresByCriterion: Record<string, number[]>, // key: criterion ID, val: scores per alt
  criteriaIds: string[]
): number[] => {
  const numAlts = Object.values(alternativeScoresByCriterion)[0]?.length || 0;
  const globalScores = Array(numAlts).fill(0);

  for (let altIdx = 0; altIdx < numAlts; altIdx++) {
    let score = 0;
    criteriaIds.forEach((critId, critIdx) => {
      const critWeight = criteriaWeights[critIdx];
      const altWeightForCrit = alternativeScoresByCriterion[critId][altIdx];
      score += critWeight * altWeightForCrit;
    });
    globalScores[altIdx] = score;
  }

  return globalScores;
};
