import React from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiStar } from 'react-icons/fi';
import { motion } from 'framer-motion';

const MonasteryCard = ({ monastery, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group rounded-2xl overflow-hidden glass hover:shadow-xl transition-all duration-300"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={monastery.image} 
          alt={monastery.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute top-3 right-3 bg-white/90 dark:bg-black/70 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center space-x-1 text-sm font-medium shadow-sm">
          <FiStar className="text-amber-500" />
          <span className="text-gray-900 dark:text-gray-100">{monastery.rating}</span>
        </div>
      </div>
      
      <div className="p-5">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-1 group-hover:text-amber-600 transition-colors">
          {monastery.name}
        </h3>
        
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-3">
          <FiMapPin className="mr-1.5 flex-shrink-0" />
          <span className="line-clamp-1">{monastery.location}</span>
        </div>
        
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-5 line-clamp-2">
          {monastery.shortDesc}
        </p>
        
        <Link 
          to={`/monasteries/${monastery.id}`}
          className="inline-flex items-center justify-center w-full px-4 py-2 text-sm font-medium rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:hover:bg-amber-900/40 transition-colors"
        >
          View Details
        </Link>
      </div>
    </motion.div>
  );
};

export default MonasteryCard;
