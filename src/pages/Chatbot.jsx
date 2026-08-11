import { useState, useRef, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { auth } from '../config/firebase';
import { MessageCircle, Send, User, Bot, AlertCircle } from 'lucide-react';

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { text: "Namaste! I am KrishiMitra, your virtual farming assistant. How can I help you today with your crops or soil?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to the newest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    setMessages(prev => [...prev, { text: userText, sender: 'user' }]);
    setInput('');
    setLoading(true);

    try {
      const token = await auth.currentUser?.getIdToken();
      
      const response = await fetch('http://127.0.0.1:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userText })
      });

      const data = await response.json();
      
      if (data.success) {
        setMessages(prev => [...prev, { text: data.data.reply, sender: 'bot' }]);
      } else {
        setMessages(prev => [...prev, { text: `Error: ${data.message}`, sender: 'bot', isError: true }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { text: "Network error. Please check if the Flask server is running.", sender: 'bot', isError: true }]);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      
      <div className="flex-grow max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col mt-4 mb-8">
        
        {/* Chat Header */}
        <div className="bg-krishi-dark text-white p-4 rounded-t-2xl flex items-center shadow-md z-10">
          <div className="bg-white p-2 rounded-full text-krishi-dark mr-4">
            <MessageCircle size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold">KrishiMitra AI Assistant</h2>
            <p className="text-sm text-green-100 flex items-center">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
              Online & Ready to Help
            </p>
          </div>
        </div>

        {/* Chat Messages Area */}
        <div className="flex-grow bg-white border-x border-gray-200 p-4 sm:p-6 overflow-y-auto" style={{ height: '60vh' }}>
          <div className="flex flex-col space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                
                {msg.sender === 'bot' && (
                  <div className="w-8 h-8 rounded-full bg-krishi-light flex items-center justify-center text-krishi-dark mr-2 flex-shrink-0 mt-1">
                    <Bot size={18} />
                  </div>
                )}
                
                <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'user' 
                    ? 'bg-krishi-primary text-white rounded-tr-none shadow-sm' 
                    : msg.isError 
                      ? 'bg-red-50 text-red-800 border border-red-200 rounded-tl-none'
                      : 'bg-gray-100 text-gray-800 rounded-tl-none shadow-sm'
                }`}>
                  {/* We use whitespace-pre-wrap to respect the line breaks from the AI */}
                  <span style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</span>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 ml-2 flex-shrink-0 mt-1">
                    <User size={18} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="w-8 h-8 rounded-full bg-krishi-light flex items-center justify-center text-krishi-dark mr-2">
                  <Bot size={18} />
                </div>
                <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none flex space-x-1 items-center">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white p-4 border border-gray-200 rounded-b-2xl shadow-sm">
          <form onSubmit={handleSend} className="flex items-center space-x-2">
            <input 
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about crops, diseases, or market prices in Hindi or English..." 
              className="flex-grow px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-krishi-primary"
              disabled={loading}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || loading}
              className="bg-krishi-primary text-white p-3 rounded-xl hover:bg-krishi-dark transition disabled:opacity-50"
            >
              <Send size={24} />
            </button>
          </form>
          <div className="flex items-center justify-center mt-3 text-xs text-gray-400">
            <AlertCircle size={12} className="mr-1" /> AI can make mistakes. Verify critical farming advice.
          </div>
        </div>
      </div>
    </div>
  );
}