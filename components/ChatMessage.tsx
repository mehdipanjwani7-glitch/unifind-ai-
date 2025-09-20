import React from 'react';
import type { Message } from '../types';
import UserIcon from './icons/UserIcon';
import BotIcon from './icons/BotIcon';

const ChatMessage: React.FC<{ message: Message }> = ({ message }) => {
  const isModel = message.role === 'model';

  return (
    <div className={`flex items-start gap-4 animate-slide-in-up ${isModel ? '' : 'flex-row-reverse'}`}>
      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-md ${isModel ? 'bg-indigo-500' : 'bg-blue-500'}`}>
        {isModel ? (
          <BotIcon className="w-6 h-6 text-white" />
        ) : (
          <UserIcon className="w-6 h-6 text-white" />
        )}
      </div>
      <div className={`max-w-xl w-full rounded-2xl px-5 py-4 shadow-lg ${isModel ? 'bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-700' : 'bg-blue-100 dark:bg-blue-900'}`}>
         <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
};

export default ChatMessage;