'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const UniversalBusTracker = dynamic(
  () => import('@/components/shared/UniversalBusTracker'),
  { ssr: false }
);

export default function TrackerPage() {
  const [selectedBus, setSelectedBus] = useState(null);

  const handleBusSelect = (busId, busData) => {
    setSelectedBus({ id: busId, ...busData });
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bus Tracker</h1>
            <p className="text-gray-600">Track your bus in real-time</p>
          </div>
          <div className="flex items-center space-x-4">
            {selectedBus && (
              <div className="text-sm">
                <span className="text-gray-600">Tracking: </span>
                <span className="font-semibold text-blue-600">
                  Bus #{selectedBus.bus_number || selectedBus.id}
                </span>
              </div>
            )}
            <button 
              onClick={() => setSelectedBus(null)}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
            >
              Clear Selection
            </button>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1">
        <UniversalBusTracker
          mode="user"
          allowMultiSelect={false}
          onBusSelect={handleBusSelect}
          showSearch={true}
          showControls={true}
          className="h-full"
        />
      </div>

      {/* Selected Bus Details */}
      {selectedBus && (
        <div className="bg-white border-t p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <h4 className="text-sm font-medium text-blue-900">Bus Number</h4>
              <p className="text-lg font-semibold text-blue-700">
                #{selectedBus.bus_number || selectedBus.id}
              </p>
            </div>
            
            <div className="bg-green-50 p-3 rounded-lg">
              <h4 className="text-sm font-medium text-green-900">Current Speed</h4>
              <p className="text-lg font-semibold text-green-700">
                {selectedBus.speed || 0} km/h
              </p>
            </div>
            
            <div className="bg-yellow-50 p-3 rounded-lg">
              <h4 className="text-sm font-medium text-yellow-900">Occupancy</h4>
              <p className="text-lg font-semibold text-yellow-700">
                {selectedBus.passenger_count || 0}/{selectedBus.capacity || 50}
              </p>
            </div>
            
            <div className="bg-purple-50 p-3 rounded-lg">
              <h4 className="text-sm font-medium text-purple-900">Route</h4>
              <p className="text-lg font-semibold text-purple-700">
                {selectedBus.route_id || 'N/A'}
              </p>
            </div>
          </div>
          
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Driver:</span> {selectedBus.driver_name || 'N/A'}
            </div>
            <div>
              <span className="font-medium">Status:</span>
              <span className={`ml-2 px-2 py-1 rounded text-xs ${
                selectedBus.status === 'active' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {selectedBus.status || 'unknown'}
              </span>
            </div>
            <div>
              <span className="font-medium">Location:</span> 
              {selectedBus.latitude && selectedBus.longitude 
                ? `${selectedBus.latitude.toFixed(5)}, ${selectedBus.longitude.toFixed(5)}`
                : 'Unknown'
              }
            </div>
            <div>
              <span className="font-medium">Last Updated:</span> 
              {selectedBus.last_updated 
                ? new Date(selectedBus.last_updated).toLocaleString()
                : 'Never'
              }
            </div>
          </div>
        </div>
      )}
    </div>
  );
}