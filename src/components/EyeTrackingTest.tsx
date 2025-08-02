import { useState, useEffect, useRef } from 'react';
import { Eye, Camera, AlertCircle } from 'lucide-react';
import { EyeTrackingData } from '../types';

interface EyeTrackingTestProps {
  onComplete: (data: EyeTrackingData) => void;
}

export default function EyeTrackingTest({ onComplete }: EyeTrackingTestProps) {
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [progress, setProgress] = useState(0);
  const [calibrationStep, setCalibrationStep] = useState(0);
  const [currentTarget, setCurrentTarget] = useState({ x: 50, y: 50 });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const trackingData = useRef<EyeTrackingData>({
    fixationDuration: [],
    saccadeVelocity: [],
    pupilDilation: [],
    blinkRate: 0,
    gazeAccuracy: 0,
    timestamp: []
  });

  const calibrationPoints = [
    { x: 10, y: 10 }, { x: 50, y: 10 }, { x: 90, y: 10 },
    { x: 10, y: 50 }, { x: 50, y: 50 }, { x: 90, y: 50 },
    { x: 10, y: 90 }, { x: 50, y: 90 }, { x: 90, y: 90 }
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isTracking) {
      let timeElapsed = 0;

      interval = setInterval(() => {
        timeElapsed += 1;
        const progressPercent = (timeElapsed / 60) * 100;
        setProgress(progressPercent > 100 ? 100 : progressPercent);

        // Simulate data collection
        trackingData.current.fixationDuration.push(Math.random() * 500 + 200);
        trackingData.current.saccadeVelocity.push(Math.random() * 300 + 100);
        trackingData.current.pupilDilation.push(Math.random() * 2 + 3);
        trackingData.current.timestamp.push(Date.now());

        if (timeElapsed >= 60) {
          clearInterval(interval);
          completeTest();
        }
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isTracking]);

  const startCalibration = async () => {
    setIsCalibrating(true);
    setCalibrationStep(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const nextCalibrationPoint = () => {
    if (calibrationStep < calibrationPoints.length - 1) {
      setCalibrationStep(prev => prev + 1);
      setCurrentTarget(calibrationPoints[calibrationStep + 1]);
    } else {
      setIsCalibrating(false);
      startTracking();
    }
  };

  const startTracking = () => {
    setIsTracking(true);
    setProgress(0);

    const patterns = [
      { x: 25, y: 25 }, { x: 75, y: 25 },
      { x: 75, y: 75 }, { x: 25, y: 75 }
    ];

    let patternIndex = 0;
    const patternInterval = setInterval(() => {
      setCurrentTarget(patterns[patternIndex]);
      patternIndex = (patternIndex + 1) % patterns.length;
    }, 3000);

    setTimeout(() => clearInterval(patternInterval), 60000); // stop after 60s
  };

  const completeTest = () => {
    setIsTracking(false);
    trackingData.current.blinkRate = Math.random() * 10 + 15;
    trackingData.current.gazeAccuracy = Math.random() * 30 + 70;
    onComplete(trackingData.current);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-4">
          <Eye className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Eye Movement Analysis</h2>
        <p className="text-gray-600">
          Follow the moving targets with your eyes while looking at the screen naturally
        </p>
      </div>

      {!isCalibrating && !isTracking && (
        <div className="text-center space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-6 h-6 text-blue-600 mt-0.5" />
              <div className="text-left">
                <h3 className="font-medium text-blue-900 mb-2">Before we begin:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Ensure good lighting on your face</li>
                  <li>• Position yourself 18-24 inches from the screen</li>
                  <li>• Remove glasses if possible for better tracking</li>
                  <li>• Stay as still as possible during the test</li>
                </ul>
              </div>
            </div>
          </div>

          <button
            onClick={startCalibration}
            className="bg-green-600 text-white py-3 px-8 rounded-lg font-medium hover:bg-green-700 transition-colors focus:ring-2 focus:ring-green-500 focus:ring-offset-2 flex items-center space-x-2 mx-auto"
          >
            <Camera className="w-5 h-5" />
            <span>Start Calibration</span>
          </button>
        </div>
      )}

      {(isCalibrating || isTracking) && (
        <div className="relative">
          <div className="flex justify-center mb-6">
            <video
              ref={videoRef}
              autoPlay
              muted
              className="w-64 h-48 bg-gray-100 rounded-lg border"
            />
          </div>

          <div className="relative bg-gray-50 rounded-lg h-96 border-2 border-gray-200 overflow-hidden">
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

            {/* Red target dot */}
            <div
              className="absolute w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 animate-pulse transition-all duration-1000 ease-in-out"
              style={{
                left: `${currentTarget.x}%`,
                top: `${currentTarget.y}%`,
                animation: isTracking ? 'pulse 1s infinite' : 'none'
              }}
            />

            {isCalibrating && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                <div className="bg-white rounded-lg p-6 text-center">
                  <h3 className="text-lg font-semibold mb-2">Calibration</h3>
                  <p className="text-gray-600 mb-4">
                    Look at the red dot and click when ready
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    Step {calibrationStep + 1} of {calibrationPoints.length}
                  </p>
                  <button
                    onClick={nextCalibrationPoint}
                    className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Next Point
                  </button>
                </div>
              </div>
            )}
          </div>

          {isTracking && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Test Progress</span>
                <span className="text-sm text-gray-500">{Math.floor(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-center text-sm text-gray-600 mt-4">
                Follow the moving red dot with your eyes
              </p>
            </div>
          )}
        </div>
      )}

      <style>
        {`
          @keyframes pulse {
            0%, 100% { transform: translate(-50%, -50%) scale(1); }
            50% { transform: translate(-50%, -50%) scale(1.2); }
          }
        `}
      </style>
    </div>
  );
}
