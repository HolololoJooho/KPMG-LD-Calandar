import React, { useState, useEffect } from 'react';
import { CATEGORIES } from '../constants';
import { TrainingEvent, CategoryType, EventType } from '../types';
import { X, Check, Calendar as CalendarIcon, Briefcase } from 'lucide-react';
import { playClickSound, playSuccessSound } from '../utils/sound';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: Omit<TrainingEvent, 'id'>) => void;
  initialDate?: string;
}

const EventFormModal: React.FC<Props> = ({ isOpen, onClose, onSave, initialDate }) => {
  const [activeTab, setActiveTab] = useState<EventType>('training');
  
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryType>('Audit');
  const [startDate, setStartDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('09:00');
  const [owner, setOwner] = useState('');
  const [method, setMethod] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStartDate(initialDate || new Date().toISOString().split('T')[0]);
      setEndDate(initialDate || new Date().toISOString().split('T')[0]);
    }
  }, [isOpen, initialDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      category: activeTab === 'holiday' ? 'Corporate Event' : category,
      startDate,
      endDate,
      time: activeTab === 'holiday' ? 'All Day' : time,
      owner: activeTab === 'holiday' ? 'HR/Admin' : owner,
      method: activeTab === 'holiday' ? 'N/A' : method,
      type: activeTab
    });
    playSuccessSound();
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setTitle('');
    setOwner('');
    setMethod('');
    setCategory('Audit');
    setActiveTab('training');
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
        
        {/* Header Tabs */}
        <div className="flex border-b border-slate-100 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setActiveTab('training')}
            className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'training' 
                ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' 
                : 'bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Briefcase size={18} />
            교육 일정
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('holiday')}
            className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'holiday' 
                ? 'bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 border-b-2 border-red-600 dark:border-red-400' 
                : 'bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CalendarIcon size={18} />
            휴일 / 법인 행사
          </button>
        </div>

        <div className="p-6 relative">
          <button 
            onClick={() => { playClickSound(); onClose(); }}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X size={24} />
          </button>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            
            {/* Category Selection (Only for Training) */}
            {activeTab === 'training' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">교육 종류 (Category)</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value as CategoryType)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-700 dark:text-slate-200"
                >
                  {CATEGORIES.filter(c => c !== 'Corporate Event').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Title */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {activeTab === 'training' ? '교육명' : '행사/휴일 명칭'}
              </label>
              <input 
                type="text" 
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={activeTab === 'training' ? "예: FY24 회계감사 기초" : "예: 창립기념일"}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
              />
            </div>

            {/* Date Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">시작일</label>
                <input 
                  type="date" 
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">종료일</label>
                <input 
                  type="date" 
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Extra Fields (Only for Training) */}
            {activeTab === 'training' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">시간</label>
                    <input 
                      type="time" 
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
                    />
                  </div>
                   <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">방식</label>
                    <input 
                      type="text" 
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      placeholder="Zoom, 대면 등"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Owner */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">담당자</label>
                  <input 
                    type="text" 
                    required
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    placeholder="예: 김교육 매니저"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
                  />
                </div>
              </>
            )}

            <button 
              type="submit"
              className={`w-full mt-4 py-3 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95 ${
                activeTab === 'training' 
                  ? 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600' 
                  : 'bg-red-500 hover:bg-red-600 dark:bg-red-500 dark:hover:bg-red-600'
              }`}
            >
              <Check size={20} />
              {activeTab === 'training' ? '일정 등록하기' : '휴일/행사 등록하기'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventFormModal;