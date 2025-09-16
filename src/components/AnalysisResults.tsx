import React from 'react';
import { AnalysisResult } from '../types';
import { AlertCircle, CheckCircle, TrendingUp, Activity, Zap } from 'lucide-react';

interface AnalysisResultsProps {
  result: AnalysisResult;
}

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ result }) => {
  const getRiskLevel = (score: number) => {
    if (score < 30) return { level: 'LOW', color: 'text-green-600', bgColor: 'bg-green-50', barColor: 'bg-green-500' };
    if (score < 70) return { level: 'MED', color: 'text-yellow-600', bgColor: 'bg-yellow-50', barColor: 'bg-yellow-500' };
    return { level: 'HIGH', color: 'text-red-600', bgColor: 'bg-red-50', barColor: 'bg-red-500' };
  };

  const riskInfo = getRiskLevel(result.risk_score);

  return (
    <div className="space-y-6">
      {/* Confidence Gauge - Large Display */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="text-center">
          <div className="relative w-32 h-32 mx-auto mb-4">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="50"
                stroke="#e5e7eb"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                stroke={result.cancer_present ? "#dc2626" : "#16a34a"}
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${result.confidence * 314} 314`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className={`text-3xl font-bold ${result.cancer_present ? 'text-red-600' : 'text-green-600'}`}>
                  {Math.round(result.confidence * 100)}%
                </div>
                <div className="text-sm text-gray-600">Confidence</div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-center mb-2">
            {result.cancer_present ? (
              <AlertCircle className="w-6 h-6 text-red-600 mr-2" />
            ) : (
              <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
            )}
            <h3 className="text-lg font-semibold text-gray-900">Cancer Detection</h3>
          </div>
          
          <div className={`text-2xl font-bold mb-2 ${result.cancer_present ? 'text-red-600' : 'text-green-600'}`}>
            {result.cancer_present ? 'POSITIVE' : 'NEGATIVE'}
          </div>
        </div>
      </div>

      {/* Risk Score Bar */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center mb-4">
          <TrendingUp className="w-6 h-6 text-purple-600 mr-3" />
          <h3 className="text-lg font-semibold text-gray-900">Risk Assessment</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-3xl font-bold text-gray-900">
              {result.risk_score}<span className="text-lg text-gray-500">/100</span>
            </div>
            <div className={`px-4 py-2 rounded-full text-sm font-bold ${riskInfo.color} ${riskInfo.bgColor}`}>
              {riskInfo.level} RISK
            </div>
          </div>
          
          <div className="relative">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className={`h-4 rounded-full transition-all duration-1000 ease-out ${riskInfo.barColor}`}
                style={{ width: `${result.risk_score}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0</span>
              <span>25</span>
              <span>50</span>
              <span>75</span>
              <span>100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chemo Responsiveness */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center mb-4">
          <Activity className="w-6 h-6 text-blue-600 mr-3" />
          <h3 className="text-lg font-semibold text-gray-900">Treatment Response</h3>
        </div>
        
        <div className={`text-xl font-semibold mb-3 ${result.chemo_responsive === 'Likely' ? 'text-green-600' : 'text-red-600'}`}>
          Chemotherapy: {result.chemo_responsive}
        </div>
        
        <p className="text-gray-600 text-sm">
          {result.chemo_responsive === 'Likely' 
            ? 'Tumor characteristics suggest favorable response to chemotherapy treatment based on morphological and molecular patterns.'
            : 'Tumor characteristics suggest limited response to standard chemotherapy protocols. Consider alternative treatment approaches.'
          }
        </p>
      </div>

      {/* Top Signals */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center mb-4">
          <Zap className="w-6 h-6 text-orange-600 mr-3" />
          <h3 className="text-lg font-semibold text-gray-900">Key Findings</h3>
        </div>
        
        <div className="space-y-2">
          {result.top_signals.map((signal, index) => (
            <div 
              key={index}
              className="flex items-center p-3 bg-gray-50 rounded-lg border border-gray-100"
            >
              <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">
                {index + 1}
              </div>
              <span className="text-gray-800 text-sm">{signal}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;