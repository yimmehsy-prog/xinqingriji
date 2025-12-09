import React, { useState, useEffect } from 'react';
import MoodCalendar from './components/MoodCalendar';
import MoodInputModal from './components/MoodInputModal';
import EntryList from './components/EntryList';
import { MoodEntry, ViewMode } from './types';

const STORAGE_KEY = 'gemini-mood-tracker-data';

const App: React.FC = () => {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.CALENDAR);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load entries", e);
      }
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const handleSaveEntry = (newEntry: MoodEntry) => {
    setEntries(prev => {
      // If an entry already exists for this date (YYYY-MM-DD), replace it?
      // Or just append. For this simple app, we append, but filter duplicates by exact date string if needed.
      // Let's filter out any existing entry for the same day to allow "re-logging" or just add multiple.
      // Re-logging is better for a "daily" tracker.
      const dateKey = new Date(newEntry.date).toDateString();
      const filtered = prev.filter(e => new Date(e.date).toDateString() !== dateKey);
      return [newEntry, ...filtered];
    });
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    // Check if there is an entry for this date
    const dateKey = date.toDateString();
    const hasEntry = entries.some(e => new Date(e.date).toDateString() === dateKey);
    
    // If we are in calendar mode, selecting a date usually means we want to see details or add entry
    // If entry exists, switch to list to see it (scrolling to it would be advanced, let's just show list)
    // If no entry, open modal to add
    if (hasEntry) {
       // Ideally we scroll to it in list view, but for simplicity let's just toggle view or open modal in "edit" mode
       // Let's open modal to overwrite for now, or just alert.
       // UX decision: Open modal to allow overwrite/update is simple.
       setIsModalOpen(true);
    } else {
       setIsModalOpen(true);
    }
  };

  const openAddModal = () => {
    setSelectedDate(new Date());
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans selection:bg-indigo-100">
      
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white text-sm font-bold shadow-md">
              心
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              心语
            </h1>
          </div>
          
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode(ViewMode.CALENDAR)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${viewMode === ViewMode.CALENDAR ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              日历
            </button>
            <button
              onClick={() => setViewMode(ViewMode.LIST)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${viewMode === ViewMode.LIST ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              列表
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto p-4 pb-24">
        {viewMode === ViewMode.CALENDAR ? (
          <div className="animate-fade-in-up">
            <MoodCalendar entries={entries} onSelectDate={handleDateSelect} />
            <div className="mt-6">
               <h3 className="text-lg font-bold text-gray-800 mb-3 px-1">最近记录</h3>
               {/* Show top 3 recent entries below calendar for quick access */}
               <EntryList entries={entries.slice(0, 3)} />
            </div>
          </div>
        ) : (
          <div className="animate-fade-in-up">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 px-1">心情足迹</h2>
            <EntryList entries={entries} />
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 left-0 right-0 z-20 flex justify-center pointer-events-none">
        <button
          onClick={openAddModal}
          className="pointer-events-auto bg-gradient-to-r from-indigo-600 to-purple-600 text-white w-14 h-14 rounded-full shadow-lg shadow-indigo-300 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 transition-transform group-hover:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <MoodInputModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEntry}
        selectedDate={selectedDate}
      />

    </div>
  );
};

export default App;
