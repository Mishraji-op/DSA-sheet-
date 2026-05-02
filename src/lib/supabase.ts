import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Subcategory = 'Easy' | 'Medium' | 'Hard' | 'Expert';
export type ProgressStatus = 'done' | 'revision' | null;

export interface Topic {
  id: string;
  name: string;
  icon: string;
  order_index: number;
}

export interface Problem {
  id: string;
  topic_id: string;
  title: string;
  difficulty: Difficulty;
  subcategory: Subcategory;
  insight: string | null;
  youtube_url: string | null;
  notes_url: string | null;
  practice_url?: string | null;
  order_index: number;
}

export interface UserProgress {
  id: string;
  user_id: string;
  problem_id: string;
  status: ProgressStatus;
  note: string;
  starred: boolean;
  updated_at: string;
}
