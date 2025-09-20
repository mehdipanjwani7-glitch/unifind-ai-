import React, { useState, useEffect, useRef } from 'react';
import type { Message, University } from './types';
import { getUniversityRecommendation, getUniversityComparison } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import MCQOptions from './components/MCQOptions';
import ResultReveal from './components/ResultReveal';
import TypingIndicator from './components/TypingIndicator';
import BotIcon from './components/icons/BotIcon';
import ChatInput from './components/ChatInput';
import SunIcon from './components/icons/SunIcon';
import MoonIcon from './components/icons/MoonIcon';

type Mode = 'discover' | 'compare';
type Theme = 'light' | 'dark';

// --- DISCOVER MODE CONSTANTS ---
const DISCOVER_QA_STEPS = {
  proximityPreference: {
    question: "And are you looking for a university...",
    options: ["📍 Exactly within that city", "🗺️ Within a ~2-hour travel distance"],
  },
  priority: {
    question: "What is the single most important factor in your decision?",
    options: ["Career Opportunities", "Academic Reputation", "Student Life & Culture"],
  },
  budget: {
    question: "What's your approximate annual student budget?",
    options: ["💰 On a strict budget", "💰💰 Looking for the best value for money", "💰💰💰 Budget is not a primary concern"],
  },
  campus: {
    question: "What type of university environment suits you best?",
    options: ['🌳 Campus-Based: A self-contained community', '🏙️ City-Integrated: Part of the urban buzz', '🏰 Collegiate/Historic: A traditional setting'],
  },
  learningStyle: {
    question: "How do you prefer to learn and be assessed?",
    options: ['✍️ Exam-Focused & Theoretical', '🤝 Project-Based & Practical', '⚖️ A Balanced Mix'],
  },
  internationalFocus: {
    question: "How important is a university's international focus to you?",
    options: ['✈️ Very Important', '🌍 Somewhat Important', '🇬🇧 Not a Priority'],
  },
  finalGoal: {
    question: "Last question. Which statement best describes your ultimate goal?",
    options: [
        'Value Maximizer: The most affordable option',
        'Balanced Approach: A good balance of cost and reputation',
        'Prestige Hunter: The best university, regardless of cost'
    ]
  },
  analyzing: { message: "Thank you. Analyzing thousands of data points to find your perfect match..." }
};
type DiscoverQaStep = 'origin' | 'targetCountry' | 'targetCity' | 'proximityPreference' | 'fieldOfStudy' | 'priority' | 'budget' | 'campus' | 'learningStyle' | 'internationalFocus' | 'finalGoal' | 'analyzing' | 'done';
const discoverTextSteps: DiscoverQaStep[] = ['origin', 'targetCountry', 'targetCity', 'fieldOfStudy'];
const initialDiscoverMessages: Message[] = [
  { id: 'initial-welcome', role: 'model', content: "Welcome to Unifind AI. To start, where in the world are you right now?" }
];

// --- COMPARE MODE CONSTANTS ---
const COMPARE_QA_STEPS = {
    levelOfStudy: {
        question: "To start the comparison, what level of study are you planning?",
        options: ["🎓 Bachelor's Degree", "📜 Postgraduate (Master's)", "🏛️ Doctorate (PhD)"],
    },
    fieldOfStudy: {
        question: "And what specific course are you interested in comparing?",
    },
    listNames: {
        question: "Great. Now, please list the names of the universities you are considering.",
    },
    decisionFactor: {
        question: "What is the most important factor for you in making this final choice?",
        options: ["Course Structure & Modules", "City Life & Social Scene", "Career Opportunities & Internships"],
    },
    analyzing: {
        message: "Excellent. I'll compare your choices now and give you a final recommendation...",
    }
};
type CompareQaStep = 'levelOfStudy' | 'fieldOfStudy' | 'listNames' | 'decisionFactor' | 'analyzing' | 'done';
const compareTextSteps: CompareQaStep[] = ['fieldOfStudy', 'listNames'];
const initialCompareMessages: Message[] = [
    { id: 'compare-welcome', role: 'model', content: "Let's compare your university choices. I'll ask a few quick questions to give you the best recommendation." }
];


// --- UI COMPONENTS ---

const ModeSwitcher: React.FC<{ mode: Mode; setMode: (mode: Mode) => void }> = ({ mode, setMode }) => (
  <div className="flex justify-center p-1 bg-gray-200 dark:bg-gray-700 rounded-lg w-full max-w-md mx-auto">
    <button
      onClick={() => setMode('discover')}
      className={`w-1/2 py-2 px-4 rounded-md text-sm font-semibold transition-colors ${mode === 'discover' ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-300 shadow' : 'text-gray-600 dark:text-gray-300'}`}
      aria-pressed={mode === 'discover'}
    >
      Discover a University
    </button>
    <button
      onClick={() => setMode('compare')}
      className={`w-1/2 py-2 px-4 rounded-md text-sm font-semibold transition-colors ${mode === 'compare' ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-300 shadow' : 'text-gray-600 dark:text-gray-300'}`}
      aria-pressed={mode === 'compare'}
    >
      Compare My Choices
    </button>
  </div>
);


// --- MAIN APP ---

function App() {
  const [mode, setMode] = useState<Mode>('discover');
  const [theme, setTheme] = useState<Theme>('light');
  
  // Common state
  const [isLoading, setIsLoading] = useState(false);
  const [finalResult, setFinalResult] = useState<University | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Discover Mode State
  const [discoverMessages, setDiscoverMessages] = useState<Message[]>(initialDiscoverMessages);
  const [discoverAnswers, setDiscoverAnswers] = useState({ origin: '', targetCountry: '', targetCity: '', proximityPreference: '', fieldOfStudy: '', priority: '', budget: '', campus: '', learningStyle: '', internationalFocus: '', finalGoal: '' });
  const [discoverQaStep, setDiscoverQaStep] = useState<DiscoverQaStep>('origin');

  // Compare Mode State
  const [compareMessages, setCompareMessages] = useState<Message[]>(initialCompareMessages);
  const [compareAnswers, setCompareAnswers] = useState({ levelOfStudy: '', fieldOfStudy: '', listNames: '', decisionFactor: '' });
  const [compareQaStep, setCompareQaStep] = useState<CompareQaStep>('levelOfStudy');
  
  const messages = mode === 'discover' ? discoverMessages : compareMessages;

  // Theme management effect
  useEffect(() => {
    const savedTheme = localStorage.getItem('unifind-theme') as Theme | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    setTheme(initialTheme);
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('unifind-theme', theme);
  }, [theme]);
  
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, finalResult]);

  const resetDiscoverState = () => {
    setDiscoverMessages(initialDiscoverMessages);
    setDiscoverAnswers({ origin: '', targetCountry: '', targetCity: '', proximityPreference: '', fieldOfStudy: '', priority: '', budget: '', campus: '', learningStyle: '', internationalFocus: '', finalGoal: '' });
    setDiscoverQaStep('origin');
  };

  const resetCompareState = () => {
    setCompareMessages(initialCompareMessages);
    setCompareAnswers({ levelOfStudy: '', fieldOfStudy: '', listNames: '', decisionFactor: '' });
    setCompareQaStep('levelOfStudy');
  };
  
  const handleStartOver = () => {
    setIsLoading(false);
    setFinalResult(null);
    if (mode === 'discover') {
      resetDiscoverState();
    } else {
      resetCompareState();
    }
  };
  
  // Reset state on mode change
  const handleModeChange = (newMode: Mode) => {
    if (mode === newMode) return;
    setMode(newMode);
    setIsLoading(false);
    setFinalResult(null);
    resetDiscoverState();
    resetCompareState();
  };

  const addMessage = (role: 'user' | 'model', content: string) => {
    const setMessage = mode === 'discover' ? setDiscoverMessages : setCompareMessages;
    setMessage(prev => [...prev, { id: Date.now().toString(), role, content }]);
  };
  
  // --- DISCOVER MODE LOGIC ---
  const discoverNextStepMap: Record<string, DiscoverQaStep> = {
    origin: 'targetCountry',
    targetCountry: 'targetCity',
    targetCity: 'proximityPreference',
    proximityPreference: 'fieldOfStudy',
    fieldOfStudy: 'priority',
    priority: 'budget',
    budget: 'campus',
    campus: 'learningStyle',
    learningStyle: 'internationalFocus',
    internationalFocus: 'finalGoal',
    finalGoal: 'analyzing',
  };

  const discoverQuestionMap: Record<string, string | ((answers: any) => string)> = {
    targetCountry: "Great. Which country are you targeting for your studies?",
    targetCity: (answers) => `Which city in ${answers.targetCountry} are you primarily interested in?`,
    fieldOfStudy: "Understood. What subject or field of study are you interested in?",
  };

  const handleDiscoverMCQSelect = (answer: string) => {
    const step = discoverQaStep;
    if (discoverTextSteps.includes(step) || ['analyzing', 'done'].includes(step)) return;
    
    addMessage('user', answer);
    const updatedAnswers = { ...discoverAnswers, [step]: answer };
    setDiscoverAnswers(updatedAnswers);

    const nextStep = discoverNextStepMap[step] as DiscoverQaStep;
    setDiscoverQaStep(nextStep);

    if (nextStep === 'analyzing') {
        triggerDiscoverAnalysis(updatedAnswers);
    } else if (discoverTextSteps.includes(nextStep)) {
        const questionOrFn = discoverQuestionMap[nextStep];
        const question = typeof questionOrFn === 'function' ? questionOrFn(updatedAnswers) : questionOrFn;
        setTimeout(() => { addMessage('model', question); }, 500);
    }
  };
  
  const triggerDiscoverAnalysis = async (answers: typeof discoverAnswers) => {
    setTimeout(() => {
      addMessage('model', DISCOVER_QA_STEPS.analyzing.message);
      setIsLoading(true);
    }, 500);

    const comprehensivePrompt = `
      User's Current Location: "${answers.origin}"
      Target Country for Study: "${answers.targetCountry}"
      Target City: "${answers.targetCity}"
      Proximity Preference: "${answers.proximityPreference}"
      Field of Study: "${answers.fieldOfStudy}"
      Most Important Factor: "${answers.priority}"
      Annual Student Budget: "${answers.budget}"
      Campus Environment: "${answers.campus}"
      Preferred Learning Style: "${answers.learningStyle}"
      Importance of International Focus: "${answers.internationalFocus}"
      Ultimate Goal: "${answers.finalGoal}"
    `;
    await triggerAnalysis(getUniversityRecommendation, comprehensivePrompt, 'done' as DiscoverQaStep);
  };


  // --- COMPARE MODE LOGIC ---
    const compareNextStepMap: Record<string, CompareQaStep> = {
        levelOfStudy: 'fieldOfStudy',
        fieldOfStudy: 'listNames',
        listNames: 'decisionFactor',
        decisionFactor: 'analyzing',
    };

    const compareQuestionMap: Record<string, string> = {
        fieldOfStudy: COMPARE_QA_STEPS.fieldOfStudy.question,
        listNames: COMPARE_QA_STEPS.listNames.question,
    };

    const handleCompareMCQSelect = (answer: string) => {
        const step = compareQaStep;
        if (compareTextSteps.includes(step) || ['analyzing', 'done'].includes(step)) return;
        
        addMessage('user', answer);
        const updatedAnswers = { ...compareAnswers, [step]: answer };
        setCompareAnswers(updatedAnswers);

        const nextStep = compareNextStepMap[step] as CompareQaStep;
        setCompareQaStep(nextStep);

        if (nextStep === 'analyzing') {
            triggerCompareAnalysis(updatedAnswers);
        } else if (compareTextSteps.includes(nextStep)) {
            setTimeout(() => { addMessage('model', compareQuestionMap[nextStep]); }, 500);
        }
    };
  
  const triggerCompareAnalysis = async (answers: typeof compareAnswers) => {
    setTimeout(() => {
        addMessage('model', COMPARE_QA_STEPS.analyzing.message);
        setIsLoading(true);
    }, 500);
    const comprehensivePrompt = `
        Level of Study: "${answers.levelOfStudy}"
        Specific Course: "${answers.fieldOfStudy}"
        Universities to compare: "${answers.listNames}"
        Most important decision factor: "${answers.decisionFactor}"
    `;
    await triggerAnalysis(getUniversityComparison, comprehensivePrompt, 'done' as CompareQaStep);
  };
  
  // --- SHARED LOGIC ---
  const handleTextInputSubmit = (text: string) => {
    if (mode === 'discover') {
        const step = discoverQaStep;
        if (!discoverTextSteps.includes(step)) return;

        addMessage('user', text);
        const updatedAnswers = { ...discoverAnswers, [step]: text };
        setDiscoverAnswers(updatedAnswers);

        const nextStep = discoverNextStepMap[step] as DiscoverQaStep;
        setDiscoverQaStep(nextStep);

        if (discoverTextSteps.includes(nextStep)) {
          const questionOrFn = discoverQuestionMap[nextStep];
          const question = typeof questionOrFn === 'function' ? questionOrFn(updatedAnswers) : questionOrFn;
          setTimeout(() => { addMessage('model', question); }, 500);
        }
    } else { // compare mode
        const step = compareQaStep;
        if (!compareTextSteps.includes(step)) return;

        addMessage('user', text);
        const updatedAnswers = { ...compareAnswers, [step]: text };
        setCompareAnswers(updatedAnswers);

        const nextStep = compareNextStepMap[step] as CompareQaStep;
        setCompareQaStep(nextStep);

        if (compareTextSteps.includes(nextStep)) {
            setTimeout(() => { addMessage('model', compareQuestionMap[nextStep]); }, 500);
        }
    }
  };

  const triggerAnalysis = async (apiCall: (p: string) => any, prompt: string, doneStep: any) => {
    try {
      const response = await apiCall(prompt.trim());
      const jsonString = response.text.trim().replace(/^```json\s*|```$/g, '');
      
      if (!jsonString) {
        throw new Error("AI returned an empty response.");
      }

      const parsed = JSON.parse(jsonString);

      if (parsed.type === 'result' && parsed.payload) {
        setFinalResult(parsed.payload);
        addMessage('model', "I've completed the analysis. Here is what I found.");
      } else { 
        throw new Error('Invalid response format.'); 
      }
    } catch (error) {
      console.error("Error during analysis:", error);
      let errorMessage = "An unexpected error occurred while I was analyzing your choices. Please try again after a moment.";

      if (error instanceof SyntaxError) {
        errorMessage = "It seems there was a small glitch in the AI's response format. Let's try that analysis again by refreshing the page.";
      } else if (error instanceof Error) {
          if (error.message.includes('Invalid response format.')) {
              errorMessage = "I received a response, but it wasn't structured as I expected. This can be a temporary issue. Please try your request again by refreshing the page.";
          } else if (error.message.includes("AI returned an empty response.")) {
              errorMessage = "The AI didn't provide a result for your specific query. This can sometimes happen if the request is very unique or triggers a content safety filter. You might want to try rephrasing your inputs by starting over.";
          } else if (error.message.toLowerCase().includes('fetch')) {
              errorMessage = "I'm having trouble connecting to the Unifind AI service. Please check your internet connection and try again.";
          }
      }
      
      addMessage('model', errorMessage);
    } finally {
      setIsLoading(false);
      mode === 'discover' ? setDiscoverQaStep(doneStep) : setCompareQaStep(doneStep);
    }
  };
  
  // --- RENDER LOGIC ---
  const renderDiscoverMCQs = () => {
    if (isLoading) return null;
  
    const stepConfig = DISCOVER_QA_STEPS[discoverQaStep as keyof typeof DISCOVER_QA_STEPS];
    
    if (!stepConfig || !('options' in stepConfig) || !Array.isArray(stepConfig.options)) {
      return null;
    }
  
    return (
      <MCQOptions
        key={discoverQaStep}
        question={stepConfig.question}
        options={stepConfig.options}
        onOptionSelect={handleDiscoverMCQSelect}
      />
    );
  };
  
  const renderCompareMCQs = () => {
    if (isLoading) return null;

    const stepConfig = COMPARE_QA_STEPS[compareQaStep as keyof typeof COMPARE_QA_STEPS];
    
    if (!stepConfig || !('options' in stepConfig) || !Array.isArray(stepConfig.options)) {
      return null;
    }
  
    return (
      <MCQOptions
        key={compareQaStep}
        question={stepConfig.question}
        options={stepConfig.options}
        onOptionSelect={handleCompareMCQSelect}
      />
    );
  };

  const showTextInput = (mode === 'discover' && discoverTextSteps.includes(discoverQaStep)) ||
                        (mode === 'compare' && compareTextSteps.includes(compareQaStep));
  
  const showStartOver = (discoverQaStep === 'done' || compareQaStep === 'done') && finalResult;


  let inputPlaceholder = '';
  if (mode === 'discover') {
    if (discoverQaStep === 'origin') inputPlaceholder = "e.g., 'United Kingdom' or 'Brazil'";
    else if (discoverQaStep === 'targetCountry') inputPlaceholder = "e.g., 'USA' or 'Germany'";
    else if (discoverQaStep === 'targetCity') inputPlaceholder = "e.g., 'London' or 'Berlin'";
    else if (discoverQaStep === 'fieldOfStudy') inputPlaceholder = "e.g., 'Computer Science' or 'Fine Art'";
  } else {
    if (compareQaStep === 'fieldOfStudy') inputPlaceholder = "e.g., 'Accounting and Finance'";
    else if (compareQaStep === 'listNames') inputPlaceholder = "e.g., 'MIT, Stanford, Caltech'";
  }

  return (
    <div className="bg-gray-100 dark:bg-gray-900 h-screen flex flex-col">
       <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-md p-4 flex-shrink-0 space-y-4 sticky top-0 z-20">
        <div className="flex justify-between items-center max-w-3xl mx-auto">
            <div className="w-10"></div> {/* Spacer */}
            <h1 className="text-2xl font-bold text-center text-gray-800 dark:text-white">Unifind AI</h1>
            <button
                onClick={toggleTheme}
                className="w-10 h-10 p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
                {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>
        </div>
        <ModeSwitcher mode={mode} setMode={handleModeChange} />
       </header>
      
      <main className={`flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 ${theme === 'light' ? 'bg-themed-light' : 'bg-themed-dark'}`}>
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}

          {mode === 'discover' && renderDiscoverMCQs()}
          {mode === 'compare' && renderCompareMCQs()}

          {isLoading && (
            <div className="flex items-start gap-4 animate-slide-in-up">
              <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-indigo-500">
                <BotIcon className="w-6 h-6 text-white" />
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl px-5 py-4 shadow-md w-full flex items-center space-x-4">
                 <TypingIndicator />
              </div>
            </div>
          )}

          {finalResult && (discoverQaStep === 'done' || compareQaStep === 'done') && (
            <ResultReveal result={finalResult} />
          )}
          
          <div ref={chatEndRef} />
        </div>
      </main>

      <footer className="bg-white dark:bg-gray-800 border-t dark:border-gray-700 p-4 sticky bottom-0 z-10">
        {showTextInput && !isLoading && (
          <ChatInput 
            onSendMessage={handleTextInputSubmit} 
            placeholder={inputPlaceholder}
            disabled={!showTextInput || isLoading}
          />
        )}
        {showStartOver && (
            <div className="max-w-3xl mx-auto text-center">
                <button
                    onClick={handleStartOver}
                    className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-full hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105"
                >
                    Start New Search
                </button>
            </div>
        )}
      </footer>
    </div>
  );
}

export default App;