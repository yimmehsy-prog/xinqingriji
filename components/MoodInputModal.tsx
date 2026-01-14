
import React, { useState, useEffect, useRef } from 'react';
import { MoodEntry } from '../types';
import { analyzeMoodEntry } from '../services/geminiService';

interface MoodInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: MoodEntry) => void;
  selectedDate: Date | null;
}

const MOOD_OPTIONS = [
  { score: 1, emoji: '😭', label: '很难过' },
  { score: 2, emoji: '🙁', label: '不开心' },
  { score: 3, emoji: '😐', label: '一般般' },
  { score: 4, emoji: '🙂', label: '还不错' },
  { score: 5, emoji: '😄', label: '真开心' },
];

const MoodInputModal: React.FC<MoodInputModalProps> = ({ isOpen, onClose, onSave, selectedDate }) => {
  const [content, setContent] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [selectedMood, setSelectedMood] = useState<number>(3);
  const [isListening, setIsListening] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setContent('');
      setImages([]);
      setSelectedMood(3);
      setIsSaving(false);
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

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        };
      };
    });
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    if (images.length + files.length > 4) {
      alert("最多只能上传 4 张图片哦");
      return;
    }

    const newImages: string[] = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const compressed = await compressImage(files[i]);
        newImages.push(compressed);
      } catch (e) {
        console.error("Image processing failed", e);
      }
    }
    setImages(prev => [...prev, ...newImages]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!content.trim() && images.length === 0) return;

    setIsSaving(true);

    // Call Gemini AI for mood analysis and empathetic response
    let aiComment = '';
    if (content.trim()) {
      const analysis = await analyzeMoodEntry(content);
      if (analysis) {
        aiComment = analysis.comment;
      }
    }

    const selectedMoodData = MOOD_OPTIONS.find(m => m.score === selectedMood) || MOOD_OPTIONS[2];
    
    const newEntry: MoodEntry = {
      id: crypto.randomUUID(),
      date: selectedDate ? selectedDate.toISOString() : new Date().toISOString(),
      content,
      moodScore: selectedMood,
      emoji: selectedMoodData.emoji,
      aiComment,
      images: images,
      createdAt: Date.now()
    };

    onSave(newEntry);
    onClose();
    setIsSaving(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden transform transition-all flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center shrink-0">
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
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {/* Mood Selector */}
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-3 text-center">
              此时此刻的心情如何？
            </label>
            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
              {MOOD_OPTIONS.map((option) => (
                <button
                  key={option.score}
                  onClick={() => setSelectedMood(option.score)}
                  className={`flex flex-col items-center gap-1 transition-all duration-200 transform ${
                    selectedMood === option.score 
                      ? 'scale-125 opacity-100' 
                      : 'scale-100 opacity-40 hover:opacity-70'
                  }`}
                >
                  <span className="text-3xl">{option.emoji}</span>
                  <span className={`text-[10px] font-medium ${selectedMood === option.score ? 'text-indigo-600' : 'text-gray-400'}`}>
                    {option.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              写下点什么吧...
            </label>
            <div className="relative">
              <textarea
                className="w-full h-40 p-4 text-gray-700 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none bg-gray-50"
                placeholder="这一刻的想法，或者上传一张照片..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              ></textarea>
              
              <div className="absolute bottom-3 right-3 flex gap-2">
                 <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 bg-white text-gray-500 hover:text-indigo-600 border border-gray-100 rounded-full shadow-md transition-all"
                  title="添加图片"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  multiple 
                  onChange={handleImageUpload}
                />

                <button
                  onClick={toggleListening}
                  className={`p-3 rounded-full shadow-md transition-all ${
                    isListening 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : 'bg-white text-gray-500 hover:text-indigo-600 border border-gray-100'
                  }`}
                  title="语音输入"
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
          </div>

          {/* Image Previews */}
          {images.length > 0 && (
            <div className="flex gap-3 mb-4 overflow-x-auto pb-2 px-1">
              {images.map((img, index) => (
                <div key={index} className="relative w-20 h-20 shrink-0">
                  <img src={img} alt="Preview" className="w-full h-full object-cover rounded-lg shadow-sm border border-gray-100" />
                  <button 
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow-sm"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div className="flex flex-col gap-2">
            <button
              onClick={handleSave}
              disabled={isSaving || (!content.trim() && images.length === 0)}
              className={`w-full py-3 rounded-xl text-white font-semibold shadow-lg transition-all flex items-center justify-center gap-2 ${
                isSaving || (!content.trim() && images.length === 0)
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transform hover:-translate-y-0.5'
              }`}
            >
              {isSaving ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  AI 正在倾听...
                </>
              ) : (
                <><span>💾</span> 保存心情日记</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoodInputModal;
