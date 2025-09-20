import React, { useState } from 'react';

interface MCQOptionsProps {
  question: string;
  options: string[];
  onOptionSelect: (option: string) => void;
}

const MCQOptions: React.FC<MCQOptionsProps> = ({ question, options, onOptionSelect }) => {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (option: string) => {
    setSelected(option);
    setTimeout(() => onOptionSelect(option), 300); // Small delay for visual feedback
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 animate-fade-in-up">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{question}</h3>
      <div className="mt-4 grid grid-cols-1 gap-3">
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleSelect(option)}
            disabled={!!selected}
            className={`w-full p-4 rounded-lg text-left transition-all duration-200 ease-in-out transform 
              ${selected === option 
                ? 'bg-indigo-600 text-white scale-105 shadow-lg' 
                : 'bg-gray-100 dark:bg-gray-700 hover:bg-indigo-100 dark:hover:bg-indigo-900 disabled:opacity-50 disabled:hover:bg-gray-100'
              }
              text-gray-800 dark:text-gray-200 disabled:cursor-not-allowed`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MCQOptions;
