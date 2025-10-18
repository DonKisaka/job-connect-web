import { useState } from 'react';
import { Smile, Paperclip, Mic, Send } from 'lucide-react';

export function ChatInput() {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim()) {
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-3 transition-colors duration-300">
      <div className="flex items-end gap-2 max-w-5xl mx-auto">
        <button
          className="p-2.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0"
          aria-label="Emoji"
        >
          <Smile className="w-6 h-6" />
        </button>

        <button
          className="p-2.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0"
          aria-label="Attach"
        >
          <Paperclip className="w-6 h-6" />
        </button>

        <div className="flex-1 relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message"
            rows={1}
            className="w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-full resize-none focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-600 transition-colors duration-300 max-h-32"
            style={{
              minHeight: '42px',
              height: 'auto',
            }}
          />
        </div>

        {message.trim() ? (
          <button
            onClick={handleSend}
            className="p-2.5 bg-green-500 hover:bg-green-600 text-white rounded-full transition-colors flex-shrink-0"
            aria-label="Send"
          >
            <Send className="w-6 h-6" />
          </button>
        ) : (
          <button
            className="p-2.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0"
            aria-label="Voice message"
          >
            <Mic className="w-6 h-6" />
          </button>
        )}
      </div>
    </div>
  );
}
