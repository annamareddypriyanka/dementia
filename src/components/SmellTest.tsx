import React, { useState, useEffect } from 'react';
import { Flower2, Clock, CheckCircle, XCircle } from 'lucide-react';
import { OlfactoryTestResult } from '../types';

interface SmellTestProps {
  onComplete: (results: OlfactoryTestResult[]) => void;
}

const smellItems = [
  { name: 'Coffee', description: 'Ground coffee beans or instant coffee', answer: 'coffee' },
  { name: 'Vanilla', description: 'Vanilla extract or vanilla candle', answer: 'vanilla' },
  { name: 'Lemon', description: 'Fresh lemon or lemon essential oil', answer: 'lemon' },
  { name: 'Cinnamon', description: 'Ground cinnamon powder', answer: 'cinnamon' },
  { name: 'Peppermint', description: 'Peppermint tea or mint leaves', answer: 'peppermint' },
  { name: 'Soap', description: 'Bar of soap or liquid soap', answer: 'soap' },
  { name: 'Onion', description: 'Fresh onion (cut in half)', answer: 'onion' },
  { name: 'Garlic', description: 'Fresh garlic clove', answer: 'garlic' }
];

export default function SmellTest({ onComplete }: SmellTestProps) {
  const [currentItem, setCurrentItem] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [results, setResults] = useState<OlfactoryTestResult[]>([]);
  const [startTime, setStartTime] = useState<number>(0);
  const [isStarted, setIsStarted] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isStarted && timeLeft > 0 && !showResult) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0 && !showResult) {
      handleNext();
    }
    return () => clearTimeout(timer);
  }, [timeLeft, isStarted, showResult]);

  const startTest = () => {
    setIsStarted(true);
    setStartTime(Date.now());
    setTimeLeft(30);
  };

  const handleNext = () => {
    if (!isStarted) return;

    const responseTime = Date.now() - startTime;
    const currentSmellItem = smellItems[currentItem];
    const isCorrect = userInput.toLowerCase().includes(currentSmellItem.answer) ||
                     currentSmellItem.answer.includes(userInput.toLowerCase());

    const result: OlfactoryTestResult = {
      itemName: currentSmellItem.name,
      userResponse: userInput,
      correctAnswer: currentSmellItem.answer,
      isCorrect,
      responseTime
    };

    const newResults = [...results, result];
    setResults(newResults);
    setShowResult(true);

    setTimeout(() => {
      setShowResult(false);
      if (currentItem < smellItems.length - 1) {
        setCurrentItem(currentItem + 1);
        setUserInput('');
        setStartTime(Date.now());
        setTimeLeft(30);
      } else {
        onComplete(newResults);
      }
    }, 2000);
  };

  const handleSkip = () => {
    const result: OlfactoryTestResult = {
      itemName: smellItems[currentItem].name,
      userResponse: '',
      correctAnswer: smellItems[currentItem].answer,
      isCorrect: false,
      responseTime: 30000
    };

    const newResults = [...results, result];
    setResults(newResults);

    if (currentItem < smellItems.length - 1) {
      setCurrentItem(currentItem + 1);
      setUserInput('');
      setStartTime(Date.now());
      setTimeLeft(30);
    } else {
      onComplete(newResults);
    }
  };

  if (!isStarted) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mx-auto mb-4">
            <Flower2 className="w-8 h-8 text-purple-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Olfactory Response Test</h2>
          <p className="text-gray-600">
            Test your sense of smell using common household items
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-8">
          <h3 className="font-medium text-amber-900 mb-3">Items you'll need:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {smellItems.map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-amber-400 rounded-full" />
                <span className="text-sm text-amber-800">{item.description}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="font-medium text-blue-900 mb-3">Instructions:</h3>
          <ul className="text-sm text-blue-800 space-y-2">
            <li>• Hold each item close to your nose and smell it</li>
            <li>• You have 30 seconds to identify each smell</li>
            <li>• Type what you think the smell is</li>
            <li>• Don't worry if you can't identify everything</li>
          </ul>
        </div>

        <button
          onClick={startTest}
          className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-purple-700 transition-colors focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
        >
          Start Smell Test
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center space-x-4 mb-4">
          <span className="text-sm font-medium text-gray-500">
            Item {currentItem + 1} of {smellItems.length}
          </span>
          <div className="flex items-center space-x-2 text-orange-600">
            <Clock className="w-4 h-4" />
            <span className="font-mono text-lg">{timeLeft}s</span>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="bg-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentItem + 1) / smellItems.length) * 100}%` }}
          />
        </div>
      </div>

      {showResult ? (
        <div className="text-center py-12">
          <div className={`flex items-center justify-center w-16 h-16 rounded-full mx-auto mb-4 ${
            results[results.length - 1]?.isCorrect ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {results[results.length - 1]?.isCorrect ? (
              <CheckCircle className="w-8 h-8 text-green-600" />
            ) : (
              <XCircle className="w-8 h-8 text-red-600" />
            )}
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {results[results.length - 1]?.isCorrect ? 'Correct!' : 'Not quite right'}
          </h3>
          <p className="text-gray-600">
            The correct answer was: <strong>{smellItems[currentItem].answer}</strong>
          </p>
          {results[results.length - 1]?.userResponse && (
            <p className="text-gray-500 text-sm mt-2">
              You answered: "{results[results.length - 1].userResponse}"
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Smell this item: {smellItems[currentItem].name}
            </h3>
            <p className="text-gray-600 mb-6">
              {smellItems[currentItem].description}
            </p>
          </div>

          <div>
            <label htmlFor="smell-input" className="block text-sm font-medium text-gray-700 mb-2">
              What do you smell?
            </label>
            <input
              type="text"
              id="smell-input"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleNext()}
              placeholder="Type what you smell..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
              autoFocus
            />
          </div>

          <div className="flex space-x-4">
            <button
              onClick={handleNext}
              disabled={!userInput.trim()}
              className="flex-1 bg-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Next Item
            </button>
            <button
              onClick={handleSkip}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Skip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}