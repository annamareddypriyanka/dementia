import React, { useState, useEffect } from 'react';
import { Brain, Timer, ArrowRight } from 'lucide-react';
import { CognitiveAssessment } from '../types';

interface CognitiveTestProps {
  onComplete: (assessment: CognitiveAssessment) => void;
}

const memoryWords = ['apple', 'chair', 'happy', 'blue', 'tree', 'book', 'run', 'music'];
const attentionSequence = [3, 7, 2, 9, 1, 5, 8, 4];

export default function CognitiveTest({ onComplete }: CognitiveTestProps) {
  const [currentTest, setCurrentTest] = useState(0);
  const [scores, setScores] = useState({
    memory: 0,
    attention: 0,
    language: 0,
    executive: 0
  });

  // Memory test state
  const [memoryPhase, setMemoryPhase] = useState<'show' | 'recall' | 'complete'>('show');
  const [recalledWords, setRecalledWords] = useState<string[]>([]);
  const [currentWord, setCurrentWord] = useState('');

  // Attention test state
  const [attentionPhase, setAttentionPhase] = useState<'show' | 'input' | 'complete'>('show');
  const [userSequence, setUserSequence] = useState<number[]>([]);
  const [currentInput, setCurrentInput] = useState('');

  // Language test state
  const [languageAnswers, setLanguageAnswers] = useState<string[]>(['', '', '']);

  // Executive function test state
  const [executiveAnswers, setExecutiveAnswers] = useState<string[]>(['', '', '']);

  const tests = ['Memory', 'Attention', 'Language', 'Executive Function'];

  useEffect(() => {
    if (currentTest === 0 && memoryPhase === 'show') {
      const timer = setTimeout(() => {
        setMemoryPhase('recall');
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [currentTest, memoryPhase]);

  useEffect(() => {
    if (currentTest === 1 && attentionPhase === 'show') {
      const timer = setTimeout(() => {
        setAttentionPhase('input');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [currentTest, attentionPhase]);

  const handleMemorySubmit = () => {
    if (currentWord.trim()) {
      setRecalledWords([...recalledWords, currentWord.trim().toLowerCase()]);
      setCurrentWord('');
    }
  };

  const completeMemoryTest = () => {
    const correctWords = recalledWords.filter(word => 
      memoryWords.includes(word.toLowerCase())
    );
    const score = Math.round((correctWords.length / memoryWords.length) * 100);
    setScores(prev => ({ ...prev, memory: score }));
    setMemoryPhase('complete');
    setTimeout(() => setCurrentTest(1), 1500);
  };

  const handleAttentionSubmit = () => {
    const userNumbers = currentInput.split('').map(n => parseInt(n)).filter(n => !isNaN(n));
    setUserSequence(userNumbers);
    
    const correctCount = userNumbers.filter((num, index) => 
      num === attentionSequence[index]
    ).length;
    const score = Math.round((correctCount / attentionSequence.length) * 100);
    setScores(prev => ({ ...prev, attention: score }));
    setAttentionPhase('complete');
    setTimeout(() => setCurrentTest(2), 1500);
  };

  const completeLanguageTest = () => {
    // Simple scoring based on non-empty answers
    const filledAnswers = languageAnswers.filter(answer => answer.trim().length > 0);
    const score = Math.round((filledAnswers.length / languageAnswers.length) * 100);
    setScores(prev => ({ ...prev, language: score }));
    setTimeout(() => setCurrentTest(3), 500);
  };

  const completeExecutiveTest = () => {
    const filledAnswers = executiveAnswers.filter(answer => answer.trim().length > 0);
    const score = Math.round((filledAnswers.length / executiveAnswers.length) * 100);
    setScores(prev => ({ ...prev, executive: score }));
    
    const finalAssessment: CognitiveAssessment = {
      memoryScore: scores.memory,
      attentionScore: scores.attention,
      languageScore: scores.language,
      executiveFunctionScore: score
    };
    
    onComplete(finalAssessment);
  };

  const renderMemoryTest = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Memory Test</h3>
        <p className="text-gray-600">
          {memoryPhase === 'show' 
            ? 'Memorize these words. They will disappear in a few seconds.'
            : 'Type all the words you remember from the list.'
          }
        </p>
      </div>

      {memoryPhase === 'show' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {memoryWords.map((word, index) => (
              <div
                key={index}
                className="bg-white p-3 rounded-lg text-center font-medium text-gray-900 shadow-sm"
              >
                {word}
              </div>
            ))}
          </div>
        </div>
      )}

      {memoryPhase === 'recall' && (
        <div className="space-y-4">
          <div className="flex space-x-2">
            <input
              type="text"
              value={currentWord}
              onChange={(e) => setCurrentWord(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleMemorySubmit()}
              placeholder="Type a word you remember..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={handleMemorySubmit}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add
            </button>
          </div>
          
          {recalledWords.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-2">Words you've entered:</p>
              <div className="flex flex-wrap gap-2">
                {recalledWords.map((word, index) => (
                  <span
                    key={index}
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={completeMemoryTest}
            className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            Finish Memory Test
          </button>
        </div>
      )}

      {memoryPhase === 'complete' && (
        <div className="text-center py-8">
          <div className="text-2xl font-bold text-green-600 mb-2">
            Score: {scores.memory}%
          </div>
          <p className="text-gray-600">Moving to attention test...</p>
        </div>
      )}
    </div>
  );

  const renderAttentionTest = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Attention Test</h3>
        <p className="text-gray-600">
          {attentionPhase === 'show'
            ? 'Remember this sequence of numbers:'
            : 'Enter the sequence you just saw:'
          }
        </p>
      </div>

      {attentionPhase === 'show' && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-8">
          <div className="flex justify-center space-x-4">
            {attentionSequence.map((num, index) => (
              <div
                key={index}
                className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-xl font-bold text-purple-900 shadow-sm"
              >
                {num}
              </div>
            ))}
          </div>
        </div>
      )}

      {attentionPhase === 'input' && (
        <div className="space-y-4">
          <input
            type="text"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value.replace(/[^0-9]/g, ''))}
            onKeyPress={(e) => e.key === 'Enter' && handleAttentionSubmit()}
            placeholder="Enter the numbers (e.g., 37291584)"
            maxLength={8}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-center text-lg font-mono"
          />
          <button
            onClick={handleAttentionSubmit}
            className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-purple-700 transition-colors"
          >
            Submit Sequence
          </button>
        </div>
      )}

      {attentionPhase === 'complete' && (
        <div className="text-center py-8">
          <div className="text-2xl font-bold text-green-600 mb-2">
            Score: {scores.attention}%
          </div>
          <p className="text-gray-600">Moving to language test...</p>
        </div>
      )}
    </div>
  );

  const renderLanguageTest = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Language Test</h3>
        <p className="text-gray-600">Answer these language-related questions</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            1. Name three animals that start with the letter "C":
          </label>
          <input
            type="text"
            value={languageAnswers[0]}
            onChange={(e) => {
              const newAnswers = [...languageAnswers];
              newAnswers[0] = e.target.value;
              setLanguageAnswers(newAnswers);
            }}
            placeholder="e.g., cat, cow, camel"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            2. What is the opposite of "hot"?
          </label>
          <input
            type="text"
            value={languageAnswers[1]}
            onChange={(e) => {
              const newAnswers = [...languageAnswers];
              newAnswers[1] = e.target.value;
              setLanguageAnswers(newAnswers);
            }}
            placeholder="Enter your answer"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            3. Complete this sentence: "The early bird catches the ____"
          </label>
          <input
            type="text"
            value={languageAnswers[2]}
            onChange={(e) => {
              const newAnswers = [...languageAnswers];
              newAnswers[2] = e.target.value;
              setLanguageAnswers(newAnswers);
            }}
            placeholder="Enter your answer"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      <button
        onClick={completeLanguageTest}
        className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors"
      >
        Next: Executive Function Test
      </button>
    </div>
  );

  const renderExecutiveTest = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Executive Function Test</h3>
        <p className="text-gray-600">Test your planning and problem-solving abilities</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            1. If you need to be somewhere at 3 PM and it takes 45 minutes to get there, what time should you leave?
          </label>
          <input
            type="text"
            value={executiveAnswers[0]}
            onChange={(e) => {
              const newAnswers = [...executiveAnswers];
              newAnswers[0] = e.target.value;
              setExecutiveAnswers(newAnswers);
            }}
            placeholder="Enter the time"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            2. You have $10 and want to buy items that cost $3, $4, and $5. Can you afford all three? Explain.
          </label>
          <textarea
            value={executiveAnswers[1]}
            onChange={(e) => {
              const newAnswers = [...executiveAnswers];
              newAnswers[1] = e.target.value;
              setExecutiveAnswers(newAnswers);
            }}
            placeholder="Enter your answer and explanation"
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            3. Name three things you would do to prepare for a job interview:
          </label>
          <textarea
            value={executiveAnswers[2]}
            onChange={(e) => {
              const newAnswers = [...executiveAnswers];
              newAnswers[2] = e.target.value;
              setExecutiveAnswers(newAnswers);
            }}
            placeholder="List three preparation steps"
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>
      </div>

      <button
        onClick={completeExecutiveTest}
        className="w-full bg-orange-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-orange-700 transition-colors flex items-center justify-center space-x-2"
      >
        <span>Complete Cognitive Assessment</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mx-auto mb-4">
          <Brain className="w-8 h-8 text-orange-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Cognitive Assessment</h2>
        <p className="text-gray-600">
          {tests[currentTest]} ({currentTest + 1} of {tests.length})
        </p>
        
        <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
          <div
            className="bg-orange-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentTest + 1) / tests.length) * 100}%` }}
          />
        </div>
      </div>

      {currentTest === 0 && renderMemoryTest()}
      {currentTest === 1 && renderAttentionTest()}
      {currentTest === 2 && renderLanguageTest()}
      {currentTest === 3 && renderExecutiveTest()}
    </div>
  );
}