import React from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiGithub, FiTwitter } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-gray-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex justify-center md:justify-start md:order-2 space-x-6">
            <a href="#" className="text-gray-400 hover:text-amber-500 transition-colors">
              <span className="sr-only">Twitter</span>
              <FiTwitter className="h-6 w-6" />
            </a>
            <a href="#" className="text-gray-400 hover:text-amber-500 transition-colors">
              <span className="sr-only">GitHub</span>
              <FiGithub className="h-6 w-6" />
            </a>
          </div>
          <div className="mt-8 md:mt-0 md:order-1 flex flex-col items-center md:items-start">
            <Link to="/" className="flex-shrink-0 flex items-center mb-4">
              <span className="font-bold text-xl tracking-tighter text-amber-600 dark:text-amber-400">
                Sikkim<span className="text-gray-800 dark:text-gray-100">Monasteries</span>
              </span>
            </Link>
            <p className="text-center md:text-left text-base text-gray-500 dark:text-gray-400 flex items-center">
              &copy; {new Date().getFullYear()} Sikkim Monastery Explorer. Made with <FiHeart className="mx-1 text-red-500" /> for the Himalayas.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
