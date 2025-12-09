import React, { useState, useEffect, useRef } from 'react';
import { analyzeMoodEntry } from '../services/geminiService';
import { MoodEntry, MoodAnalysisResult } from '../types';

interface MoodInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: MoodEntry) => void;
  selectedDate: Date | null;
}

const MoodInputModal: React.FC<MoodInputModalProps> = ({ isOpen, onClose, onSave, selectedDate }) => {
  const [content, setContent] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setContent('');
      setIsAnalyzing(false);
    }
  }, [isOpen]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;

    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'zh-CN';

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setContent(prev => prev + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
         setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('您的浏览器不支持语音识别功能，请手动输入。');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;

    setIsAnalyzing(true);
    try {
      // AI Analysis
      const analysis: MoodAnalysisResult = await analyzeMoodEntry(content);
      
      const newEntry: MoodEntry = {
        id: crypto.randomUUID(),
        date: selectedDate ? selectedDate.toISOString() : new Date().toISOString(),
        content,
        moodScore: analysis.score,
        emoji: analysis.emoji,
        aiComment: analysis.comment,
        createdAt: Date.now()
      };

      onSave(newEntry);
      onClose();
    } catch (e) {
      console.error(e);
      // Fallback save without AI
      const newEntry: MoodEntry = {
        id: crypto.randomUUID(),
        date: selectedDate ? selectedDate.toISOString() : new Date().toISOString(),
        content,
        moodScore: 3,
        emoji: '📝',
        aiComment: '记录成功 (AI 分析暂时不可用)',
        createdAt: Date.now()
      };
      onSave(newEntry);
      onClose();
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden transform transition-all">
        {/* Header */}
        <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center">
          <h3 className="text-white text-lg font-semibold">
            {selectedDate ? `记录 ${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日` : '记录今天'} 的心情
          </h3>
          <button onClick={onClose} className="text-white/80 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              今天发生了什么？
            </label>
            <div className="relative">
              <textarea
                className="w-full h-40 p-4 text-gray-700 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none bg-gray-50"
                placeholder="写下或说出您的感受..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isAnalyzing}
              ></textarea>
              
              <button
                onClick={toggleListening}
                className={`absolute bottom-3 right-3 p-3 rounded-full shadow-md transition-all ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'bg-white text-gray-500 hover:text-indigo-600 border border-gray-100'
                }`}
                title="语音输入"
                disabled={isAnalyzing}
              >
                 {isListening ? (
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                     <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                   </svg>
                 ) : (
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                   </svg>
                 )}
              </button>
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <button
              onClick={handleSave}
              disabled={isAnalyzing || !content.trim()}
              className={`w-full py-3 rounded-xl text-white font-semibold shadow-lg transition-all flex items-center justify-center gap-2 ${
                isAnalyzing || !content.trim()
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transform hover:-translate-y-0.5'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  AI 正在分析您的心情...
                </>
              ) : (
                <>
                  <span>✨</span> 生成心情日记
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-gray-400 text-center mt-4">
             Gemini AI 将为您分析情感并生成暖心回复
          </p>
        </div>
      </div>
    </div>
  );
};

export default MoodInputModal;