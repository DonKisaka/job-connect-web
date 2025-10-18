import { useState } from 'react';
import { MessageList } from './components/MessageList';
import { ChatHeader } from './components/ChatHeader';
import { ChatInput } from './components/ChatInput';
import { Sidebar } from './components/Sidebar';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <ThemeProvider>
      <div className="h-screen flex overflow-hidden bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
        <Sidebar isOpen={isSidebarOpen} />

        <div className="flex-1 flex flex-col">
          <ChatHeader onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
          <MessageList />
          <ChatInput />
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;
