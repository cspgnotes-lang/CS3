import { MessengerPayload, UploadResponse } from '../types';

const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyK6IlORkucZG3RJQInZIumSCoffV6N4ZoPjix2se85o9raXDTlmIFnds3L0SHyFqkbaw/exec";

// Helper to convert file to base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/png;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};

export const uploadFileToDrive = async (
  file: File, 
  section: string, 
  onProgress?: (progress: number) => void
): Promise<UploadResponse> => {
  try {
    const base64Data = await fileToBase64(file);
    
    // Simulate progress since fetch doesn't support upload progress out of the box
    // for simple POST requests without XHR or Streams in this context
    if(onProgress) {
        let p = 0;
        const interval = setInterval(() => {
            p += 10;
            if(p > 90) clearInterval(interval);
            onProgress(Math.min(p, 90));
        }, 200);
        
        // Cleanup interval on completion is handled by logic flow essentially
    }

    const payload = {
      filename: file.name,
      mimeType: file.type,
      file: base64Data,
      section: section,
      fileSize: file.size
    };

    // Use CORS 'text/plain' trick for GAS if needed, but standard POST usually works with redirect
    const response = await fetch(WEB_APP_URL, {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if(onProgress) onProgress(100);

    const data = await response.json();
    return data;
  } catch (error: any) {
    console.error("Upload failed", error);
    return { status: 'error', message: error.message || 'Upload failed' };
  }
};

export const sendGroupMessage = async (payload: MessengerPayload): Promise<UploadResponse> => {
  try {
    const response = await fetch(WEB_APP_URL, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return await response.json();
  } catch (error: any) {
    return { status: 'error', message: error.message };
  }
};

// MOCK CLIPBOARD SERVICE
// Since the provided GAS code does not support the clipboard feature, 
// we use localStorage to simulate this feature for the user experience.
// In a real production environment, this would call endpoints on the GAS script.

export const saveClipboardContent = async (content: string): Promise<string> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const code = Math.floor(1000 + Math.random() * 9000).toString();
  const item = {
    code,
    content,
    createdAt: Date.now()
  };
  
  // Store in local storage (mock database)
  const existing = JSON.parse(localStorage.getItem('academic_clipboard') || '{}');
  existing[code] = item;
  localStorage.setItem('academic_clipboard', JSON.stringify(existing));
  
  return code;
};

export const getClipboardContent = async (code: string): Promise<string | null> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 600));

  const existing = JSON.parse(localStorage.getItem('academic_clipboard') || '{}');
  const item = existing[code];
  
  if (item) {
    return item.content;
  }
  return null;
};