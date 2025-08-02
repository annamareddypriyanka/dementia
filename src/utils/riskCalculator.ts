import { EyeTrackingData, OlfactoryTestResult, CognitiveAssessment } from '../types';

export interface RiskFactors {
  age: number;
  gender: string;
  eyeTrackingScore: number;
  olfactoryScore: number;
  cognitiveScore: number;
}

export function calculateRiskScore(
  age: number,
  gender: string,
  eyeTrackingData: EyeTrackingData,
  olfactoryResults: OlfactoryTestResult[],
  cognitiveAssessment: CognitiveAssessment
): { score: number; level: 'low' | 'moderate' | 'high'; recommendations: string[] } {
  let riskScore = 0;
  const recommendations: string[] = [];

  // Age factor (0-30 points)
  if (age >= 65) {
    riskScore += 15;
  } else if (age >= 50) {
    riskScore += 5;
  }

  // Gender factor (0-5 points) - women have slightly higher risk after 65
  if (gender === 'female' && age >= 65) {
    riskScore += 3;
  }

  // Eye tracking assessment (0-25 points)
  const gazeAccuracy = eyeTrackingData.gazeAccuracy;
  const avgFixationDuration = eyeTrackingData.fixationDuration.length > 0 
    ? eyeTrackingData.fixationDuration.reduce((a, b) => a + b, 0) / eyeTrackingData.fixationDuration.length
    : 300;
  
  if (gazeAccuracy < 60) {
    riskScore += 20;
    recommendations.push("Consider follow-up eye movement assessment with a neurologist");
  } else if (gazeAccuracy < 80) {
    riskScore += 10;
  }

  if (avgFixationDuration > 500) {
    riskScore += 5;
  }

  // Olfactory assessment (0-20 points)
  const olfactoryScore = (olfactoryResults.filter(r => r.isCorrect).length / olfactoryResults.length) * 100;
  
  if (olfactoryScore < 40) {
    riskScore += 20;
    recommendations.push("Significant smell identification difficulties detected. Consult with an ENT specialist or neurologist");
  } else if (olfactoryScore < 60) {
    riskScore += 15;
    recommendations.push("Mild smell identification issues noted. Consider medical evaluation");
  } else if (olfactoryScore < 80) {
    riskScore += 8;
  }

  // Cognitive assessment (0-25 points)
  const avgCognitiveScore = (
    cognitiveAssessment.memoryScore +
    cognitiveAssessment.attentionScore +
    cognitiveAssessment.languageScore +
    cognitiveAssessment.executiveFunctionScore
  ) / 4;

  if (avgCognitiveScore < 50) {
    riskScore += 25;
    recommendations.push("Multiple cognitive domains show concerning results. Seek comprehensive neurological evaluation");
  } else if (avgCognitiveScore < 70) {
    riskScore += 15;
    recommendations.push("Some cognitive areas show mild difficulties. Consider cognitive assessment by a specialist");
  } else if (avgCognitiveScore < 85) {
    riskScore += 8;
  }

  // Memory-specific concerns
  if (cognitiveAssessment.memoryScore < 60) {
    recommendations.push("Memory performance suggests further evaluation may be beneficial");
  }

  // Executive function concerns
  if (cognitiveAssessment.executiveFunctionScore < 60) {
    recommendations.push("Executive function results indicate possible planning and problem-solving difficulties");
  }

  // Determine risk level
  let riskLevel: 'low' | 'moderate' | 'high';
  if (riskScore <= 25) {
    riskLevel = 'low';
    if (recommendations.length === 0) {
      recommendations.push("Results appear normal. Continue with regular health check-ups");
      recommendations.push("Maintain a healthy lifestyle with regular exercise and social engagement");
      recommendations.push("Consider repeating this assessment annually after age 65");
    }
  } else if (riskScore <= 50) {
    riskLevel = 'moderate';
    recommendations.push("Schedule a consultation with your primary care physician to discuss these results");
    recommendations.push("Consider lifestyle modifications including regular exercise, healthy diet, and cognitive activities");
  } else {
    riskLevel = 'high';
    recommendations.unshift("Seek prompt medical evaluation from a neurologist or memory specialist");
    recommendations.push("Bring these results to your healthcare provider for further assessment");
  }

  // Ensure we don't exceed 100
  riskScore = Math.min(riskScore, 100);

  return {
    score: riskScore,
    level: riskLevel,
    recommendations
  };
}