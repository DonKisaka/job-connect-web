import { Check, CheckCheck } from 'lucide-react';

export interface MessageProps {
  text: string;
  time: string;
  sent: boolean;
  read?: boolean;
  delivered?: boolean;
}

export function Message({ text, time, sent, read, delivered }: MessageProps) {
  return (
    <div className={`flex ${sent ? 'justify-end' : 'justify-start'} animate-[slideIn_0.3s_ease-out]`}>
      <div
        className={`max-w-md lg:max-w-lg xl:max-w-xl px-4 py-2 rounded-lg shadow-sm ${
          sent
            ? 'bg-[#d9fdd3] dark:bg-[#005c4b] text-gray-900 dark:text-white rounded-br-none'
            : 'bg-white dark:bg-[#202c33] text-gray-900 dark:text-white rounded-bl-none'
        } transition-colors duration-300`}
      >
        <p className="text-sm leading-relaxed break-words">{text}</p>
        <div className="flex items-center justify-end gap-1 mt-1">
          <span className="text-[10px] text-gray-500 dark:text-gray-400">
            {time}
          </span>
          {sent && (
            <span className="text-gray-500 dark:text-gray-400">
              {read ? (
                <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
              ) : delivered ? (
                <CheckCheck className="w-3.5 h-3.5" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
