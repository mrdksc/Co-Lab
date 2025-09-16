import React, { useState } from 'react';
import { FileImage, Save, Share2, AlertTriangle, Info, Bookmark } from 'lucide-react';
import ProgressSteps from './components/ProgressSteps';
import UploadArea from './components/UploadArea';
import ImageViewer from './components/ImageViewer';
import AnalysisResults from './components/AnalysisResults';
import ClinicalTrials from './components/ClinicalTrials';
import { generateMockAnalysis } from './services/mockData';
import { saveCaseToStorage, saveViewState } from './utils/storage';
import { AnalysisResult, ViewState } from './types';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [currentViewState, setCurrentViewState] = useState<ViewState | null>(null);

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    setImageUrl(URL.createObjectURL(file));
    setCurrentStep(2);
    setIsAnalyzing(true);

    try {
      const result = await generateMockAnalysis(file);
      setAnalysisResult(result);
      setCurrentStep(3);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveCase = () => {
    if (selectedFile && analysisResult) {
      const savedCase = {
        id: Date.now().toString(),
        fileName: selectedFile.name,
        uploadDate: new Date().toISOString(),
        result: analysisResult,
        imageUrl: imageUrl,
        viewState: currentViewState || undefined
      };
      
      saveCaseToStorage(savedCase);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    }
  };

  const handleSaveView = () => {
    if (currentViewState) {
      saveViewState(currentViewState);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    }
  };

  const handleCreateChallenge = () => {
    // This would typically integrate with a challenge creation system
    console.log('Creating challenge from current case...');
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  const handleReset = () => {
    setCurrentStep(1);
    setSelectedFile(null);
    setImageUrl('');
    setIsAnalyzing(false);
    setAnalysisResult(null);
    setCurrentViewState(null);
  };

  const handleViewStateChange = (viewState: ViewState) => {
    setCurrentViewState(viewState);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Banners */}
      <div className="bg-blue-600 text-white p-3">
        <div className="max-w-7xl mx-auto flex items-center justify-center">
          <Info className="w-5 h-5 mr-2" />
          <span className="text-sm font-medium">
            Upload de-identified images only - Remove all patient identifiers before processing • Research/Education use
          </span>
        </div>
      </div>

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg animate-slide-in-right">
          <div className="flex items-center">
            <Save className="w-5 h-5 mr-2" />
            Action completed successfully!
          </div>
        </div>
      )}

      {/* Main Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="p-3 bg-blue-100 rounded-full mr-4">
                <FileImage className="w-10 h-10 text-blue-600" />
              </div>
              <div className="text-left">
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  Medical Image Analysis Platform
                </h1>
                <p className="text-lg text-gray-600 max-w-4xl">
                  Advanced AI-powered analysis for cancer detection, treatment responsiveness assessment, 
                  and clinical trial matching for research and educational purposes
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <ProgressSteps currentStep={currentStep} />

        {/* Upload Stage */}
        {currentStep === 1 && (
          <div className="max-w-3xl mx-auto">
            <UploadArea 
              onFileSelect={handleFileSelect} 
              isLoading={isAnalyzing}
            />
            
            {/* Feature Preview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <FileImage className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Analysis</h3>
                <p className="text-gray-600 text-sm">
                  Advanced machine learning algorithms analyze medical images for cancer detection with high accuracy.
                </p>
              </div>
              
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Share2 className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Clinical Trials</h3>
                <p className="text-gray-600 text-sm">
                  Automatically match patients with relevant clinical trials based on analysis results and biomarkers.
                </p>
              </div>
              
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Save className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Research Tools</h3>
                <p className="text-gray-600 text-sm">
                  Save cases, create challenges, and export data for research and educational purposes.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Analysis Stage */}
        {currentStep >= 2 && selectedFile && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Left Column - Image Viewer */}
            <div className="xl:col-span-2">
              <ImageViewer
                imageUrl={imageUrl}
                fileName={selectedFile.name}
                heatmapUrl={analysisResult?.heatmap_url}
                segmentationMaskUrl={analysisResult?.segmentation_mask_url}
                uncertaintyMapUrl={analysisResult?.uncertainty_map_url}
                hotspots={analysisResult?.hotspots}
                analysisTimestamp={analysisResult ? new Date().toISOString() : undefined}
                onViewStateChange={handleViewStateChange}
              />
            </div>

            {/* Right Column - Results & Actions */}
            <div className="space-y-6">
              {/* Action Buttons */}
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
                <div className="space-y-3">
                  {analysisResult && (
                    <>
                      <button
                        onClick={handleSaveCase}
                        className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        <Save className="w-5 h-5 mr-2" />
                        Save Case
                      </button>
                      <button
                        onClick={handleSaveView}
                        className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                      >
                        <Bookmark className="w-5 h-5 mr-2" />
                        Save View
                      </button>
                      <button
                        onClick={handleCreateChallenge}
                        className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                      >
                        <Share2 className="w-5 h-5 mr-2" />
                        Create Challenge
                      </button>
                    </>
                  )}
                  <button
                    onClick={handleReset}
                    className="w-full text-sm text-blue-600 hover:text-blue-700 transition-colors py-2"
                  >
                    Analyze New Image
                  </button>
                </div>
              </div>

              {/* Loading State */}
              {isAnalyzing && (
                <div className="space-y-6">
                  <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Analyzing Image</h3>
                      <p className="text-gray-600 text-sm mb-4">Processing your medical image...</p>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '75%' }}></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Skeleton Results */}
                  {[1, 2, 3].map(i => (
                    <div key={i} className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                      <div className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
                        <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-full"></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Analysis Results */}
              {analysisResult && (
                <AnalysisResults result={analysisResult} />
              )}
            </div>
          </div>
        )}

        {/* Clinical Trials */}
        {currentStep === 3 && analysisResult && (
          <div className="mt-12">
            <ClinicalTrials trials={analysisResult.matched_trials} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 mr-2" />
            <span className="text-sm">
              Research/Education only — This is not a medical device and should not be used for clinical diagnosis
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;