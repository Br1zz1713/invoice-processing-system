import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { FileText, MessageSquare } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { ChatPanel } from './ChatPanel';

export const Layout = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans relative overflow-x-hidden">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <div className="bg-indigo-600 p-2 rounded-lg">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-semibold tracking-tight text-slate-900">
                  Invoice AI
                </span>
              </Link>
            </div>
            
            <div className="flex items-center">
              <button
                onClick={() => setIsChatOpen(!isChatOpen)}
                className="flex items-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <MessageSquare className="w-5 h-5" />
                Ask Assistant
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-all duration-300" style={{ paddingRight: isChatOpen ? '24rem' : undefined }}>
        <Outlet />
      </main>

      <ChatPanel isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      <Toaster position="bottom-right" />
    </div>
  );
};
