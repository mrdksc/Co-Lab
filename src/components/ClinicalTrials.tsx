import React, { useState } from 'react';
import { ClinicalTrial, TrialFilters } from '../types';
import { MapPin, Phone, Filter, Download, Map, Navigation } from 'lucide-react';
import { exportTrialsToCSV } from '../utils/storage';

interface ClinicalTrialsProps {
  trials: ClinicalTrial[];
}

const ClinicalTrials: React.FC<ClinicalTrialsProps> = ({ trials }) => {
  const [filters, setFilters] = useState<TrialFilters>({
    phase: [],
    status: [],
    distance: '',
    biomarkers: []
  });

  const [showFilters, setShowFilters] = useState(false);

  const phases = ['Phase I', 'Phase II', 'Phase III', 'Phase I/II'];
  const statuses = ['Recruiting', 'Active, not recruiting', 'Completed'];
  const distances = ['< 5 miles', '< 10 miles', '< 25 miles'];
  const allBiomarkers = ['PD-L1', 'HER2', 'KRAS', 'TP53', 'BRCA1', 'BRCA2', 'EGFR', 'PIK3CA'];

  const filteredTrials = trials.filter(trial => {
    if (filters.phase.length > 0 && !filters.phase.includes(trial.phase)) return false;
    if (filters.status.length > 0 && !filters.status.includes(trial.status)) return false;
    if (filters.distance && trial.distance) {
      const trialDistance = parseFloat(trial.distance);
      const filterDistance = parseFloat(filters.distance.replace(/[^\d.]/g, ''));
      if (trialDistance > filterDistance) return false;
    }
    if (filters.biomarkers.length > 0 && trial.biomarkers) {
      const hasMatchingBiomarker = filters.biomarkers.some(biomarker => 
        trial.biomarkers?.includes(biomarker)
      );
      if (!hasMatchingBiomarker) return false;
    }
    return true;
  });

  const handleFilterChange = (filterType: keyof TrialFilters, value: string) => {
    if (filterType === 'distance') {
      setFilters(prev => ({ ...prev, distance: value }));
    } else {
      setFilters(prev => ({
        ...prev,
        [filterType]: (prev[filterType] as string[]).includes(value)
          ? (prev[filterType] as string[]).filter(v => v !== value)
          : [...(prev[filterType] as string[]), value]
      }));
    }
  };

  const clearFilters = () => {
    setFilters({
      phase: [],
      status: [],
      distance: '',
      biomarkers: []
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Recruiting':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Active, not recruiting':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPhaseColor = (phase: string) => {
    return 'bg-purple-100 text-purple-800 border-purple-200';
  };

  const getDistanceIcon = (distance?: string) => {
    if (!distance) return null;
    const dist = parseFloat(distance);
    if (dist < 5) return '🟢';
    if (dist < 15) return '🟡';
    return '🔴';
  };

  const activeFilterCount = filters.phase.length + filters.status.length + 
    (filters.distance ? 1 : 0) + filters.biomarkers.length;

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Matched Clinical Trials
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {filteredTrials.length} of {trials.length} trials match your criteria
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`relative flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                showFilters 
                  ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                  : 'text-gray-700 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <button
              onClick={() => exportTrialsToCSV(filteredTrials)}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {filters.phase.map(phase => (
              <span key={phase} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                {phase}
                <button
                  onClick={() => handleFilterChange('phase', phase)}
                  className="ml-2 text-purple-600 hover:text-purple-800"
                >
                  ×
                </button>
              </span>
            ))}
            {filters.status.map(status => (
              <span key={status} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                {status}
                <button
                  onClick={() => handleFilterChange('status', status)}
                  className="ml-2 text-green-600 hover:text-green-800"
                >
                  ×
                </button>
              </span>
            ))}
            {filters.distance && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {filters.distance}
                <button
                  onClick={() => handleFilterChange('distance', '')}
                  className="ml-2 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            {filters.biomarkers.map(biomarker => (
              <span key={biomarker} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                {biomarker}
                <button
                  onClick={() => handleFilterChange('biomarkers', biomarker)}
                  className="ml-2 text-orange-600 hover:text-orange-800"
                >
                  ×
                </button>
              </span>
            ))}
            <button
              onClick={clearFilters}
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="p-6 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Phase Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Phase</label>
              <div className="space-y-2">
                {phases.map(phase => (
                  <label key={phase} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.phase.includes(phase)}
                      onChange={() => handleFilterChange('phase', phase)}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="ml-3 text-sm text-gray-700">{phase}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Status</label>
              <div className="space-y-2">
                {statuses.map(status => (
                  <label key={status} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.status.includes(status)}
                      onChange={() => handleFilterChange('status', status)}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="ml-3 text-sm text-gray-700">{status}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Distance Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Distance</label>
              <select
                value={filters.distance}
                onChange={(e) => handleFilterChange('distance', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Any distance</option>
                {distances.map(distance => (
                  <option key={distance} value={distance}>{distance}</option>
                ))}
              </select>
            </div>

            {/* Biomarkers Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Biomarkers</label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {allBiomarkers.map(biomarker => (
                  <label key={biomarker} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.biomarkers.includes(biomarker)}
                      onChange={() => handleFilterChange('biomarkers', biomarker)}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="ml-3 text-sm text-gray-700">{biomarker}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trials List */}
      <div className="max-h-[600px] overflow-y-auto">
        {filteredTrials.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Map className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">No trials match your filters</p>
            <p className="text-sm">Try adjusting your filter criteria to see more results.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredTrials.map(trial => (
              <div key={trial.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <h4 className="text-lg font-semibold text-gray-900 pr-4 leading-tight">
                    {trial.title}
                  </h4>
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPhaseColor(trial.phase)}`}>
                      {trial.phase}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(trial.status)}`}>
                      {trial.status}
                    </span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Key Inclusion Criteria:</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {trial.inclusion_bullets.map((bullet, index) => (
                      <li key={index} className="flex items-start">
                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                    <span className="font-medium">{trial.site}</span>
                  </div>
                  <div className="flex items-center text-sm text-blue-600">
                    <Phone className="w-4 h-4 mr-2" />
                    <span>{trial.contact}</span>
                  </div>
                </div>

                {/* Distance and Location */}
                {trial.distance && (
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Navigation className="w-4 h-4 mr-2 text-gray-400" />
                      <span className="mr-2">{getDistanceIcon(trial.distance)}</span>
                      <span className="font-medium">{trial.distance} away</span>
                    </div>
                    {trial.coordinates && (
                      <button
                        onClick={() => {
                          const url = `https://www.google.com/maps?q=${trial.coordinates!.lat},${trial.coordinates!.lng}`;
                          window.open(url, '_blank');
                        }}
                        className="flex items-center text-sm text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <Map className="w-4 h-4 mr-1" />
                        View on Map
                      </button>
                    )}
                  </div>
                )}
                
                {/* Biomarkers */}
                {trial.biomarkers && trial.biomarkers.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-sm text-gray-600 mr-2">Biomarkers:</span>
                    {trial.biomarkers.map(biomarker => (
                      <span 
                        key={biomarker}
                        className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-md border border-orange-200 font-medium"
                      >
                        {biomarker}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClinicalTrials;