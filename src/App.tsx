import React, { useState } from 'react';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import PatientForm from './components/PatientForm';
import EyeTrackingTest from './components/EyeTrackingTest';
import SmellTest from './components/SmellTest';
import CognitiveTest from './components/CognitiveTest';
import ResultsDashboard from './components/ResultsDashboard';
import { PatientData, EyeTrackingData, OlfactoryTestResult, CognitiveAssessment, AssessmentResult, TestSession } from './types';
import { calculateRiskScore } from './utils/riskCalculator';

type AppStep = 'landing' | 'patient-form' | 'eye-tracking' | 'smell-test' | 'cognitive-test' | 'results';

function App() {
  const [currentStep, setCurrentStep] = useState<AppStep>('landing');
  const [patientData, setPatientData] = useState<PatientData | null>(null);
  const [eyeTrackingData, setEyeTrackingData] = useState<EyeTrackingData | null>(null);
  const [olfactoryResults, setOlfactoryResults] = useState<OlfactoryTestResult[]>([]);
  const [cognitiveAssessment, setCognitiveAssessment] = useState<CognitiveAssessment | null>(null);
  const [finalResult, setFinalResult] = useState<AssessmentResult | null>(null);

  const steps: AppStep[] = ['landing', 'patient-form', 'eye-tracking', 'smell-test', 'cognitive-test', 'results'];
  const stepNames = ['Patient Info', 'Eye Tracking', 'Smell Test', 'Cognitive Test', 'Results'];
  
  const currentStepIndex = currentStep === 'landing' || currentStep === 'results' 
    ? -1 
    : steps.indexOf(currentStep) - 1; // Subtract 1 to account for landing page

  const handleGetStarted = () => {
    setCurrentStep('patient-form');
  };

  const handlePatientSubmit = (data: PatientData) => {
    setPatientData(data);
    setCurrentStep('eye-tracking');
  };

  const handleEyeTrackingComplete = (data: EyeTrackingData) => {
    setEyeTrackingData(data);
    setCurrentStep('smell-test');
  };

  const handleSmellTestComplete = (results: OlfactoryTestResult[]) => {
    setOlfactoryResults(results);
    setCurrentStep('cognitive-test');
  };

  const handleCognitiveTestComplete = (assessment: CognitiveAssessment) => {
    setCognitiveAssessment(assessment);
    
    if (patientData && eyeTrackingData) {
      const riskAssessment = calculateRiskScore(
        patientData.age,
        patientData.gender,
        eyeTrackingData,
        olfactoryResults,
        assessment
      );

      const result: AssessmentResult = {
        id: Date.now().toString(),
        patientId: patientData.id,
        eyeTrackingData,
        olfactoryResults,
        cognitiveAssessment: assessment,
        riskScore: riskAssessment.score,
        riskLevel: riskAssessment.level,
        recommendations: riskAssessment.recommendations,
        timestamp: new Date()
      };

      setFinalResult(result);
      setCurrentStep('results');
    }
  };

  const resetAssessment = () => {
    setCurrentStep('landing');
    setPatientData(null);
    setEyeTrackingData(null);
    setOlfactoryResults([]);
    setCognitiveAssessment(null);
    setFinalResult(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {currentStep !== 'landing' && (
        <Header 
          currentStep={currentStep === 'results' ? undefined : currentStepIndex + 1}
          totalSteps={currentStep === 'results' ? undefined : steps.length - 2} // Subtract 2 for landing and results
        />
      )}
      
      <main className={currentStep === 'landing' ? '' : 'py-8 px-4 sm:px-6 lg:px-8'}>
        {currentStep === 'landing' && (
          <LandingPage onGetStarted={handleGetStarted} />
        )}
        
        {currentStep === 'patient-form' && (
          <PatientForm onSubmit={handlePatientSubmit} />
        )}
        
        {currentStep === 'eye-tracking' && (
          <EyeTrackingTest onComplete={handleEyeTrackingComplete} />
        )}
        
        {currentStep === 'smell-test' && (
          <SmellTest onComplete={handleSmellTestComplete} />
        )}
        
        {currentStep === 'cognitive-test' && (
          <CognitiveTest onComplete={handleCognitiveTestComplete} />
        )}
        
        {currentStep === 'results' && finalResult && patientData && (
          <div className="space-y-6">
            <ResultsDashboard result={finalResult} patient={patientData} />
            <div className="text-center">
              <button
                onClick={resetAssessment}
                className="bg-blue-600 text-white py-3 px-8 rounded-lg font-medium hover:bg-blue-700 transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center space-x-2 mx-auto"
              >
                <span>Start New Assessment</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;