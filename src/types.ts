export interface HealthData {
  age: number;
  sex: number; // 1 = male; 0 = female
  cp: number; // chest pain type (0, 1, 2, 3)
  trestbps: number; // resting blood pressure
  chol: number; // serum cholestoral in mg/dl
  fbs: number; // fasting blood sugar > 120 mg/dl (1 = true; 0 = false)
  restecg: number; // resting electrocardiographic results (0, 1, 2)
  thalach: number; // maximum heart rate achieved
  exang: number; // exercise induced angina (1 = yes; 0 = no)
  oldpeak: number; // ST depression induced by exercise relative to rest
  slope: number; // the slope of the peak exercise ST segment (0, 1, 2)
  ca: number; // number of major vessels (0-3) colored by flourosopy
  thal: number; // 1 = normal; 2 = fixed defect; 3 = reversable defect
}

export interface PredictionResult {
  riskPercentage: number;
  recommendations: string;
  modelType: 'LogisticRegression' | 'RandomForest';
}

export interface HealthRecord extends HealthData {
  id?: string;
  userId: string;
  prediction: number;
  recommendations: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: string;
}
