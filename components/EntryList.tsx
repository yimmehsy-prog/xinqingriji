
import React from 'react';
import { MoodEntry } from '../types';

interface EntryListProps {
  entries: MoodEntry[];
}

const EntryList: React.FC<EntryListProps> = ({ entries }) => {
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (sortedEntries.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="text-6xl mb-4">🍃</div>
        <h3 className="text-xl font-medium text-gray-600">还没有日记</h3>
        <p className="text-gray-400 mt-2">点击下方的 "+" 按钮记录您的第一份心情吧。</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20">
      {sortedEntries.map((entry) => (
        <div key={entry.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 transition-all hover:shadow-md">
          <div className="flex justify-between items-start mb-3">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-inner
                ${entry.moodScore >= 4 ? 'bg-green-100' : entry.moodScore === 3 ? 'bg-yellow-100' : 'bg-orange-100'}`}
              >
                {entry.emoji}
              </div>
              <div>
                <div className="font-semibold text-gray-800">
                  {new Date(entry.date).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}
                </div>
                <div className="text-xs text-gray-400">
                  {new Date(entry.date).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
            {/* Mood Score Indicator */}
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                 <div 
                   key={s} 
                   className={`w-2 h-2 rounded-full ${s <= entry.moodScore ? 
                      (entry.moodScore >= 4 ? 'bg-green-400' : entry.moodScore >= 3 ? 'bg-yellow-400' : 'bg-red-400') 
                      : 'bg-gray-200'}`}
                 />
              ))}
            </div>
          </div>
          
          <div className="text-gray-700 leading-relaxed mb-4 whitespace-pre-wrap text-sm md:text-base pl-2 border-l-4 border-indigo-100">
            {entry.content}
          </div>

          {/* Image Gallery */}
          {entry.images && entry.images.length > 0 && (
            <div className={`grid gap-2 mb-4 ${entry.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {entry.images.map((img, idx) => (
                <div key={idx} className="relative overflow-hidden rounded-xl bg-gray-100 aspect-square">
                   <img 
                      src={img} 
                      alt={`Mood attachment ${idx}`} 
                      className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500" 
                      loading="lazy"
                   />
                </div>
              ))}
            </div>
          )}

          {entry.aiComment && (
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-4 text-sm text-indigo-800 flex gap-3 items-start">
               <span className="text-lg">🤖</span>
               <div className="flex-1">
                 <span className="font-semibold text-indigo-900 block mb-1 text-xs uppercase tracking-wide">Gemini 暖心回应</span>
                 {entry.aiComment}
               </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default EntryList;
