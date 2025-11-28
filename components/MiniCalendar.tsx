
import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { playClickSound } from '../utils/sound';

interface Props {
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

const DAYS_OF_WEEK = ['일', '월', '화', '수', '목', '금', '토'];

const MiniCalendar: React.FC<Props> = ({ currentDate, onDateChange }) => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  // Generate calendar grid array
  const days = [];
  // Empty slots for previous month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null);
  }
  // Days of current month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const handlePrevYear = () => {
    playClickSound();
    onDateChange(new Date(year - 1, month, 1));
  };

  const handleNextYear = () => {
    playClickSound();
    onDateChange(new Date(year + 1, month, 1));
  };

  const handlePrevMonth = () => {
    playClickSound();
    onDateChange(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    playClickSound();
    onDateChange(new Date(year, month + 1, 1));
  };

  const handleDateClick = (day: number) => {
    playClickSound();
    onDateChange(new Date(year, month, day));
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 p-4 w-full transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-1">
            <button onClick={handlePrevYear} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-500 dark:text-slate-400 transition-colors" title="1년 전">
                <ChevronsLeft size={16} />
            </button>
            <button onClick={handlePrevMonth} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-500 dark:text-slate-400 transition-colors" title="이전 달">
                <ChevronLeft size={16} />
            </button>
        </div>
        
        <span className="text-sm font-bold text-slate-800 dark:text-white">
          {year}. {String(month + 1).padStart(2, '0')}
        </span>

        <div className="flex gap-1">
            <button onClick={handleNextMonth} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-500 dark:text-slate-400 transition-colors" title="다음 달">
                <ChevronRight size={16} />
            </button>
            <button onClick={handleNextYear} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-500 dark:text-slate-400 transition-colors" title="1년 후">
                <ChevronsRight size={16} />
            </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {DAYS_OF_WEEK.map((day, idx) => (
          <div key={day} className={`text-[10px] font-bold mb-2 ${idx === 0 ? 'text-red-500' : 'text-slate-400 dark:text-slate-500'}`}>
            {day}
          </div>
        ))}
        
        {days.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />;
          
          const isSelected = day === currentDate.getDate();
          const isToday = 
            new Date().getFullYear() === year && 
            new Date().getMonth() === month && 
            new Date().getDate() === day;

          return (
            <button
              key={day}
              onClick={() => handleDateClick(day)}
              className={`
                h-7 w-7 mx-auto flex items-center justify-center rounded-full text-xs transition-all
                ${isSelected 
                  ? 'bg-blue-600 text-white font-bold shadow-md' 
                  : isToday 
                    ? 'border border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }
              `}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MiniCalendar;
