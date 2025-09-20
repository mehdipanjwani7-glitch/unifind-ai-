import React from 'react';
import type { University } from '../types';

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
  </svg>
);

const XCircleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
  </svg>
);

const GlobeAltIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M11.25 21.75a2.25 2.25 0 01-2.24-2.023c-.234-1.255-.41-2.52-.524-3.793a.75.75 0 01.728-.862 48.58 48.58 0 012.032-.156c.86.006 1.71.024 2.559.054a.75.75 0 01.728.862c-.114 1.273-.29 2.538-.524 3.793A2.25 2.25 0 0112.75 21.75h-1.5z" />
      <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM10.26 12c0-.383.023-.761.067-1.132a.75.75 0 01.818-.682 6.66 6.66 0 004.288 0 .75.75 0 01.818.682c.044.37.067.75.067 1.132 0 .383-.023.761-.067 1.132a.75.75 0 01-.818.682 6.66 6.66 0 00-4.288 0 .75.75 0 01-.818-.682A17.91 17.91 0 0110.26 12z" clipRule="evenodd" />
    </svg>
);

const ExternalLinkIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path d="M12.232 4.232a2.5 2.5 0 0 1 3.536 3.536l-1.225 1.224a.75.75 0 0 0 1.061 1.06l1.224-1.224a4 4 0 0 0-5.656-5.656l-3 3a4 4 0 0 0 .225 5.865.75.75 0 0 0 .977-1.138 2.5 2.5 0 0 1-.142-3.665l3-3Z" />
      <path d="M8.603 14.53a2.5 2.5 0 0 1-3.536-3.536l1.225-1.224a.75.75 0 0 0-1.061-1.06l-1.224 1.224a4 4 0 0 0 5.656 5.656l3-3a4 4 0 0 0-.225-5.865.75.75 0 0 0-.977 1.138 2.5 2.5 0 0 1 .142 3.665l-3 3Z" />
    </svg>
);


const UniversityBriefing: React.FC<{ university: University }> = ({ university }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
    <div className="p-6">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{university.name}</h3>
          <p className="text-md text-indigo-500 dark:text-indigo-400 font-semibold mt-1">{university.location}</p>
        </div>
        {university.website && (
          <a
            href={university.website}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-4 flex-shrink-0 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-full text-indigo-700 bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900 dark:text-indigo-300 dark:hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
            <ExternalLinkIcon className="h-5 w-5 mr-2" />
            Official Website
          </a>
        )}
       </div>
      
      <blockquote className="mt-4 p-4 bg-indigo-50 dark:bg-gray-700 border-l-4 border-indigo-500 rounded-r-lg">
        <p className="font-semibold text-indigo-800 dark:text-indigo-200">Why It's For You</p>
        <p className="text-gray-700 dark:text-gray-300 italic">"{university.justification}"</p>
      </blockquote>
      
      {university.visaAndSupport && (
        <div className="mt-4 p-4 bg-blue-50 dark:bg-gray-700 border-l-4 border-blue-500 rounded-r-lg">
          <div className="flex items-start">
            <GlobeAltIcon className="h-6 w-6 text-blue-800 dark:text-blue-200 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-blue-800 dark:text-blue-200">Visa & International Support</p>
              <p className="text-gray-700 dark:text-gray-300">{university.visaAndSupport}</p>
            </div>
          </div>
        </div>
      )}

      <p className="mt-4 text-gray-600 dark:text-gray-300">{university.summary}</p>
      
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-bold text-lg text-green-600 dark:text-green-400">Pros</h4>
          <ul className="mt-2 space-y-2">
            {university.pros.map((pro, index) => (
              <li key={index} className="flex items-start">
                <CheckIcon className="h-5 w-5 text-green-500 dark:text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700 dark:text-gray-300">{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-lg text-red-600 dark:text-red-400">Cons</h4>
          <ul className="mt-2 space-y-2">
            {university.cons.map((con, index) => (
              <li key={index} className="flex items-start">
                <XCircleIcon className="h-5 w-5 text-red-500 dark:text-red-400 mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700 dark:text-gray-300">{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </div>
);

export default UniversityBriefing;