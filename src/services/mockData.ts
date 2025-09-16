import { AnalysisResult } from '../types';

export const generateMockAnalysis = async (file: File): Promise<AnalysisResult> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  const mockResult: AnalysisResult = {
    cancer_present: Math.random() > 0.5,
    confidence: Math.random() * 0.4 + 0.6, // 60-100%
    chemo_responsive: Math.random() > 0.5 ? "Likely" : "Not likely",
    risk_score: Math.floor(Math.random() * 100),
    heatmap_url: "https://images.pexels.com/photos/7089020/pexels-photo-7089020.jpeg",
    segmentation_mask_url: "https://images.pexels.com/photos/7089020/pexels-photo-7089020.jpeg",
    uncertainty_map_url: "https://images.pexels.com/photos/7089020/pexels-photo-7089020.jpeg",
    hotspots: [
      {
        id: "1",
        x: 150,
        y: 100,
        width: 80,
        height: 60,
        confidence: 0.92,
        description: "High-density lesion",
        thumbnail_url: "https://images.pexels.com/photos/7089020/pexels-photo-7089020.jpeg"
      },
      {
        id: "2",
        x: 300,
        y: 200,
        width: 60,
        height: 70,
        confidence: 0.87,
        description: "Irregular mass",
        thumbnail_url: "https://images.pexels.com/photos/7089020/pexels-photo-7089020.jpeg"
      },
      {
        id: "3",
        x: 80,
        y: 250,
        width: 50,
        height: 50,
        confidence: 0.78,
        description: "Suspicious calcification",
        thumbnail_url: "https://images.pexels.com/photos/7089020/pexels-photo-7089020.jpeg"
      },
      {
        id: "4",
        x: 400,
        y: 150,
        width: 70,
        height: 55,
        confidence: 0.71,
        description: "Architectural distortion",
        thumbnail_url: "https://images.pexels.com/photos/7089020/pexels-photo-7089020.jpeg"
      },
      {
        id: "5",
        x: 200,
        y: 350,
        width: 45,
        height: 65,
        confidence: 0.68,
        description: "Asymmetric density",
        thumbnail_url: "https://images.pexels.com/photos/7089020/pexels-photo-7089020.jpeg"
      }
    ],
    top_signals: [
      "High-density irregular mass detected",
      "Suspicious microcalcifications present",
      "Architectural distortion in upper quadrant",
      "Increased vascularity pattern",
      "Asymmetric tissue distribution"
    ],
    matched_trials: [
      {
        id: "NCT05123456",
        title: "Phase II Study of Targeted Therapy in Advanced Cancer",
        phase: "Phase II",
        status: "Recruiting",
        inclusion_bullets: [
          "Histologically confirmed advanced solid tumor",
          "ECOG performance status 0-1"
        ],
        site: "Memorial Cancer Center",
        contact: "Dr. Smith - (555) 123-4567",
        distance: "2.3 miles",
        coordinates: { lat: 40.7128, lng: -74.0060 },
        biomarkers: ["PD-L1", "HER2"]
      },
      {
        id: "NCT05789012",
        title: "Novel Immunotherapy Combination Study",
        phase: "Phase I/II",
        status: "Recruiting",
        inclusion_bullets: [
          "Metastatic disease with measurable lesions",
          "Previous therapy failure or intolerance"
        ],
        site: "University Medical Center",
        contact: "Dr. Johnson - (555) 987-6543",
        distance: "5.1 miles",
        coordinates: { lat: 40.7589, lng: -73.9851 },
        biomarkers: ["KRAS", "TP53"]
      },
      {
        id: "NCT05345678",
        title: "Precision Medicine Approach for Resistant Tumors",
        phase: "Phase III",
        status: "Active, not recruiting",
        inclusion_bullets: [
          "Treatment-resistant advanced cancer",
          "Adequate organ function"
        ],
        site: "Regional Cancer Institute",
        contact: "Dr. Davis - (555) 456-7890",
        distance: "8.7 miles",
        coordinates: { lat: 40.6892, lng: -74.0445 },
        biomarkers: ["BRCA1", "BRCA2"]
      }
    ]
  };
  
  return mockResult;
};