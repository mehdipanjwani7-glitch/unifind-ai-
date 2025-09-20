import React, { useState, useEffect } from 'react';
import type { University } from '../types';
import UniversityBriefing from './UniversityBriefing';

const ResultReveal: React.FC<{ result: University }> = ({ result }) => {
  const [showBriefing, setShowBriefing] = useState(false);
  const [step, setStep] = useState(0); // 0: initial, 1: title, 2: name & location, 3: button

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 500),  // Reveal title
      setTimeout(() => setStep(2), 1500), // Reveal university name & location
      setTimeout(() => setStep(3), 2500), // Reveal button
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  if (showBriefing) {
    return (
       <div className="animate-slide-in-up">
        <UniversityBriefing university={result} />
        <div className="mt-8 p-6 bg-gray-100 dark:bg-gray-700/50 rounded-2xl shadow-inner text-center border border-gray-200 dark:border-gray-700">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white">Need help with your university application?</h4>
          <p className="mt-1 text-gray-600 dark:text-gray-300">
            Contact our advisory team at:{' '}
            <a href="tel:+447424272859" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium break-all">
              +44 7424 272859
            </a>
          </p>
          
          <div className="my-4 border-t border-gray-200 dark:border-gray-600 w-1/4 mx-auto"></div>

          <h4 className="text-lg font-semibold text-gray-800 dark:text-white">Have feedback on our app?</h4>
          <p className="mt-1 text-gray-600 dark:text-gray-300">
            We would love to hear it! Email us at:{' '}
            <a href="mailto:info.unifind@gmail.com" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium break-all">
              info.unifind@gmail.com
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up mt-6">
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-2xl p-8 text-center text-white min-h-[300px] flex flex-col justify-center items-center transition-all duration-500">
        <h2 className={`text-2xl font-bold opacity-0 transition-opacity duration-1000 ${step >= 1 ? 'opacity-80' : ''}`}>Your perfect match is...</h2>
        
        <div className="min-h-[120px] flex flex-col justify-center">
          <p className={`mt-4 text-5xl font-extrabold drop-shadow-lg transition-all duration-1000 transform ${step >= 2 ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>{result.name}</p>
          <p className={`mt-2 text-2xl transition-opacity duration-1000 delay-500 ${step >= 2 ? 'opacity-90' : 'opacity-0'}`}>{result.location}</p>
        </div>

        <button
          onClick={() => setShowBriefing(true)}
          className={`mt-8 px-8 py-3 bg-white text-indigo-600 font-bold rounded-full hover:bg-gray-200 transition-all duration-1000 transform hover:scale-110 ${step >= 3 ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}
        >
          View Full Briefing
        </button>
      </div>
    </div>
  );
};

export default ResultReveal;