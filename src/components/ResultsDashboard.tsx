import React from 'react';
import { 
  Brain, 
  Eye, 
  Flower2, 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Download,
  Calendar,
  User
} from 'lucide-react';
import { AssessmentResult, PatientData } from '../types';

interface ResultsDashboardProps {
  result: AssessmentResult;
  patient: PatientData;
}

export default function ResultsDashboard({ result, patient }: ResultsDashboardProps) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      case 'moderate': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'low': return <CheckCircle className="w-6 h-6" />;
      case 'moderate': return <AlertTriangle className="w-6 h-6" />;
      case 'high': return <AlertTriangle className="w-6 h-6" />;
      default: return <Target className="w-6 h-6" />;
    }
  };

  const olfactoryScore = Math.round(
    (result.olfactoryResults.filter(r => r.isCorrect).length / result.olfactoryResults.length) * 100
  );

  const eyeTrackingScore = Math.round(result.eyeTrackingData.gazeAccuracy);

  const exportResults = () => {
    const data = {
      patient: patient,
      assessment: result,
      generatedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neuroscreen-results-${patient.name.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment Results</h1>
            <div className="flex items-center space-x-4 text-gray-600">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>{patient.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>{new Date(result.timestamp).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          <button
            onClick={exportResults}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Results</span>
          </button>
        </div>

        {/* Risk Score */}
        <div className={`border-2 rounded-xl p-6 ${getRiskColor(result.riskLevel)}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {getRiskIcon(result.riskLevel)}
              <div>
                <h2 className="text-xl font-bold">Overall Risk Assessment</h2>
                <p className="capitalize">{result.riskLevel} Risk Level</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{result.riskScore}/100</div>
              <div className="text-sm opacity-75">Risk Score</div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Eye Tracking Results */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg">
              <Eye className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Eye Movement Analysis</h3>
              <p className="text-sm text-gray-600">Gaze tracking assessment</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Gaze Accuracy</span>
              <span className="font-semibold">{eyeTrackingScore}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Blink Rate</span>
              <span className="font-semibold">{result.eyeTrackingData.blinkRate.toFixed(1)} bpm</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Fixation Duration</span>
              <span className="font-semibold">
                {result.eyeTrackingData.fixationDuration.length > 0 
                  ? `${(result.eyeTrackingData.fixationDuration.reduce((a, b) => a + b, 0) / result.eyeTrackingData.fixationDuration.length).toFixed(0)}ms`
                  : 'N/A'
                }
              </span>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${eyeTrackingScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Olfactory Results */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-lg">
              <Flower2 className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Olfactory Assessment</h3>
              <p className="text-sm text-gray-600">Smell identification test</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Correct Identifications</span>
              <span className="font-semibold">
                {result.olfactoryResults.filter(r => r.isCorrect).length}/{result.olfactoryResults.length}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Accuracy Score</span>
              <span className="font-semibold">{olfactoryScore}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Avg Response Time</span>
              <span className="font-semibold">
                {(result.olfactoryResults.reduce((acc, r) => acc + r.responseTime, 0) / result.olfactoryResults.length / 1000).toFixed(1)}s
              </span>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${olfactoryScore}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Cognitive Assessment Results */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="flex items-center justify-center w-10 h-10 bg-orange-100 rounded-lg">
            <Brain className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Cognitive Assessment</h3>
            <p className="text-sm text-gray-600">Memory, attention, language, and executive function</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {result.cognitiveAssessment.memoryScore}%
            </div>
            <div className="text-sm text-gray-600">Memory</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {result.cognitiveAssessment.attentionScore}%
            </div>
            <div className="text-sm text-gray-600">Attention</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {result.cognitiveAssessment.languageScore}%
            </div>
            <div className="text-sm text-gray-600">Language</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600 mb-1">
              {result.cognitiveAssessment.executiveFunctionScore}%
            </div>
            <div className="text-sm text-gray-600">Executive</div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg">
            <TrendingUp className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Recommendations</h3>
            <p className="text-sm text-gray-600">Next steps and suggestions</p>
          </div>
        </div>

        <div className="space-y-3">
          {result.recommendations.map((recommendation, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm font-medium mt-0.5">
                {index + 1}
              </div>
              <p className="text-gray-700">{recommendation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-6 h-6 text-amber-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-amber-900 mb-2">Important Disclaimer</h4>
            <p className="text-sm text-amber-800">
              This assessment is a screening tool and should not be considered a medical diagnosis. 
              The results are intended to identify potential areas of concern that may warrant further 
              evaluation by a qualified healthcare professional. If you have concerns about cognitive 
              changes, please consult with your doctor or a specialist.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}