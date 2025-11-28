import React from 'react';
import { TrainingEvent } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { X, Trash2, Calendar, Clock, User, Monitor } from 'lucide-react';
import { playClickSound, playDeleteSound } from '../utils/sound';

interface Props {
  event: TrainingEvent | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}

const EventDetailModal: React.FC<Props> = ({ event, onClose, onDelete }) => {
  if (!event) return null;

  const handleDelete = () => {
    if (confirm('정말로 이 일정을 삭제하시겠습니까?')) {
      playDeleteSound();
      onDelete(event.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 relative">
        <button 
          onClick={() => { playClickSound(); onClose(); }}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
        >
          <X size={24} />
        </button>

        <div className="mb-4">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${CATEGORY_COLORS[event.category]}`}>
            {event.category}
          </span>
        </div>

        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{event.title}</h2>
        
        <div className="space-y-4 mt-6">
          <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
            <Calendar className="w-5 h-5 mt-0.5 text-blue-500 dark:text-blue-400" />
            <div>
              <p className="font-medium text-slate-900 dark:text-white">날짜</p>
              <p className="text-sm">{event.startDate} ~ {event.endDate}</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
            <Clock className="w-5 h-5 mt-0.5 text-blue-500 dark:text-blue-400" />
            <div>
              <p className="font-medium text-slate-900 dark:text-white">시간</p>
              <p className="text-sm">{event.time}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
            <User className="w-5 h-5 mt-0.5 text-blue-500 dark:text-blue-400" />
            <div>
              <p className="font-medium text-slate-900 dark:text-white">담당자</p>
              <p className="text-sm">{event.owner}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
            <Monitor className="w-5 h-5 mt-0.5 text-blue-500 dark:text-blue-400" />
            <div>
              <p className="font-medium text-slate-900 dark:text-white">방식</p>
              <p className="text-sm">{event.method}</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleDelete}
          className="mt-8 w-full py-2 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center gap-2 transition-colors"
        >
          <Trash2 size={18} />
          일정 삭제
        </button>
      </div>
    </div>
  );
};

export default EventDetailModal;