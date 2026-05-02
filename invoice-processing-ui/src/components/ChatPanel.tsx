import { useState, useRef, useEffect } from 'react';
import { api } from '../lib/api';
import { X, Send, Bot, Loader2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export const ChatPanel = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [messages, setMessages] = useState<any[]>([{
    role: 'assistant',
    content: "Hi! I'm your Invoice AI Assistant. Ask me anything about your invoices or tell me to retry failed ones."
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Send all except the first welcome message to backend (it's hardcoded and not Anthropic format)
      const payload = newMessages.slice(1);
      const data = await api.sendChatMessage(payload);
      setMessages([messages[0], ...data.messages]);
    } catch (err: any) {
      toast.error(err.message || 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  const confirmAction = async (toolUseId: string, invoiceId: string) => {
    setIsLoading(true);
    try {
      // Actually perform the action
      await api.retryInvoice(invoiceId);
      toast.success('Invoice queued for retry');

      // Send the tool result back to the model
      const toolResultMsg = {
        role: 'user',
        content: [{
          type: 'tool_result',
          tool_use_id: toolUseId,
          content: JSON.stringify({ success: true, message: 'Retry queued successfully' })
        }]
      };

      const payload = [...messages.slice(1), toolResultMsg];
      const data = await api.sendChatMessage(payload);
      setMessages([messages[0], ...data.messages]);

    } catch (err: any) {
      toast.error(err.message || 'Failed to retry invoice');
      
      const toolResultMsg = {
        role: 'user',
        content: [{
          type: 'tool_result',
          tool_use_id: toolUseId,
          content: JSON.stringify({ error: err.message })
        }]
      };

      const payload = [...messages.slice(1), toolResultMsg];
      const data = await api.sendChatMessage(payload);
      setMessages([messages[0], ...data.messages]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-2xl flex flex-col z-50 border-l border-slate-200 animate-in slide-in-from-right duration-300">
      <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-600" />
          AI Assistant
        </h2>
        <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50">
        {messages.map((msg, idx) => {
          if (msg.role === 'user' && typeof msg.content === 'string') {
            return (
              <div key={idx} className="flex justify-end">
                <div className="bg-indigo-600 text-white p-3 rounded-2xl rounded-tr-none max-w-[80%] text-sm shadow-sm">
                  {msg.content}
                </div>
              </div>
            );
          }

          if (msg.role === 'assistant') {
            const contents = Array.isArray(msg.content) ? msg.content : [{ type: 'text', text: msg.content }];
            
            return (
              <div key={idx} className="flex flex-col gap-2">
                {contents.map((c: any, i: number) => {
                  if (c.type === 'text') {
                    return (
                      <div key={i} className="flex justify-start">
                        <div className="bg-white border border-slate-200 text-slate-800 p-3 rounded-2xl rounded-tl-none max-w-[85%] text-sm shadow-sm">
                          {c.text}
                        </div>
                      </div>
                    );
                  }
                  
                  if (c.type === 'tool_use' && c.name === 'retry_invoice') {
                    return (
                      <div key={i} className="flex justify-start">
                        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-xl max-w-[95%] shadow-sm w-full">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-medium">Action Required</p>
                              <p className="text-xs text-amber-700 mt-1">
                                The assistant wants to retry processing invoice <strong>{c.input.id}</strong>.
                              </p>
                              <div className="mt-4 flex gap-2">
                                <button
                                  onClick={() => confirmAction(c.id, c.input.id)}
                                  disabled={isLoading}
                                  className="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-medium hover:bg-amber-700 transition-colors disabled:opacity-50"
                                >
                                  {isLoading ? 'Processing...' : 'Confirm Retry'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            );
          }

          return null;
        })}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 text-slate-500 p-3 rounded-2xl rounded-tl-none text-sm shadow-sm flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="Ask about invoices..."
            className="w-full pr-12 pl-4 py-3 bg-slate-100 border-transparent rounded-full text-sm focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1.5 p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
