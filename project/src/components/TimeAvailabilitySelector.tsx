import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

interface TimeAvailabilitySelectorProps {
  onTimeChange?: (time: number) => void;
}

const TimeAvailabilitySelector: React.FC<TimeAvailabilitySelectorProps> = ({ onTimeChange }) => {
  const [selectedTime, setSelectedTime] = useState<number>(30);
  const [customInput, setCustomInput] = useState<string>('30');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchTimePreference();
  }, []);

  const fetchTimePreference = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/time-recommendations/time-preference`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const time = data.dailyTimeAvailability || 30;
        setSelectedTime(time);
        setCustomInput(time.toString());
      }
    } catch (error) {
      console.error('Error fetching time preference:', error);
    }
  };

  const handleCustomTimeChange = (value: string) => {
    setCustomInput(value);
    const numValue = parseInt(value);
    
    if (!isNaN(numValue) && numValue > 0 && numValue <= 300) {
      setSelectedTime(numValue);
      setSaved(false);
    }
  };

  const handleCustomTimeBlur = async () => {
    const numValue = parseInt(customInput);
    
    if (!isNaN(numValue) && numValue > 0 && numValue <= 300) {
      setSelectedTime(numValue);
      await savePreference(numValue);
      
      if (onTimeChange) {
        onTimeChange(numValue);
      }
    } else {
      // Reset to current selected time if invalid
      setCustomInput(selectedTime.toString());
    }
  };

  const savePreference = async (time: number) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/time-recommendations/time-preference`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          dailyTimeAvailability: time,
          preferredLearningTime: 'anytime'
        })
      });

      if (response.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (error) {
      console.error('Error saving time preference:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeDescription = (minutes: number): string => {
    if (minutes <= 10) return 'Quick burst';
    if (minutes <= 20) return 'Micro-lesson';
    if (minutes <= 40) return 'Focused session';
    if (minutes <= 60) return 'Deep dive';
    if (minutes <= 90) return 'Power hour';
    return 'Marathon session';
  };

  const getTimeIcon = (minutes: number): string => {
    if (minutes <= 10) return '⚡';
    if (minutes <= 20) return '🎯';
    if (minutes <= 40) return '📚';
    if (minutes <= 60) return '🚀';
    if (minutes <= 90) return '💪';
    return '🏆';
  };

  return (
    <div className="h-full flex flex-col">
      <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl blur opacity-50"></div>
            <div className="relative p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Your Learning Time</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Set your available time</p>
          </div>
        </div>

        {/* Custom Time Input */}
        <div className="flex-1 flex flex-col">
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Available time (minutes)
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="300"
                value={customInput}
                onChange={(e) => handleCustomTimeChange(e.target.value)}
                onBlur={handleCustomTimeBlur}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleCustomTimeBlur();
                  }
                }}
                disabled={loading}
                className="w-full px-6 py-4 text-3xl font-bold text-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 border-2 border-blue-300 dark:border-blue-700 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/50 dark:focus:ring-blue-400/50 focus:border-blue-500 dark:focus:border-blue-400 text-gray-900 dark:text-white transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="30"
              />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-500 dark:text-gray-400 pointer-events-none">
                min
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>Min: 1 minute</span>
              <span>Max: 300 minutes</span>
            </div>
          </div>

          {/* Save Confirmation */}
          {saved && (
            <div className="mb-6 p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-300 dark:border-green-700 rounded-xl flex items-center gap-2 animate-fade-in">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-sm text-green-700 dark:text-green-400 font-semibold">Saved successfully!</span>
            </div>
          )}

          {/* Current Selection Display */}
          <div className="mt-auto p-5 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-100 font-medium mb-1">Today's session</p>
                <p className="text-3xl font-bold text-white mb-1">
                  {selectedTime} minutes
                </p>
                <p className="text-xs text-blue-100">
                  {getTimeDescription(selectedTime)}
                </p>
              </div>
              <div className="text-6xl opacity-90 transform -rotate-12">
                {getTimeIcon(selectedTime)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeAvailabilitySelector;
