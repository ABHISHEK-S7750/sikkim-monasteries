import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import MonasteryCard from '../components/common/MonasteryCard';
import { monasteries } from '../data/monasteries';

const HomePage = () => {
  const featured = monasteries.slice(0, 3); // Get top 3

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.openai.com/static-rsc-4/gCQJeBNfs2df8c6IAZLFwzIOmdyzKkpTWhP3vL0Z6bBegpUO6EYty824Q_KefnQyVXSAh6O7pOP65B_0NSsPbq-GpBwMJNQKIZgvSf7zxFxbghSX5uhAMAbIwnXX2reagJdSbVKAzMDhq_Db4TL_Cn1WVBIOOESxzk0QoTLYZy9Fg2ZSm8kfT5v6vCxf0CGO?purpose=fullsize" 
            alt="Sikkim Monasteries Beautiful Landscape" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/40 to-white dark:to-slate-900"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-20">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-lg"
          >
            Discover the <span className="text-saffron">Soul</span> of Sikkim
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-200 mb-10 drop-shadow-md font-light"
          >
            Embark on a spiritual journey through the ancient monasteries nestled in the majestic Himalayas.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col items-center justify-center space-y-8"
          >
            <Link 
              to="/monasteries" 
              className="inline-flex items-center px-8 py-4 text-lg font-medium rounded-full text-white bg-amber-600 hover:bg-amber-700 shadow-[0_0_20px_rgba(217,119,6,0.4)] transition-all hover:scale-105"
            >
              Explore Monasteries
              <FiArrowRight className="ml-2" />
            </Link>
            
            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="pt-12 text-white/70"
            >
              <span className="text-sm tracking-widest uppercase block mb-2">Scroll to Discover</span>
              <div className="w-px h-12 bg-gradient-to-b from-white/50 to-transparent mx-auto"></div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Intro Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
            A Journey to Inner Peace
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Sikkim is home to some of the most sacred and visually stunning monasteries in the world. 
            From the intricate murals to the peaceful chants of monks, experience the rich Tibetan Buddhist 
            culture and architecture that has been preserved for centuries.
          </p>
        </div>

        {/* Featured Monasteries */}
        <div className="mb-12">
          <div className="flex justify-between items-end mb-8">
            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Featured Destinations
            </h3>
            <Link to="/monasteries" className="text-amber-600 dark:text-amber-400 hover:underline font-medium flex items-center">
              View All <FiArrowRight className="ml-1" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featured.map((monastery, index) => (
              <MonasteryCard key={monastery.id} monastery={monastery} index={index} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
