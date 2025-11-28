
import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Plus, Filter, FileText, Moon, Sun, Search, Upload, FileSpreadsheet, Download, GripVertical } from 'lucide-react';
import { TrainingEvent, CategoryType, EventType } from './types';
import { CATEGORY_COLORS, HOLIDAYS, CATEGORIES } from './constants';
import EventFormModal from './components/EventFormModal';
import EventDetailModal from './components/EventDetailModal';
import MiniCalendar from './components/MiniCalendar';
import { playClickSound, playSuccessSound } from './utils/sound';

// Declare XLSX from global scope (added via CDN)
declare const XLSX: any;

const DAYS_OF_WEEK = ['일', '월', '화', '수', '목', '금', '토'];

// Helper to generate date string YYYY-MM-DD in local time
const formatDateKey = (year: number, month: number, day: number) => {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

const App: React.FC = () => {
  // --- State ---
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<TrainingEvent[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<TrainingEvent | null>(null);
  const [selectedDateForAdd, setSelectedDateForAdd] = useState<string>('');
  
  // Filter & Memos
  const [selectedCategories, setSelectedCategories] = useState<Set<CategoryType>>(new Set(CATEGORIES));
  const [memos, setMemos] = useState<Record<string, string>>({});

  // New Features State
  const [darkMode, setDarkMode] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and Drop State
  const [draggedEvent, setDraggedEvent] = useState<{ event: TrainingEvent, type: 'move' | 'resize', initialDate?: string } | null>(null);

  // --- Effects ---
  
  // Dark Mode Toggle
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // --- Calendar Logic ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const currentMonthKey = `${year}-${month}`;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  // Previous Month
  const prevMonthLastDate = new Date(year, month, 0).getDate();
  const prevDays = Array.from({ length: firstDayOfMonth }, (_, i) => prevMonthLastDate - firstDayOfMonth + i + 1);

  // Current Month
  const currentDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Next Month
  const totalSlots = prevDays.length + currentDays.length;
  const nextDaysCount = totalSlots % 7 === 0 ? 0 : 7 - (totalSlots % 7);
  const nextDays = Array.from({ length: nextDaysCount }, (_, i) => i + 1);

  // --- Handlers ---
  const handlePrevMonth = () => {
    playClickSound();
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    playClickSound();
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDateChange = (newDate: Date) => {
    setCurrentDate(newDate);
  }

  const handleAddEventClick = (day?: number) => {
    if (day) {
        setSelectedDateForAdd(formatDateKey(year, month, day));
    } else {
        setSelectedDateForAdd('');
    }
    playClickSound();
    setIsFormOpen(true);
  };

  const handleSaveEvent = (newEventData: Omit<TrainingEvent, 'id'>) => {
    const newEvent: TrainingEvent = {
      ...newEventData,
      id: crypto.randomUUID(),
    };
    setEvents([...events, newEvent]);
  };

  const updateEvent = (updatedEvent: TrainingEvent) => {
    setEvents(events.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
    setSelectedEvent(null);
  };

  // Filter Handlers
  const toggleCategory = (cat: CategoryType) => {
    playClickSound();
    const next = new Set(selectedCategories);
    if (next.has(cat)) {
      next.delete(cat);
    } else {
      next.add(cat);
    }
    setSelectedCategories(next);
  };

  const toggleAllCategories = () => {
    playClickSound();
    if (selectedCategories.size === CATEGORIES.length) {
      setSelectedCategories(new Set());
    } else {
      setSelectedCategories(new Set(CATEGORIES));
    }
  };

  // Memo Handlers
  const handleMemoChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMemos({
      ...memos,
      [currentMonthKey]: e.target.value
    });
  };

  // Search Logic
  const filteredEvents = searchQuery 
    ? events.filter(e => 
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleSearchResultClick = (event: TrainingEvent) => {
    playClickSound();
    const [y, m] = event.startDate.split('-').map(Number);
    setCurrentDate(new Date(y, m - 1, 1)); // Jump to that month
    setSelectedEvent(event);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  // Excel Upload Logic
  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        // Assume basic mapping
        const newEvents: TrainingEvent[] = data.map((row: any) => ({
          id: crypto.randomUUID(),
          title: row['교육명'] || row['Title'] || 'Untitled',
          category: (row['종류'] || row['Category'] || 'Audit') as CategoryType,
          startDate: row['시작일'] || row['StartDate'] || new Date().toISOString().split('T')[0],
          endDate: row['종료일'] || row['EndDate'] || new Date().toISOString().split('T')[0],
          time: row['시간'] || row['Time'] || 'All Day',
          owner: row['담당자'] || row['Owner'] || 'Unknown',
          method: row['방식'] || row['Method'] || 'Offline',
          type: (row['유형'] || row['Type'] === 'holiday') ? 'holiday' : 'training' as EventType
        }));

        setEvents(prev => [...prev, ...newEvents]);
        playSuccessSound();
        alert(`${newEvents.length}개의 일정이 추가되었습니다.`);
      } catch (error) {
        console.error("Excel parse error", error);
        alert("엑셀 파일 형식이 올바르지 않습니다.");
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = ''; // Reset input
  };

  // Excel Template Download
  const handleDownloadTemplate = () => {
    playClickSound();
    const templateData = [
      { 
        "교육명": "예시: 리더십 교육", 
        "종류": "Leadership or Business", 
        "시작일": "2024-11-25", 
        "종료일": "2024-11-28", 
        "시간": "14:00", 
        "담당자": "홍길동", 
        "방식": "Zoom", 
        "유형": "training" 
      }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "EduSync_일정양식.xlsx");
  };

  // --- Drag & Drop Logic ---
  const handleDragStart = (e: React.DragEvent, event: TrainingEvent, day: number, type: 'move' | 'resize') => {
    e.stopPropagation();
    const dateStr = formatDateKey(year, month, day);
    setDraggedEvent({ event, type, initialDate: dateStr });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify(event)); // Required for some browsers
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Allow dropping
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetDay: number) => {
    e.preventDefault();
    if (!draggedEvent) return;

    const targetDateStr = formatDateKey(year, month, targetDay);
    
    if (draggedEvent.type === 'move') {
        const start = new Date(draggedEvent.event.startDate);
        const end = new Date(draggedEvent.event.endDate);
        const dragStart = new Date(draggedEvent.initialDate!);
        const dropTarget = new Date(targetDateStr);
        
        // Diff in milliseconds
        const diffTime = dropTarget.getTime() - dragStart.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        
        // Apply diff
        start.setDate(start.getDate() + diffDays);
        end.setDate(end.getDate() + diffDays);
        
        const newEvent = {
            ...draggedEvent.event,
            startDate: start.toISOString().split('T')[0],
            endDate: end.toISOString().split('T')[0]
        };
        
        updateEvent(newEvent);
        
    } else if (draggedEvent.type === 'resize') {
        if (targetDateStr < draggedEvent.event.startDate) return; // Cannot resize end before start
        
        const newEvent = {
            ...draggedEvent.event,
            endDate: targetDateStr
        };
        updateEvent(newEvent);
    }
    
    setDraggedEvent(null);
    playSuccessSound();
  };


  // --- Data Accessors ---
  
  // Find static holiday (Fixed solar + Variable lunar)
  const getStaticHoliday = (day: number) => {
    const dateStr = formatDateKey(year, month, day);
    const mm = month + 1;
    
    // 1. Check variable/hardcoded list first
    const found = HOLIDAYS.find(h => h.date === dateStr);
    if (found) return found;

    // 2. Check fixed solar holidays
    if (mm === 1 && day === 1) return { date: dateStr, name: '신정' };
    if (mm === 3 && day === 1) return { date: dateStr, name: '삼일절' };
    if (mm === 5 && day === 5) return { date: dateStr, name: '어린이날' };
    if (mm === 6 && day === 6) return { date: dateStr, name: '현충일' };
    if (mm === 8 && day === 15) return { date: dateStr, name: '광복절' };
    if (mm === 10 && day === 3) return { date: dateStr, name: '개천절' };
    if (mm === 10 && day === 9) return { date: dateStr, name: '한글날' };
    if (mm === 12 && day === 25) return { date: dateStr, name: '성탄절' };

    return undefined;
  };

  // Check if any user-defined holiday/corporate event exists on this date
  const getUserHoliday = (day: number) => {
    // If 'Corporate Event' category is filtered out, do not show user holidays
    if (!selectedCategories.has('Corporate Event')) return undefined;

    const dateStr = formatDateKey(year, month, day);
    return events.find(e => e.type === 'holiday' && dateStr >= e.startDate && dateStr <= e.endDate);
  };

  // Get active TRAINING events for a specific day (Holidays are handled separately)
  const getActiveTrainingEventsForDay = (day: number) => {
    const dateStr = formatDateKey(year, month, day);
    
    // Filter events that cover this day AND are of type 'training'
    // AND belong to a selected category
    const activeEvents = events.filter(e => 
      e.type === 'training' && 
      selectedCategories.has(e.category) &&
      dateStr >= e.startDate && 
      dateStr <= e.endDate
    );
    
    // Sort logic to keep ribbons consistent
    return activeEvents.sort((a, b) => {
      if (a.startDate !== b.startDate) return a.startDate.localeCompare(b.startDate);
      // Rough duration check
      const durA = new Date(a.endDate).getTime() - new Date(a.startDate).getTime();
      const durB = new Date(b.endDate).getTime() - new Date(b.startDate).getTime();
      if (durA !== durB) return durB - durA; // Longer events on top
      return a.id.localeCompare(b.id);
    });
  };

  const getRibbonStyle = (event: TrainingEvent, day: number) => {
    const dateStr = formatDateKey(year, month, day);
    const isStart = dateStr === event.startDate;
    const isEnd = dateStr === event.endDate;
    
    let baseClass = CATEGORY_COLORS[event.category];
    let shapeClass = '';
    let marginClass = '';

    if (isStart && isEnd) {
      // Single day
      shapeClass = 'rounded-md';
      marginClass = 'mx-1';
    } else if (isStart) {
      // Start of multi-day
      shapeClass = 'rounded-l-md';
      marginClass = 'ml-1 mr-0';
    } else if (isEnd) {
      // End of multi-day
      shapeClass = 'rounded-r-md';
      marginClass = 'mr-1 ml-0';
    } else {
      // Middle of multi-day
      shapeClass = 'rounded-none';
      marginClass = 'mx-0'; // Touch edges
    }

    return `${baseClass} ${shapeClass} ${marginClass}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center py-8 px-4 font-sans transition-colors duration-200">
      {/* Header */}
      <header className="w-full max-w-7xl flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            EduSync <span className="text-blue-600 dark:text-blue-400">Calendar</span>
          </h1>
          <span className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 text-xs font-semibold px-2 py-1 rounded">Team Education</span>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Search Toggle */}
          <div className="relative">
            <button 
                onClick={() => { playClickSound(); setIsSearchOpen(!isSearchOpen); }}
                className={`p-2.5 rounded-full transition-colors ${isSearchOpen ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700'}`}
            >
                <Search size={20} />
            </button>
            
            {/* Search Dropdown */}
            {isSearchOpen && (
                <div className="absolute top-12 right-0 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 z-50 p-4">
                    <input 
                        autoFocus
                        type="text" 
                        placeholder="교육명, 담당자 검색..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-lg border-none outline-none text-slate-800 dark:text-white text-sm mb-2"
                    />
                    <div className="max-h-60 overflow-y-auto space-y-2">
                        {searchQuery && filteredEvents.length === 0 && (
                            <p className="text-xs text-slate-400 text-center py-2">검색 결과가 없습니다.</p>
                        )}
                        {filteredEvents.map(event => (
                            <div 
                                key={event.id}
                                onClick={() => handleSearchResultClick(event)}
                                className="p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer flex flex-col gap-1 border-b border-slate-50 dark:border-slate-700 last:border-0"
                            >
                                <div className="flex justify-between items-start">
                                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{event.title}</span>
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${CATEGORY_COLORS[event.category].split(' ')[0]} ${CATEGORY_COLORS[event.category].split(' ')[1]}`}>
                                        {event.category}
                                    </span>
                                </div>
                                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                                    <span>{event.startDate}</span>
                                    <span>{event.owner}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <button 
            onClick={() => { playClickSound(); setDarkMode(!darkMode); }}
            className="p-2.5 bg-white dark:bg-slate-800 text-slate-600 dark:text-yellow-400 rounded-full shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Template Download */}
          <button 
            onClick={handleDownloadTemplate}
            className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full shadow-sm hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
            title="엑셀 양식 다운로드"
          >
            <Download size={20} />
          </button>

          {/* Excel Upload */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleExcelUpload} 
            className="hidden" 
            accept=".xlsx, .xls"
          />
          <button 
            onClick={() => { playClickSound(); fileInputRef.current?.click(); }}
            className="p-2.5 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full shadow-sm hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
            title="엑셀 일괄 업로드"
          >
            <FileSpreadsheet size={20} />
          </button>

          <button 
            onClick={() => handleAddEventClick()}
            className="flex items-center gap-2 bg-slate-900 dark:bg-blue-600 hover:bg-slate-700 dark:hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl shadow-lg transition-all active:scale-95"
          >
            <Plus size={20} />
            <span className="font-medium hidden sm:inline">일정 추가</span>
          </button>
        </div>
      </header>

      {/* Filter Section */}
      <section className="w-full max-w-7xl mb-6">
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
          <div className="flex items-center gap-3 mb-3">
             <Filter size={18} className="text-slate-400 dark:text-slate-500" />
             <span className="text-sm font-bold text-slate-600 dark:text-slate-300">카테고리 필터</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={toggleAllCategories}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                selectedCategories.size === CATEGORIES.length 
                ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 border-slate-800 dark:border-slate-200' 
                : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              All
            </button>
            {CATEGORIES.map(cat => {
              const isActive = selectedCategories.has(cat);
              const activeColorClass = CATEGORY_COLORS[cat]; 
              
              return (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                    isActive 
                      ? activeColorClass 
                      : 'bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-700 opacity-60 hover:opacity-100'
                  }`}
                >
                  {cat === 'Corporate Event' ? '법인 행사' : cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content: Calendar + Sidebar */}
      <div className="flex flex-col lg:flex-row gap-6 w-full max-w-7xl">
        
        {/* Left: Calendar Container */}
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-700 transition-colors">
          
          {/* Calendar Controls */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800">
            <div className="flex items-center gap-4">
              <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
                <ChevronLeft className="text-slate-600 dark:text-slate-300" />
              </button>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white w-40 text-center">
                {year}년 {month + 1}월
              </h2>
              <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
                <ChevronRight className="text-slate-600 dark:text-slate-300" />
              </button>
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400 hidden sm:block">
              * 드래그하여 일정 이동 / 끝을 잡아 길이 조정
            </div>
          </div>

          {/* Days Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
            {DAYS_OF_WEEK.map((day, idx) => (
              <div 
                key={day} 
                className={`py-3 text-center text-sm font-semibold ${idx === 0 ? 'text-red-500 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'}`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 auto-rows-[minmax(120px,auto)] bg-slate-200 dark:bg-slate-700 gap-[1px]">
            
            {/* Previous Month Days */}
            {prevDays.map(day => (
              <div key={`prev-${day}`} className="bg-slate-50/50 dark:bg-slate-800/50 p-2 text-slate-300 dark:text-slate-600 pointer-events-none">
                <span className="text-sm font-medium">{day}</span>
              </div>
            ))}

            {/* Current Month Days */}
            {currentDays.map(day => {
              const dateStr = formatDateKey(year, month, day);
              const activeTrainingEvents = getActiveTrainingEventsForDay(day);
              const staticHoliday = getStaticHoliday(day);
              const userHoliday = getUserHoliday(day);
              
              const isSunday = new Date(year, month, day).getDay() === 0;
              const isToday = 
                new Date().getDate() === day && 
                new Date().getMonth() === month && 
                new Date().getFullYear() === year;

              // Red Day condition
              const isRedDay = isSunday || !!staticHoliday || !!userHoliday;

              return (
                <div 
                  key={`curr-${day}`} 
                  onClick={() => handleAddEventClick(day)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, day)}
                  className={`bg-white dark:bg-slate-800 min-h-[120px] pb-2 transition-colors cursor-pointer relative group flex flex-col`}
                >
                  {/* Date Header */}
                  <div className="flex justify-between items-start p-2 pointer-events-none">
                    <div className="flex flex-col items-start w-full">
                      <span className={`
                        text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full
                        ${isToday ? 'bg-blue-600 text-white' : isRedDay ? 'text-red-500 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'}
                      `}>
                        {day}
                      </span>
                      {(staticHoliday || userHoliday) && (
                        <span className="text-xs text-red-500 dark:text-red-400 font-medium leading-tight mt-0.5 ml-1 truncate w-full pr-2">
                          {staticHoliday ? staticHoliday.name : userHoliday?.title}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Events (Ribbons) */}
                  <div className="flex flex-col gap-[2px] mt-1 relative z-10">
                    {activeTrainingEvents.map(event => {
                      const ribbonStyle = getRibbonStyle(event, day);
                      const isStart = dateStr === event.startDate;
                      const isEnd = dateStr === event.endDate;
                      
                      return (
                        <div 
                          key={event.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, event, day, 'move')}
                          onClick={(e) => {
                            e.stopPropagation();
                            playClickSound();
                            setSelectedEvent(event);
                          }}
                          className={`
                            h-6 text-[11px] leading-6 px-2 truncate shadow-sm hover:brightness-95 transition-all
                            cursor-move select-none relative group/ribbon
                            ${ribbonStyle}
                          `}
                        >
                          {(isStart || new Date(year, month, day).getDay() === 0) && (
                            <span className="font-medium pointer-events-none">
                              {event.title}
                            </span>
                          )}
                          {!isStart && new Date(year, month, day).getDay() !== 0 && (
                            <span className="pointer-events-none">&nbsp;</span>
                          )}

                          {/* Resize Handle (Only at the very end of the event) */}
                          {isEnd && (
                              <div 
                                draggable
                                onDragStart={(e) => handleDragStart(e, event, day, 'resize')}
                                onClick={(e) => e.stopPropagation()}
                                className="absolute top-0 right-0 h-full w-2.5 cursor-ew-resize opacity-0 group-hover/ribbon:opacity-100 hover:bg-black/20 dark:hover:bg-white/20 flex items-center justify-center transition-opacity"
                                title="길이 조정"
                              >
                                <div className="w-0.5 h-3 bg-current opacity-50"></div>
                              </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Hover Plus Icon */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <div className="bg-blue-100 dark:bg-blue-900 p-1 rounded-full text-blue-600 dark:text-blue-300">
                          <Plus size={14} />
                      </div>
                  </div>
                </div>
              );
            })}

            {/* Next Month Days */}
            {nextDays.map(day => (
              <div key={`next-${day}`} className="bg-slate-50/50 dark:bg-slate-800/50 p-2 text-slate-300 dark:text-slate-600 pointer-events-none">
                <span className="text-sm font-medium">{day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Sidebar */}
        <div className="w-full lg:w-80 flex flex-col gap-4">
          
          {/* Mini Calendar Navigation */}
          <MiniCalendar 
            currentDate={currentDate} 
            onDateChange={handleDateChange} 
          />

          {/* Memo Box */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl p-6 border border-slate-200 dark:border-slate-700 flex-1 flex flex-col transition-colors min-h-[400px]">
            <div className="flex items-center gap-2 mb-4 text-slate-700 dark:text-slate-200">
              <FileText className="text-blue-500 dark:text-blue-400" />
              <h3 className="font-bold text-lg">{month + 1}월 메모</h3>
            </div>
            <textarea
              value={memos[currentMonthKey] || ''}
              onChange={handleMemoChange}
              placeholder={`${month + 1}월의 주요 사항을 기록하세요.\n예: 25일 전체 회식\n30일 월말 보고서 제출`}
              className="w-full flex-1 p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-xl border border-yellow-200 dark:border-yellow-700/30 text-slate-700 dark:text-slate-300 leading-relaxed resize-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none text-sm"
            />
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 text-center">
              메모는 월별로 자동 저장됩니다.
            </p>
          </div>
        </div>

      </div>

      {/* Modals */}
      <EventFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSave={handleSaveEvent}
        initialDate={selectedDateForAdd}
      />

      <EventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onDelete={handleDeleteEvent}
      />
    </div>
  );
};

export default App;
