export interface PatientData {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  email?: string;
  phone?: string;
  createdAt: Date;
  lastAssessment?: Date;
}

export interface EyeTrackingData {
  fixationDuration: number[];
  saccadeVelocity: number[];
  pupilDilation: number[];
  blinkRate: number;
  gazeAccuracy: number;
  timestamp: number[];
}

export interface OlfactoryTestResult {
  itemName: string;
  userResponse: string;
  correctAnswer: string;
  isCorrect: boolean;
  responseTime: number;
}

export interface CognitiveAssessment {
  memoryScore: number;
  attentionScore: number;
  languageScore: number;
  executiveFunctionScore: number;
}

export interface AssessmentResult {
  id: string;
  patientId: string;
  eyeTrackingData: EyeTrackingData;
  olfactoryResults: OlfactoryTestResult[];
  cognitiveAssessment: CognitiveAssessment;
  riskScore: number;
  riskLevel: 'low' | 'moderate' | 'high';
  recommendations: string[];
  timestamp: Date;
}

export interface TestSession {
  currentStep: number;
  totalSteps: number;
  isActive: boolean;
  startTime: Date;
  patientData?: PatientData;
}