import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  ZoomIn, ZoomOut, RotateCcw, Download, Eye, EyeOff, 
  Move, Maximize, Search, Layers, Map, Camera
} from 'lucide-react';
import { Hotspot, ViewState } from '../types';
import { saveViewState, downloadSnapshot } from '../utils/storage';

interface ImageViewerProps {
  imageUrl: string;
  fileName: string;
  heatmapUrl?: string;
  segmentationMaskUrl?: string;
  uncertaintyMapUrl?: string;
  hotspots?: Hotspot[];
  analysisTimestamp?: string;
  onViewStateChange?: (viewState: ViewState) => void;
}

const ImageViewer: React.FC<ImageViewerProps> = ({ 
  imageUrl, 
  fileName, 
  heatmapUrl, 
  segmentationMaskUrl,
  uncertaintyMapUrl,
  hotspots = [],
  analysisTimestamp,
  onViewStateChange
}) => {
  const [viewState, setViewState] = useState<ViewState>({
    zoom: 100,
    panX: 0,
    panY: 0,
    showHeatmap: false,
    heatmapOpacity: 70,
    showMask: false,
    maskOpacity: 80,
    maskFilled: true,
    showUncertainty: false,
    compareMode: false,
    comparePosition: 50
  });

  const [isPanning, setIsPanning] = useState(false);
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [magnifierPos, setMagnifierPos] = useState({ x: 0, y: 0 });
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const updateViewState = useCallback((updates: Partial<ViewState>) => {
    const newState = { ...viewState, ...updates };
    setViewState(newState);
    onViewStateChange?.(newState);
    saveViewState(newState);
  }, [viewState, onViewStateChange]);

  const handleZoomIn = () => updateViewState({ zoom: Math.min(viewState.zoom + 25, 500) });
  const handleZoomOut = () => updateViewState({ zoom: Math.max(viewState.zoom - 25, 25) });
  const handleResetZoom = () => updateViewState({ zoom: 100, panX: 0, panY: 0 });
  const handleFitToScreen = () => {
    if (containerRef.current && imageRef.current) {
      const container = containerRef.current.getBoundingClientRect();
      const image = imageRef.current;
      const scaleX = (container.width - 40) / image.naturalWidth * 100;
      const scaleY = (container.height - 40) / image.naturalHeight * 100;
      const fitZoom = Math.min(scaleX, scaleY, 100);
      updateViewState({ zoom: fitZoom, panX: 0, panY: 0 });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      const deltaX = e.movementX;
      const deltaY = e.movementY;
      updateViewState({
        panX: viewState.panX + deltaX,
        panY: viewState.panY + deltaY
      });
    }

    // Update magnifier position
    const rect = e.currentTarget.getBoundingClientRect();
    setMagnifierPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleHotspotClick = (hotspot: Hotspot) => {
    setSelectedHotspot(hotspot.id);
    // Center the view on the hotspot
    const centerX = -(hotspot.x + hotspot.width / 2) * (viewState.zoom / 100) + 200;
    const centerY = -(hotspot.y + hotspot.height / 2) * (viewState.zoom / 100) + 200;
    updateViewState({ 
      panX: centerX, 
      panY: centerY,
      zoom: Math.max(viewState.zoom, 150)
    });
  };

  const handleDownloadView = async () => {
    if (canvasRef.current) {
      const summary = `Analysis: ${fileName} - ${new Date().toLocaleString()}`;
      await downloadSnapshot(canvasRef.current, fileName, summary);
    }
  };

  const renderOverlays = () => {
    if (!imageRef.current) return null;

    return (
      <div className="absolute inset-0 pointer-events-none">
        {/* Heatmap Overlay */}
        {viewState.showHeatmap && heatmapUrl && (
          <img
            src={heatmapUrl}
            alt="Analysis heatmap"
            className="absolute inset-0 w-full h-full object-cover mix-blend-multiply"
            style={{ opacity: viewState.heatmapOpacity / 100 }}
          />
        )}

        {/* Segmentation Mask */}
        {viewState.showMask && segmentationMaskUrl && (
          <img
            src={segmentationMaskUrl}
            alt="Segmentation mask"
            className={`absolute inset-0 w-full h-full object-cover ${
              viewState.maskFilled ? 'mix-blend-multiply' : 'mix-blend-overlay'
            }`}
            style={{ opacity: viewState.maskOpacity / 100 }}
          />
        )}

        {/* Uncertainty Map */}
        {viewState.showUncertainty && uncertaintyMapUrl && (
          <img
            src={uncertaintyMapUrl}
            alt="Uncertainty map"
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay"
            style={{ opacity: 0.6 }}
          />
        )}

        {/* Hotspot Markers */}
        {hotspots.map(hotspot => (
          <div
            key={hotspot.id}
            className={`absolute border-2 cursor-pointer transition-all ${
              selectedHotspot === hotspot.id 
                ? 'border-red-500 bg-red-500 bg-opacity-20' 
                : 'border-yellow-400 hover:border-yellow-500'
            }`}
            style={{
              left: `${(hotspot.x / imageRef.current!.naturalWidth) * 100}%`,
              top: `${(hotspot.y / imageRef.current!.naturalHeight) * 100}%`,
              width: `${(hotspot.width / imageRef.current!.naturalWidth) * 100}%`,
              height: `${(hotspot.height / imageRef.current!.naturalHeight) * 100}%`,
            }}
            onClick={() => handleHotspotClick(hotspot)}
          >
            <div className="absolute -top-6 left-0 bg-yellow-400 text-black text-xs px-1 rounded">
              {Math.round(hotspot.confidence * 100)}%
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      {/* Controls Header */}
      <div className="flex items-center justify-between p-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleZoomOut}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-md transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-gray-700 min-w-[60px] text-center">
            {Math.round(viewState.zoom)}%
          </span>
          <button
            onClick={handleZoomIn}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-md transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleFitToScreen}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-md transition-colors"
            title="Fit to Screen"
          >
            <Maximize className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-md transition-colors"
            title="Reset View"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowMagnifier(!showMagnifier)}
            className={`p-2 rounded-md transition-colors ${
              showMagnifier 
                ? 'text-blue-600 bg-blue-100' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-white'
            }`}
            title="Magnifier"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => updateViewState({ compareMode: !viewState.compareMode })}
            className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              viewState.compareMode 
                ? 'bg-blue-100 text-blue-700' 
                : 'text-gray-700 hover:bg-white'
            }`}
          >
            <Layers className="w-4 h-4 mr-1" />
            A/B Compare
          </button>
          <button
            onClick={handleDownloadView}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <Camera className="w-4 h-4 mr-2" />
            Snapshot
          </button>
          <button
            onClick={() => {
              const link = document.createElement('a');
              link.href = imageUrl;
              link.download = fileName;
              link.click();
            }}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </button>
        </div>
      </div>

      {/* Image Container */}
      <div 
        ref={containerRef}
        className="relative bg-gray-100 h-[500px] overflow-hidden cursor-move"
        onMouseDown={() => setIsPanning(true)}
        onMouseUp={() => setIsPanning(false)}
        onMouseLeave={() => setIsPanning(false)}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setShowMagnifier(showMagnifier)}
      >
        {viewState.compareMode ? (
          // A/B Compare Mode
          <div className="relative w-full h-full">
            <div 
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - viewState.comparePosition}% 0 0)` }}
            >
              <img
                ref={imageRef}
                src={imageUrl}
                alt="Original medical scan"
                className="block w-full h-full object-contain transition-transform duration-200"
                style={{ 
                  transform: `scale(${viewState.zoom / 100}) translate(${viewState.panX}px, ${viewState.panY}px)`,
                  transformOrigin: 'top left'
                }}
              />
            </div>
            <div 
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 0 0 ${viewState.comparePosition}%)` }}
            >
              <img
                src={imageUrl}
                alt="Analysis overlay"
                className="block w-full h-full object-contain transition-transform duration-200"
                style={{ 
                  transform: `scale(${viewState.zoom / 100}) translate(${viewState.panX}px, ${viewState.panY}px)`,
                  transformOrigin: 'top left'
                }}
              />
              {renderOverlays()}
            </div>
            {/* Compare Slider */}
            <div 
              className="absolute top-0 bottom-0 w-1 bg-white shadow-lg cursor-ew-resize z-10"
              style={{ left: `${viewState.comparePosition}%` }}
              onMouseDown={(e) => {
                e.preventDefault();
                const handleMouseMove = (e: MouseEvent) => {
                  const rect = containerRef.current?.getBoundingClientRect();
                  if (rect) {
                    const percentage = ((e.clientX - rect.left) / rect.width) * 100;
                    updateViewState({ comparePosition: Math.max(0, Math.min(100, percentage)) });
                  }
                };
                const handleMouseUp = () => {
                  document.removeEventListener('mousemove', handleMouseMove);
                  document.removeEventListener('mouseup', handleMouseUp);
                };
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
              }}
            >
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center">
                <Move className="w-3 h-3 text-gray-600" />
              </div>
            </div>
          </div>
        ) : (
          // Normal Mode
          <div className="relative w-full h-full">
            <img
              ref={imageRef}
              src={imageUrl}
              alt="Medical scan"
              className="block w-full h-full object-contain transition-transform duration-200"
              style={{ 
                transform: `scale(${viewState.zoom / 100}) translate(${viewState.panX}px, ${viewState.panY}px)`,
                transformOrigin: 'top left'
              }}
            />
            {renderOverlays()}
          </div>
        )}

        {/* Mini-map */}
        <div className="absolute bottom-4 right-4 w-24 h-24 bg-white border border-gray-300 rounded shadow-lg overflow-hidden">
          <img
            src={imageUrl}
            alt="Mini-map"
            className="w-full h-full object-cover"
          />
          <div 
            className="absolute border border-blue-500 bg-blue-500 bg-opacity-20"
            style={{
              left: `${Math.max(0, -viewState.panX / (viewState.zoom / 100) / 4)}px`,
              top: `${Math.max(0, -viewState.panY / (viewState.zoom / 100) / 4)}px`,
              width: `${96 / (viewState.zoom / 100)}px`,
              height: `${96 / (viewState.zoom / 100)}px`,
            }}
          />
        </div>

        {/* Magnifier */}
        {showMagnifier && (
          <div 
            className="absolute w-32 h-32 border-2 border-white rounded-full shadow-lg overflow-hidden pointer-events-none z-20"
            style={{
              left: magnifierPos.x - 64,
              top: magnifierPos.y - 64,
              backgroundImage: `url(${imageUrl})`,
              backgroundSize: `${viewState.zoom * 2}%`,
              backgroundPosition: `${-magnifierPos.x * 2 + 64}px ${-magnifierPos.y * 2 + 64}px`,
              backgroundRepeat: 'no-repeat'
            }}
          >
            <div className="absolute inset-0 border border-gray-400 rounded-full"></div>
          </div>
        )}
      </div>

      {/* Overlay Controls */}
      <div className="p-4 bg-gray-50 border-t border-gray-200 space-y-4">
        {/* Heatmap Controls */}
        {heatmapUrl && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Analysis Heatmap</span>
              <button
                onClick={() => updateViewState({ showHeatmap: !viewState.showHeatmap })}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewState.showHeatmap 
                    ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {viewState.showHeatmap ? <Eye className="w-4 h-4 mr-1" /> : <EyeOff className="w-4 h-4 mr-1" />}
                {viewState.showHeatmap ? 'Hide' : 'Show'}
              </button>
            </div>
            
            {viewState.showHeatmap && (
              <div className="flex items-center space-x-3">
                <span className="text-xs text-gray-600">Opacity</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={viewState.heatmapOpacity}
                  onChange={(e) => updateViewState({ heatmapOpacity: Number(e.target.value) })}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-xs text-gray-600 min-w-[30px]">{viewState.heatmapOpacity}%</span>
              </div>
            )}

            {/* Color Legend */}
            {viewState.showHeatmap && (
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-gray-600">Legend:</span>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-blue-500 rounded"></div>
                  <span>Low</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                  <span>Med</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                  <span>High</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Segmentation Mask Controls */}
        {segmentationMaskUrl && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Tumor Regions</span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => updateViewState({ maskFilled: !viewState.maskFilled })}
                  className={`px-2 py-1 text-xs rounded ${
                    viewState.maskFilled ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {viewState.maskFilled ? 'Filled' : 'Outline'}
                </button>
                <button
                  onClick={() => updateViewState({ showMask: !viewState.showMask })}
                  className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    viewState.showMask 
                      ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {viewState.showMask ? <Eye className="w-4 h-4 mr-1" /> : <EyeOff className="w-4 h-4 mr-1" />}
                  {viewState.showMask ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            
            {viewState.showMask && (
              <div className="flex items-center space-x-3">
                <span className="text-xs text-gray-600">Opacity</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={viewState.maskOpacity}
                  onChange={(e) => updateViewState({ maskOpacity: Number(e.target.value) })}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-xs text-gray-600 min-w-[30px]">{viewState.maskOpacity}%</span>
              </div>
            )}
          </div>
        )}

        {/* Uncertainty Map */}
        {uncertaintyMapUrl && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Uncertainty Map</span>
                <span className="text-xs text-gray-500 italic">Research visualization</span>
              </div>
              <button
                onClick={() => updateViewState({ showUncertainty: !viewState.showUncertainty })}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewState.showUncertainty 
                    ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {viewState.showUncertainty ? <Eye className="w-4 h-4 mr-1" /> : <EyeOff className="w-4 h-4 mr-1" />}
                {viewState.showUncertainty ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Region Explorer */}
      {hotspots.length > 0 && (
        <div className="p-4 bg-white border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Detected Hotspots</h4>
          <div className="flex space-x-2 overflow-x-auto">
            {hotspots.map((hotspot, index) => (
              <button
                key={hotspot.id}
                onClick={() => handleHotspotClick(hotspot)}
                className={`flex-shrink-0 p-2 border rounded-lg transition-all hover:shadow-md ${
                  selectedHotspot === hotspot.id 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <img
                  src={hotspot.thumbnail_url}
                  alt={`Hotspot ${index + 1}`}
                  className="w-16 h-16 object-cover rounded"
                />
                <div className="mt-1 text-xs text-center">
                  <div className="font-medium">{Math.round(hotspot.confidence * 100)}%</div>
                  <div className="text-gray-500 truncate w-16">{hotspot.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="p-4 bg-white border-t border-gray-200 text-sm text-gray-600">
        <div className="flex justify-between">
          <span>File: {fileName}</span>
          {analysisTimestamp && (
            <span>Analyzed: {new Date(analysisTimestamp).toLocaleString()}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;