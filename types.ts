export interface FileItem {
  id: string;
  file: File;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
}

export interface UploadResponse {
  status: 'success' | 'error';
  message: string;
  url?: string;
}

export interface MessengerPayload {
  message: string;
  senderName: string;
  timestamp: string;
}

export interface ClipboardItem {
  code: string;
  content: string;
  createdAt: number;
}

export type SectionType = 'paper1' | 'paper2' | 'paper3' | 'paper4' | 'paper5';

export const SECTION_CONFIG: Record<SectionType, { title: string; color: string; iconColor: string }> = {
  paper1: { title: 'Algorithms', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300', iconColor: 'text-blue-600 dark:text-blue-400' },
  paper2: { title: 'DBMS', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300', iconColor: 'text-green-600 dark:text-green-400' },
  paper3: { title: 'Compiler Design', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300', iconColor: 'text-purple-600 dark:text-purple-400' },
  paper4: { title: 'HPC', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300', iconColor: 'text-orange-600 dark:text-orange-400' },
  paper5: { title: 'Practical', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300', iconColor: 'text-red-600 dark:text-red-400' },
};