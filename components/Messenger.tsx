import React, { useState } from 'react';
import { MessageSquare, Send, User } from 'lucide-react';
import { sendGroupMessage } from '../services/api';

interface Message {
  text: string;
  sender: string;
  time: string;
  isSelf: boolean;
}

const Messenger: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [senderName, setSenderName] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const name = senderName.trim() || 'Anonymous';
    const timestamp = new Date().toISOString();
    
    setIsSending(true);

    const result = await sendGroupMessage({
      message: inputText,
      senderName: name,
      timestamp: timestamp
    });

    setIsSending(false);

    if (result.status === 'success') {
      const newMessage: Message = {
        text: inputText,
        sender: name,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isSelf: true
      };
      setMessages(prev => [...prev, newMessage]);
      setInputText('');
    } else {
      alert('Failed to send message: ' + result.message);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 flex flex-col h-full border border-gray-100 dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Group Messenger
        </h2>
        <span className="text-xs bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 px-3 py-1 rounded-full font-semibold">
          Live
        </span>
      </div>

      {/* Messages Display */}
      <div className="flex-1 bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 mb-4 overflow-y-auto max-h-[300px] min-h-[200px] custom-scrollbar space-y-3">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
            <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
            <p>No messages yet.</p>
            <p className="text-xs">Be the first to say hello!</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={index} className={`flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}>
              <div className={`
                max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm
                ${msg.isSelf 
                  ? 'bg-indigo-600 text-white rounded-br-none' 
                  : 'bg-white dark:bg-slate-700 text-gray-800 dark:text-gray-100 rounded-bl-none border border-gray-100 dark:border-slate-600'}
              `}>
                {!msg.isSelf && <p className="text-[10px] font-bold text-indigo-500 mb-0.5">{msg.sender}</p>}
                {msg.text}
              </div>
              <span className="text-[10px] text-gray-400 mt-1 px-1">
                {msg.isSelf && 'You • '} {msg.time}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Inputs */}
      <div className="space-y-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <User className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Your Name (Optional)"
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:text-white transition-colors"
          />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:text-white transition-colors"
          />
          <button
            onClick={handleSend}
            disabled={isSending || !inputText.trim()}
            className={`
              px-4 py-2 rounded-lg text-white font-medium flex items-center justify-center transition-colors
              ${isSending || !inputText.trim() 
                ? 'bg-gray-300 dark:bg-slate-600 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-md'}
            `}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Messenger;