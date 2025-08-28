import { useState, useEffect } from 'react';
import { Calendar, PlusCircle, TrendingUp, Heart, Smile, Meh, Frown, Angry } from 'lucide-react';
import tailwindcss from '@tailwindcss/vite';

interface JournalEntry {
  id: string;
  date: string;
  mood: number; // 1-5 scale
  notes: string;
  createdAt: string;
}

interface MoodTrend {
  date: string;
  mood: number;
}

const moodEmojis = {
  1: { icon: Angry, color: 'text-red-500', label: 'Terrible' },
  2: { icon: Frown, color: 'text-orange-500', label: 'Bad' },
  3: { icon: Meh, color: 'text-yellow-500', label: 'Okay' },
  4: { icon: Smile, color: 'text-green-500', label: 'Good' },
  5: { icon: Heart, color: 'text-pink-500', label: 'Amazing' }
};

export default function DailyJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState<Partial<JournalEntry>>({
    date: new Date().toISOString().split('T')[0],
    mood: 3,
    notes: ''
  });
  const [view, setView] = useState<'journal' | 'trends'>('journal');
  const [moodTrends, setMoodTrends] = useState<MoodTrend[]>([]);

  // Simulate API calls - in real app these would connect to microservices
  useEffect(() => {
    // Load existing entries
    const savedEntries = localStorage.getItem('journalEntries');
    if (savedEntries) {
      const parsed = JSON.parse(savedEntries);
      setEntries(parsed);
      generateMoodTrends(parsed);
    }
  }, []);

  const generateMoodTrends = (entriesData: JournalEntry[]) => {
    const trends = entriesData
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(entry => ({
        date: entry.date,
        mood: entry.mood
      }));
    setMoodTrends(trends);
  };

  const saveEntry = async () => {
    if (!currentEntry.notes?.trim()) return;

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: currentEntry.date!,
      mood: currentEntry.mood!,
      notes: currentEntry.notes!,
      createdAt: new Date().toISOString()
    };

    const updatedEntries = [...entries.filter(e => e.date !== newEntry.date), newEntry];
    setEntries(updatedEntries);
    localStorage.setItem('journalEntries', JSON.stringify(updatedEntries));
    generateMoodTrends(updatedEntries);

    // Reset form
    setCurrentEntry({
      date: new Date().toISOString().split('T')[0],
      mood: 3,
      notes: ''
    });

    // In real app, this would trigger an event to the analytics microservice
    console.log('Entry saved, triggering analytics event...');
  };

  const getAverageMood = () => {
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, entry) => acc + entry.mood, 0);
    return (sum / entries.length).toFixed(1);
  };

  const getMoodDistribution = () => {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    entries.forEach(entry => {
      distribution[entry.mood as keyof typeof distribution]++;
    });
    return distribution;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Daily Journal</h1>
          <p className="text-gray-600">Track your mood and thoughts every day</p>
        </div>

        {/* Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-md">
            <button
              onClick={() => setView('journal')}
              className={`px-6 py-2 rounded-md flex items-center gap-2 transition-colors ${
                view === 'journal' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Calendar size={20} />
              Journal
            </button>
            <button
              onClick={() => setView('trends')}
              className={`px-6 py-2 rounded-md flex items-center gap-2 transition-colors ${
                view === 'trends' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <TrendingUp size={20} />
              Trends
            </button>
          </div>
        </div>

        {view === 'journal' ? (
          <div className="max-w-4xl mx-auto">
            {/* New Entry Form */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <PlusCircle className="text-blue-500" size={24} />
                New Entry
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={currentEntry.date}
                    onChange={(e) => setCurrentEntry({...currentEntry, date: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">How are you feeling?</label>
                  <div className="flex gap-4 justify-center">
                    {Object.entries(moodEmojis).map(([value, config]) => {
                      const IconComponent = config.icon;
                      return (
                        <button
                          key={value}
                          onClick={() => setCurrentEntry({...currentEntry, mood: parseInt(value)})}
                          className={`p-3 rounded-full transition-all ${
                            currentEntry.mood === parseInt(value)
                              ? 'bg-blue-100 ring-2 ring-blue-500 scale-110'
                              : 'hover:bg-gray-100'
                          }`}
                        >
                          <IconComponent size={32} className={config.color} />
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-center mt-2">
                    <span className="text-sm text-gray-600">
                      {moodEmojis[currentEntry.mood as keyof typeof moodEmojis]?.label}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={currentEntry.notes}
                    onChange={(e) => setCurrentEntry({...currentEntry, notes: e.target.value})}
                    placeholder="How was your day? What are you thinking about?"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-32 resize-none"
                  />
                </div>

                <button
                  onClick={saveEntry}
                  disabled={!currentEntry.notes?.trim()}
                  className="w-full bg-blue-500 text-white py-3 px-6 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Save Entry
                </button>
              </div>
            </div>

            {/* Recent Entries */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold mb-4">Recent Entries</h2>
              {entries.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No entries yet. Start by adding your first journal entry!</p>
              ) : (
                <div className="space-y-4">
                  {entries
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 5)
                    .map((entry) => {
                      const MoodIcon = moodEmojis[entry.mood as keyof typeof moodEmojis].icon;
                      return (
                        <div key={entry.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-gray-800">
                              {new Date(entry.date).toLocaleDateString('en-US', { 
                                weekday: 'long', 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })}
                            </span>
                            <div className="flex items-center gap-2">
                              <MoodIcon 
                                size={20} 
                                className={moodEmojis[entry.mood as keyof typeof moodEmojis].color} 
                              />
                              <span className="text-sm text-gray-600">
                                {moodEmojis[entry.mood as keyof typeof moodEmojis].label}
                              </span>
                            </div>
                          </div>
                          <p className="text-gray-700">{entry.notes}</p>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Trends View */
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Average Mood */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Average Mood</h3>
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-500 mb-2">
                    {getAverageMood()}
                  </div>
                  <p className="text-gray-600">out of 5.0</p>
                </div>
              </div>

              {/* Total Entries */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Total Entries</h3>
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-500 mb-2">
                    {entries.length}
                  </div>
                  <p className="text-gray-600">journal entries</p>
                </div>
              </div>
            </div>

            {/* Mood Distribution */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h3 className="text-lg font-semibold mb-4">Mood Distribution</h3>
              <div className="space-y-3">
                {Object.entries(getMoodDistribution()).map(([mood, count]) => {
                  const MoodIcon = moodEmojis[mood as keyof typeof moodEmojis].icon;
                  const percentage = entries.length > 0 ? (count / entries.length) * 100 : 0;
                  
                  return (
                    <div key={mood} className="flex items-center gap-3">
                      <MoodIcon 
                        size={20} 
                        className={moodEmojis[mood as keyof typeof moodEmojis].color}
                      />
                      <span className="w-16 text-sm">
                        {moodEmojis[mood as keyof typeof moodEmojis].label}
                      </span>
                      <div className="flex-1 bg-gray-200 rounded-full h-4">
                        <div
                          className="bg-blue-500 h-4 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 w-12">
                        {count} ({percentage.toFixed(0)}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Mood Trend */}
            {moodTrends.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Mood Trend</h3>
                <div className="h-64 flex items-end justify-center gap-2">
                  {moodTrends.slice(-14).map((trend, index) => (
                    <div key={index} className="flex flex-col items-center">
                      <div
                        className="bg-blue-500 rounded-t min-w-[20px] transition-all duration-300 hover:bg-blue-600"
                        style={{ height: `${(trend.mood / 5) * 100}%` }}
                      />
                      <span className="text-xs text-gray-600 mt-1 transform -rotate-45 origin-top">
                        {new Date(trend.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}