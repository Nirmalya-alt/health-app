import LogisticRegression from 'ml-logistic-regression';
import { RandomForestClassifier } from 'ml-random-forest';
import SVM from 'ml-svm';
import { Matrix } from 'ml-matrix';
import { HealthData } from '../types';

// Subset of UCI Heart Disease Dataset for training
// Columns: age, sex, cp, trestbps, chol, fbs, restecg, thalach, exang, oldpeak, slope, ca, thal, target
const trainingData = [
  [63, 1, 3, 145, 233, 1, 0, 150, 0, 2.3, 0, 0, 1, 1],
  [37, 1, 2, 130, 250, 0, 1, 187, 0, 3.5, 0, 0, 2, 1],
  [41, 0, 1, 130, 204, 0, 0, 172, 0, 1.4, 2, 0, 2, 1],
  [56, 1, 1, 120, 236, 0, 1, 178, 0, 0.8, 2, 0, 2, 1],
  [57, 0, 0, 120, 354, 0, 1, 163, 1, 0.6, 2, 0, 2, 1],
  [57, 1, 0, 140, 192, 0, 1, 148, 0, 0.4, 1, 0, 1, 1],
  [56, 0, 1, 140, 294, 0, 0, 153, 0, 1.3, 1, 0, 2, 1],
  [44, 1, 1, 120, 263, 0, 1, 173, 0, 0.0, 2, 0, 3, 1],
  [52, 1, 2, 172, 199, 1, 1, 162, 0, 0.5, 2, 0, 3, 1],
  [57, 1, 2, 150, 168, 0, 1, 174, 0, 1.6, 2, 0, 2, 1],
  [54, 1, 0, 140, 239, 0, 1, 160, 0, 1.2, 2, 0, 2, 1],
  [48, 0, 2, 130, 275, 0, 1, 139, 0, 0.2, 2, 0, 2, 1],
  [49, 1, 1, 130, 266, 0, 1, 171, 0, 0.6, 2, 0, 2, 1],
  [64, 1, 3, 110, 211, 0, 0, 144, 1, 1.8, 1, 0, 2, 1],
  [58, 0, 3, 150, 283, 1, 0, 162, 0, 1.0, 2, 0, 2, 1],
  [67, 1, 0, 160, 286, 0, 0, 108, 1, 1.5, 1, 3, 2, 0],
  [67, 1, 0, 120, 229, 0, 0, 129, 1, 2.6, 1, 2, 3, 0],
  [62, 1, 0, 130, 231, 0, 1, 146, 0, 1.8, 1, 3, 3, 0],
  [60, 1, 0, 130, 206, 0, 0, 132, 1, 2.4, 1, 2, 3, 0],
  [63, 0, 0, 140, 197, 0, 1, 116, 1, 1.1, 1, 0, 2, 0],
  [53, 1, 0, 140, 203, 1, 0, 155, 1, 3.1, 0, 0, 3, 0],
  [59, 1, 0, 135, 234, 0, 1, 161, 0, 0.5, 1, 0, 3, 0],
  [44, 1, 0, 120, 169, 0, 1, 144, 1, 2.8, 0, 0, 1, 0],
  [61, 1, 0, 140, 207, 0, 0, 138, 1, 1.9, 2, 1, 3, 0],
  [57, 1, 0, 130, 131, 0, 1, 115, 1, 1.2, 1, 1, 3, 0],
  [57, 0, 1, 130, 236, 0, 0, 174, 0, 0.0, 1, 1, 2, 0],
  [58, 1, 0, 120, 284, 0, 0, 160, 0, 1.8, 1, 0, 2, 0],
  [42, 1, 0, 140, 226, 0, 1, 178, 0, 0.0, 2, 0, 2, 1],
  [61, 1, 0, 150, 243, 1, 1, 137, 1, 1.0, 1, 0, 2, 0],
  [40, 1, 3, 140, 199, 0, 1, 178, 1, 1.4, 2, 0, 3, 1],
  [56, 1, 2, 130, 256, 1, 0, 142, 1, 0.6, 1, 1, 1, 0],
  [48, 1, 1, 110, 229, 0, 1, 168, 0, 1.0, 0, 0, 3, 0],
  [52, 1, 3, 118, 186, 0, 0, 190, 0, 0.0, 1, 0, 1, 1],
  [41, 0, 1, 105, 198, 0, 1, 168, 0, 0.0, 2, 1, 2, 1],
  [65, 1, 0, 135, 254, 0, 0, 127, 0, 2.8, 1, 1, 3, 0],
  [51, 0, 2, 140, 308, 0, 0, 142, 0, 1.5, 2, 1, 2, 1],
  [54, 1, 0, 124, 266, 0, 0, 109, 1, 2.2, 1, 1, 3, 0],
  [45, 1, 0, 115, 260, 0, 0, 185, 0, 0.0, 2, 0, 2, 1],
  [60, 0, 2, 102, 318, 0, 1, 160, 0, 0.0, 2, 1, 2, 1],
  [63, 1, 0, 130, 254, 0, 0, 147, 0, 1.4, 1, 1, 3, 0],
  [53, 1, 0, 140, 203, 1, 0, 155, 1, 3.1, 0, 0, 3, 0],
  [56, 1, 0, 125, 249, 1, 0, 144, 1, 1.2, 1, 1, 2, 0],
  [59, 1, 0, 170, 326, 0, 0, 140, 1, 3.4, 0, 0, 3, 0],
  [46, 1, 2, 150, 231, 0, 1, 147, 0, 3.6, 1, 0, 2, 0],
  [61, 1, 1, 120, 260, 0, 1, 140, 1, 3.6, 1, 1, 3, 0],
  [67, 1, 0, 125, 254, 1, 1, 163, 0, 0.2, 1, 2, 3, 0],
  [58, 1, 0, 100, 234, 0, 1, 156, 0, 0.1, 2, 1, 3, 0],
  [47, 1, 2, 138, 257, 0, 0, 156, 0, 0.0, 2, 0, 2, 1],
  [52, 1, 2, 138, 223, 0, 1, 169, 0, 0.0, 2, 4, 2, 1],
  [54, 1, 0, 110, 239, 0, 1, 126, 1, 2.8, 1, 1, 3, 0],
  [50, 0, 2, 120, 219, 0, 1, 158, 0, 1.6, 1, 0, 2, 1],
  [58, 0, 2, 120, 340, 0, 1, 172, 0, 0.0, 2, 0, 2, 1],
  [66, 0, 3, 150, 226, 0, 1, 114, 0, 2.6, 0, 0, 2, 1],
  [60, 1, 3, 145, 282, 0, 0, 142, 1, 2.8, 1, 2, 3, 0]
];

const X = trainingData.map(row => row.slice(0, 13));
const y = trainingData.map(row => row[13]);

// Preprocessing: Scaling
function scaleData(data: number[][]) {
  const means = data[0].map((_, i) => data.reduce((acc, row) => acc + row[i], 0) / data.length);
  const stds = data[0].map((_, i) => Math.sqrt(data.reduce((acc, row) => acc + Math.pow(row[i] - means[i], 2), 0) / data.length));
  
  return {
    scaled: data.map(row => row.map((val, i) => (val - means[i]) / (stds[i] || 1))),
    means,
    stds
  };
}

const { scaled: X_scaled, means, stds } = scaleData(X);

// Models
let logReg: LogisticRegression;
let rf: RandomForestClassifier;
let svm: SVM;

export function trainModels() {
  try {
    // Logistic Regression
    logReg = new LogisticRegression({ numSteps: 1000, learningRate: 5e-3 });
    
    // Convert to Matrix for LogisticRegression
    const X_matrix = new Matrix(X_scaled);
    const y_matrix = Matrix.columnVector(y);
    
    logReg.train(X_matrix, y_matrix);

    // Random Forest
    rf = new RandomForestClassifier({
      nEstimators: 10,
      seed: 42
    });
    rf.train(X_scaled, y);

    // Support Vector Machine
    svm = new SVM({
      C: 1.0,
      tol: 1e-3,
      maxPasses: 10
    });
    svm.train(X_scaled, y);
    
    console.log('Models trained successfully');
  } catch (error) {
    console.error('ML Training failed:', error);
    // We don't throw here to avoid crashing the app, but predictions will check for existence
  }
}

export function predictRisk(data: HealthData): { risk: number, model: string } {
  if (!logReg || !rf || !svm) trainModels();

  const input = [
    data.age, data.sex, data.cp, data.trestbps, data.chol, data.fbs,
    data.restecg, data.thalach, data.exang, data.oldpeak, data.slope, data.ca, data.thal
  ];

  // Scale input
  const scaledInput = input.map((val, i) => (val - means[i]) / (stds[i] || 1));

  const probs: number[] = [];
  const activeModels: string[] = [];

  // Get predictions safely
  if (logReg) {
    try {
      probs.push(logReg.predict(new Matrix([scaledInput]))[0]);
      activeModels.push('LR');
    } catch (e) { console.error('LR Predict fail:', e); }
  }

  if (rf) {
    try {
      probs.push(rf.predictProbability([scaledInput], 1)[0]);
      activeModels.push('RF');
    } catch (e) { console.error('RF Predict fail:', e); }
  }

  if (svm) {
    try {
      const svmPred = svm.predict([scaledInput])[0];
      probs.push(svmPred === -1 ? 0 : svmPred);
      activeModels.push('SVM');
    } catch (e) { console.error('SVM Predict fail:', e); }
  }
  
  if (probs.length === 0) {
    throw new Error('All ML models failed to generate a prediction. Please check system logs.');
  }

  // Average risk for a "Smart" ensemble approach
  const averageRisk = probs.reduce((a, b) => a + b, 0) / probs.length;
  
  return {
    risk: Math.round(averageRisk * 100),
    model: `Ensemble (${activeModels.join(' + ')})`
  };
}

function calculateMetrics(predictions: number[], probabilities: number[], trueLabels: number[]) {
  let tp = 0, tn = 0, fp = 0, fn = 0;
  predictions.forEach((p, i) => {
    if (p === 1 && trueLabels[i] === 1) tp++;
    else if (p === 0 && trueLabels[i] === 0) tn++;
    else if (p === 1 && trueLabels[i] === 0) fp++;
    else if (p === 0 && trueLabels[i] === 1) fn++;
  });

  const accuracy = (tp + tn) / trueLabels.length;
  const precision = tp / (tp + fp) || 0;
  const recall = tp / (tp + fn) || 0;
  const f1 = (2 * precision * recall) / (precision + recall) || 0;

  // AUC calculation using Wilcoxon-Mann-Whitney statistic
  let auc = 0;
  const pos = trueLabels.filter(l => l === 1).length;
  const neg = trueLabels.length - pos;
  if (pos > 0 && neg > 0) {
    let sumRank = 0;
    const combined = probabilities.map((p, i) => ({ p, l: trueLabels[i] }))
      .sort((a, b) => a.p - b.p);
    
    combined.forEach((item, i) => {
      if (item.l === 1) sumRank += (i + 1);
    });
    auc = (sumRank - (pos * (pos + 1)) / 2) / (pos * neg);
  }

  return { accuracy, precision, recall, f1, auc, confusionMatrix: { tp, tn, fp, fn } };
}

export function evaluateModels() {
  if (!logReg || !rf || !svm) trainModels();

  const lrProbs = logReg ? X_scaled.map(row => logReg.predict(new Matrix([row]))[0]) : null;
  const rfProbs = rf ? X_scaled.map(row => rf.predictProbability([row], 1)[0]) : null;
  const svmPreds = svm ? X_scaled.map(row => svm.predict([row])[0]) : null;
  const svmProbs = svmPreds ? svmPreds.map(p => p === -1 ? 0 : p) : null;
  
  const ensembleProbs = X_scaled.map((_, i) => {
    const vals = [];
    if (lrProbs) vals.push(lrProbs[i]);
    if (rfProbs) vals.push(rfProbs[i]);
    if (svmProbs) vals.push(svmProbs[i]);
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  });

  return {
    logisticRegression: lrProbs ? calculateMetrics(lrProbs.map(p => p >= 0.5 ? 1 : 0), lrProbs, y) : null,
    randomForest: rfProbs ? calculateMetrics(rfProbs.map(p => p >= 0.5 ? 1 : 0), rfProbs, y) : null,
    svm: svmProbs ? calculateMetrics(svmProbs.map(p => p >= 0.5 ? 1 : 0), svmProbs, y) : null,
    ensemble: calculateMetrics(ensembleProbs.map(p => p >= 0.5 ? 1 : 0), ensembleProbs, y)
  };
}
