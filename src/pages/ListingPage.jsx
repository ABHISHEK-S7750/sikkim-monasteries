import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMap, FiGrid, FiSearch, FiFilter } from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import MonasteryCard from '../components/common/MonasteryCard';
import { monasteries } from '../data/monasteries';

// Fix Leaflet default marker icon issue in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const ListingPage = () => {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMonasteries = monasteries.filter(monastery => 
    monastery.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    monastery.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Explore Monasteries</h1>
        
        <div className="flex items-center space-x-4 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-grow md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors"
            />
          </div>

          {/* View Toggle */}
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md flex items-center transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-amber-600 dark:text-amber-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              <FiGrid className="mr-2" /> Grid
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`p-2 rounded-md flex items-center transition-colors ${
                viewMode === 'map' 
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-amber-600 dark:text-amber-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              <FiMap className="mr-2" /> Map
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMonasteries.length > 0 ? (
            filteredMonasteries.map((monastery, index) => (
              <MonasteryCard key={monastery.id} monastery={monastery} index={index} />
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400">
              No monasteries found matching your search.
            </div>
          )}
        </div>
      ) : (
        <div className="h-[600px] w-full rounded-2xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-800 z-0 relative">
          <MapContainer 
            center={[27.35, 88.4]} // Center of Sikkim approximately
            zoom={9} 
            scrollWheelZoom={false}
            style={{ height: '100%', width: '100%', zIndex: 1 }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filteredMonasteries.map(monastery => (
              <Marker key={monastery.id} position={monastery.coordinates}>
                <Popup>
                  <div className="text-center p-1">
                    <img src={monastery.image} alt={monastery.name} className="w-full h-24 object-cover rounded-md mb-2" />
                    <h4 className="font-bold text-gray-900">{monastery.name}</h4>
                    <p className="text-xs text-gray-500 mb-2">{monastery.location}</p>
                    <a href={`/monasteries/${monastery.id}`} className="text-xs text-white bg-amber-600 px-3 py-1 rounded hover:bg-amber-700">View</a>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
};

export default ListingPage;
