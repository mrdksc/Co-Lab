export interface AnalysisResult {
  cancer_present: boolean;
  confidence: number;
  chemo_responsive: "Likely" | "Not likely";
  risk_score: number;
  heatmap_url: string;
  segmentation_mask_url: string;
  uncertainty_map_url: string;
  hotspots: Hotspot[];
  top_signals: string[];
  matched_trials: ClinicalTrial[];
}

export interface Hotspot {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  description: string;
  thumbnail_url: string;
}

export interface ClinicalTrial {
  id: string;
  title: string;
  phase: string;
  status: string;
  inclusion_bullets: string[];
  site: string;
  contact: string;
  distance?: string;
  coordinates?: { lat: number; lng: number };
  biomarkers?: string[];
}

export interface SavedCase {
  id: string;
  fileName: string;
  uploadDate: string;
  result: AnalysisResult;
  imageUrl: string;
  viewState?: ViewState;
}

export interface ViewState {
  zoom: number;
  panX: number;
  panY: number;
  showHeatmap: boolean;
  heatmapOpacity: number;
  showMask: boolean;
  maskOpacity: number;
  maskFilled: boolean;
  showUncertainty: boolean;
  compareMode: boolean;
  comparePosition: number;
}

export interface TrialFilters {
  phase: string[];
  status: string[];
  distance: string;
  biomarkers: string[];
}