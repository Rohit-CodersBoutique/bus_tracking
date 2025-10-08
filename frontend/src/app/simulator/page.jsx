'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const UniversalBusTracker = dynamic(
  () => import('@/components/shared/UniversalBusTracker'),
  { ssr: false }
);

export default function SimulatorPage() {
  const [selectedBuses, setSelectedBuses] = useState([]);

  const handleBusSelect = (busId, busData, allSelected) => {
    setSelectedBuses(allSelected);
    console.log('Selected buses:', allSelected);
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bus Simulator & Tracker</h1>
            <p className="text-gray-600">Real-time bus tracking and simulation dashboard</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-500">
              Live telemetry data from Angul bus network
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
              Start Simulation
            </button>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1">
        <UniversalBusTracker
          mode="admin"
          allowMultiSelect={true}
          onBusSelect={handleBusSelect}
          showSearch={true}
          showControls={true}
          className="h-full"
        />
      </div>

      {/* Selected Bus Info Panel */}
      {selectedBuses.length > 0 && (
        <div className="bg-white border-t p-4">
          <h3 className="text-lg font-semibold mb-2">
            Selected Buses ({selectedBuses.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {selectedBuses.map(busId => (
              <span key={busId} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                Bus #{busId}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}