export interface SunoTask {
  id: string;
  user_id: string;
  task_id: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'ERROR' | 'COMPLETE';
  type: string;
  param?: any;
  response?: any;
  error_code?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface Song {
  id: string;
  user_id: string;
  suno_task_id?: string;
  suno_audio_id?: string;
  title?: string;
  cover_url?: string;
  audio_url?: string;
  audio_path?: string; // Storage path for proxy access
  duration_seconds?: number;
  prompt?: string; // Original user prompt
  generation_params?: any; // All generation parameters
  status: 'PENDING' | 'COMPLETE' | 'FAILED';
  created_at: string;
  updated_at: string;
}

export interface SongGenerationParams {
  prompt: string;
  lyrics?: string;
  title?: string;
  customMode?: boolean;
  instrumental?: boolean;
  negativeTags?: string;
  vocalGender?: 'm' | 'f';
  styleWeight?: number;
  weirdnessConstraint?: number;
}