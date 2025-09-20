import React, { useState } from 'react';
import BotIcon from './icons/BotIcon';

const WelcomeScreen: React.FC<{ onQuerySubmit: (prompt: string) => void }> = ({ onQuerySubmit }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onQuerySubmit(query.trim());
    }
  };
  
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4">
      <div className="bg-indigo-500 p-5 rounded-full">
         <BotIcon className="w-16 h-16 text-white" />
      </div>
      <h1 className="mt-6 text-4xl font-bold text-gray-800 dark:text-white">Welcome to Unifind AI</h1>
      <p className="mt-3 text-lg text-gray-600 dark:text-gray-300 max-w-2xl">
        Tell me what you're looking for, and I'll ask a few questions to find your perfect university.
      </p>
      <form onSubmit={handleSubmit} className="mt-10 w-full max-w-lg">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., 'A business degree in Canada'"
            className="w-full p-4 text-lg rounded-full border dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={!query.trim()}
            className="mt-4 px-8 py-3 bg-indigo-600 text-white font-bold rounded-full hover:bg-indigo-700 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            Start Your Search
          </button>
        </form>
    </div>
  );
};

export default WelcomeScreen;
