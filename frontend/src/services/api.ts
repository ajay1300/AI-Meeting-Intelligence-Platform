import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Meeting {
  id: string;
  title: string | null;
  filename: string;
  status: string;
  created_at: string;
  updated_at: string;
  sentiment_label: string | null;
  topics_csv: string | null;
  duration_sec: number | null;
}

export interface TranscriptSegment {
  id: number;
  start: number;
  end: number;
  speaker: string | null;
  text: string;
}

export interface ActionItem {
  id: number;
  text: string;
  assignee: string | null;
  due_date: string | null;
  status: string;
}

export interface Decision {
  id: number;
  text: string;
}

export interface TopicTag {
  id: number;
  tag: string;
}

export interface MeetingDetail extends Meeting {
  transcript_text: string | null;
  summary_text: string | null;
  segments: TranscriptSegment[];
  action_items: ActionItem[];
  decisions: Decision[];
  topics: TopicTag[];
}

export interface SearchResult {
  id: string;
  text: string;
  score: number | null;
  metadata: {
    meeting_id: string;
    start?: number;
    end?: number;
    type: string;
  };
}

export const uploadMeeting = async (file: File): Promise<{ id: string; status: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const listMeetings = async (): Promise<Meeting[]> => {
  const response = await api.get('/meetings/');
  return response.data;
};

export const getMeeting = async (id: string): Promise<MeetingDetail> => {
  const response = await api.get(`/meetings/${id}`);
  return response.data;
};

export const searchMeetings = async (query: string, limit: number = 8): Promise<SearchResult[]> => {
  const response = await api.post('/search/', { q: query, limit });
  return response.data.results;
};

export const healthCheck = async (): Promise<{ ok: boolean }> => {
  const response = await api.get('/health/');
  return response.data;
};

