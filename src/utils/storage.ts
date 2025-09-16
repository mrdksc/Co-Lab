import { SavedCase, ViewState } from '../types';

const STORAGE_KEY = 'medical_analysis_cases';
const VIEW_STATE_KEY = 'medical_analysis_view_state';

export const saveCaseToStorage = (savedCase: SavedCase): void => {
  const existingCases = getCasesFromStorage();
  const updatedCases = [savedCase, ...existingCases];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCases));
};

export const getCasesFromStorage = (): SavedCase[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveViewState = (viewState: ViewState): void => {
  localStorage.setItem(VIEW_STATE_KEY, JSON.stringify(viewState));
};

export const getViewState = (): ViewState | null => {
  const stored = localStorage.getItem(VIEW_STATE_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const exportTrialsToCSV = (trials: any[]): void => {
  const headers = ['Trial ID', 'Title', 'Phase', 'Status', 'Site', 'Contact', 'Distance'];
  const csvContent = [
    headers.join(','),
    ...trials.map(trial => [
      trial.id,
      `"${trial.title}"`,
      trial.phase,
      trial.status,
      `"${trial.site}"`,
      `"${trial.contact}"`,
      trial.distance || 'N/A'
    ].join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'clinical_trials.csv';
  link.click();
  window.URL.revokeObjectURL(url);
};

export const downloadSnapshot = async (
  canvas: HTMLCanvasElement, 
  fileName: string, 
  summary: string
): Promise<void> => {
  // Create a new canvas with the image and summary
  const snapshotCanvas = document.createElement('canvas');
  const ctx = snapshotCanvas.getContext('2d');
  if (!ctx) return;

  const padding = 20;
  const summaryHeight = 100;
  
  snapshotCanvas.width = canvas.width + (padding * 2);
  snapshotCanvas.height = canvas.height + summaryHeight + (padding * 3);
  
  // White background
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, snapshotCanvas.width, snapshotCanvas.height);
  
  // Draw the image
  ctx.drawImage(canvas, padding, padding);
  
  // Add summary text
  ctx.fillStyle = 'black';
  ctx.font = '14px Arial';
  ctx.fillText(summary, padding, canvas.height + (padding * 2) + 20);
  
  // Download
  const link = document.createElement('a');
  link.download = `${fileName}_snapshot.png`;
  link.href = snapshotCanvas.toDataURL();
  link.click();
};