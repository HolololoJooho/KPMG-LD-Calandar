export type CategoryType = 
  | 'Audit' 
  | 'Tax' 
  | 'Deal Advisory' 
  | 'CS' 
  | 'Leadership or Business' 
  | 'Compliance' 
  | 'On-boarding'
  | 'Corporate Event'; // Added for corporate events

export type EventType = 'training' | 'holiday';

export interface TrainingEvent {
  id: string;
  title: string; // 교육명
  category: CategoryType; // 교육 종류
  startDate: string; // 시작일 (YYYY-MM-DD)
  endDate: string; // 종료일 (YYYY-MM-DD)
  time: string; // 시간
  owner: string; // 담당자
  method: string; // 방식 (Zoom, Offline 등)
  type: EventType; // 교육 vs 휴일/행사
}

export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
  isCustom?: boolean; // 법인 휴일/행사 여부
}