import React, { useState, useRef } from 'react';
import { FileText, Upload, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { SectionType, SECTION_CONFIG, FileItem } from '../types';
import { uploadFileToDrive } from '../services/api';

interface PaperSectionProps {
  sectionKey: SectionType;
}

const PaperSection: React.FC<PaperSectionProps> = ({ sectionKey }) => {
  const config = SECTION_CONFIG[sectionKey];
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isGlobalUploading, setIsGlobalUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
    }
    // Reset input to allow selecting same files again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const addFiles = (newFiles: File[]) => {
    const fileItems: FileItem[] = newFiles.map(f => ({
      id: Math.random().toString(36).substring(7),
      file: f,
      status: 'pending',
      progress: 0
    }));
    setFiles(prev => [...prev, ...fileItems]);
  };

  const removeFile = (id: string) => {
    if (isGlobalUploading) return;
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const startUpload = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending' || f.status === 'error');
    if (pendingFiles.length === 0) return;

    setIsGlobalUploading(true);

    // Process sequentially to avoid overwhelming the GAS execution limit
    for (const item of pendingFiles) {
      // Update status to uploading
      setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'uploading', progress: 10 } : f));

      const result = await uploadFileToDrive(item.file, sectionKey, (progress) => {
        setFiles(prev => prev.map(f => f.id === item.id ? { ...f, progress } : f));
      });

      if (result.status === 'success') {
        setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'success', progress: 100 } : f));
      } else {
        setFiles(prev => prev.map(f => f.id === item.id ? { ...f, status: 'error', progress: 0 } : f));
      }
    }

    setIsGlobalUploading(false);
  };

  const pendingCount = files.filter(f => f.status === 'pending' || f.status === 'error').length;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 flex flex-col h-full border border-gray-100 dark:border-slate-700">
      <div className="flex justify-between items-center mb-4">
        <h2 className={`text-lg font-bold flex items-center gap-2 dark:text-gray-100`}>
          <FileText className={`w-5 h-5 ${config.iconColor}`} />
          {config.title}
        </h2>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${config.color}`}>
          Paper {sectionKey.replace('paper', '')}
        </span>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isGlobalUploading && fileInputRef.current?.click()}
        className={`
          flex-1 min-h-[140px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 group
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
            : 'border-gray-300 dark:border-slate-600 hover:border-indigo-400 hover:bg-gray-50 dark:hover:bg-slate-700/50'}
        `}
      >
        <input 
          type="file" 
          multiple 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileSelect}
          disabled={isGlobalUploading}
        />
        
        <div className="p-4 text-center">
          <Upload className={`w-10 h-10 mx-auto mb-3 transition-colors ${isDragging ? 'text-indigo-600' : 'text-gray-400 group-hover:text-indigo-500'}`} />
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {isDragging ? 'Drop files now' : 'Drop files or click to browse'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Support multiple files
          </p>
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
          {files.map(file => (
            <div key={file.id} className="flex items-center gap-3 bg-gray-50 dark:bg-slate-700/50 p-2 rounded-lg text-sm group relative overflow-hidden">
              {/* Progress Bar Background */}
              {file.status === 'uploading' && (
                <div 
                  className="absolute bottom-0 left-0 h-1 bg-indigo-500 transition-all duration-300"
                  style={{ width: `${file.progress}%` }}
                />
              )}
              
              <div className="flex-shrink-0">
                {file.status === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : file.status === 'error' ? (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                ) : file.status === 'uploading' ? (
                  <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
                ) : (
                  <FileText className="w-5 h-5 text-gray-400" />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-700 dark:text-gray-200 truncate">{file.file.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{formatSize(file.file.size)}</p>
              </div>

              {file.status === 'pending' || file.status === 'error' ? (
                 <button 
                 onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
                 className="p-1 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-full transition-colors text-gray-400 hover:text-red-500"
               >
                 <X className="w-4 h-4" />
               </button>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {/* Action Button */}
      {pendingCount > 0 && (
        <button
          onClick={startUpload}
          disabled={isGlobalUploading}
          className={`
            mt-4 w-full py-2.5 px-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all shadow-md
            ${isGlobalUploading 
              ? 'bg-indigo-400 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-700 active:transform active:scale-95 shadow-indigo-200 dark:shadow-none'}
          `}
        >
          {isGlobalUploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading {files.filter(f => f.status === 'uploading').length}/{pendingCount}...
            </>
          ) : (
            <>
              Upload {pendingCount} File{pendingCount !== 1 ? 's' : ''}
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default PaperSection;