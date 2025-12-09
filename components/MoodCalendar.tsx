import React, { useMemo, useState } from 'react';
import { MoodEntry } from '../types';

interface MoodCalendarProps {
  entries: MoodEntry[];
  onSelectDate: (date: Date) => void;
}

const DAYS = ['日', '一', '二', '三', '四', '五', '六'];

const getMoodColor = (score: number) => {
  switch (score) {
    case 1: return 'bg-red-400 text-white';
    case 2: return 'bg-orange-400 text-white';
    case 3: return 'bg-yellow-400 text-white';
    case 4: return 'bg-lime-400 text-white';
    case 5: return 'bg-green-500 text-white';
    default: return 'bg-gray-100 text-gray-400';
  }
};

const MoodCalendar: React.FC<MoodCalendarProps> = ({ entries, onSelectDate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  // Create a map of date string (YYYY-MM-DD) to entry for O(1) lookup
  const entriesMap = useMemo(() => {
    const map = new Map<string, MoodEntry>();
    entries.forEach(entry => {
      // Store by local date string
      const dateKey = new Date(entry.date).toDateString(); 
      // If multiple entries, keep the latest one for display or average? 
      // Let's keep latest for simplicity
      map.set(dateKey, entry);
    });
    return map;
  }, [entries]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const calendarDays = [];
  // Empty slots for days before the 1st
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(<div key={`empty-${i}`} className="h-14 md:h-20" />);
  }

  // Days of the month
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dateKey = date.toDateString();
    const entry = entriesMap.get(dateKey);
    const isToday = new Date().toDateString() === dateKey;

    calendarDays.push(
      <div
        key={d}
        onClick={() => onSelectDate(date)}
        className={`
          relative h-14 md:h-20 border border-gray-50 rounded-lg cursor-pointer transition-transform hover:scale-105
          flex flex-col items-center justify-center
          ${entry ? getMoodColor(entry.moodScore) : 'bg-white hover:bg-gray-50'}
          ${isToday && !entry ? 'ring-2 ring-indigo-400' : ''}
        `}
      >
        <span className={`text-sm font-semibold ${entry ? 'text-white' : 'text-gray-700'}`}>{d}</span>
        {entry && <span className="text-xl md:text-2xl mt-1">{entry.emoji}</span>}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <button onClick={handlePrevMonth} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </button>
        <h2 className="text-xl font-bold text-gray-800">
          {year}年 {month + 1}月
        </h2>
        <button onClick={handleNextMonth} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center mb-2">
        {DAYS.map(day => (
          <div key={day} className="text-xs font-medium text-gray-400 uppercase">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {calendarDays}
      </div>
    </div>
  );
};

export default MoodCalendar;
