import React, { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiSettings, FiStar, FiBookmark, FiLogOut, FiLoader, FiTrash2, FiExternalLink } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  orderBy 
} from 'firebase/firestore';
import { monasteries } from '../data/monasteries';

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [userReviews, setUserReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Fetch user-specific reviews from Firestore
    const q = query(
      collection(db, 'reviews'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviews = snapshot.docs.map(doc => {
        const data = doc.data();
        // Find monastery name from our local data
        const monastery = monasteries.find(m => m.id === data.monasteryId);
        
        return {
          id: doc.id,
          ...data,
          monasteryName: monastery?.name || 'Unknown Monastery',
          date: data.createdAt?.toDate().toLocaleDateString() || 'Recently'
        };
      });
      
      // Sort locally by date (newest first)
      const sorted = reviews.sort((a, b) => {
        const dateA = a.createdAt?.toDate().getTime() || 0;
        const dateB = b.createdAt?.toDate().getTime() || 0;
        return dateB - dateA;
      });

      setUserReviews(sorted);
      setLoading(false);
    }, (error) => {
      console.error("Dashboard error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (!user) {
    return <Navigate to="/auth" />;
  }

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
    } catch (error) {
      console.error("Error deleting review:", error);
      alert("Failed to delete review.");
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar */}
        <div className="w-full md:w-1/4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass rounded-3xl p-6 border border-gray-200 dark:border-gray-800 shadow-xl"
          >
            <div className="flex flex-col items-center text-center mb-8">
              <div className="h-20 w-20 rounded-full bg-amber-600 text-white flex items-center justify-center text-3xl font-bold mb-4 shadow-lg shadow-amber-600/20 border-4 border-white dark:border-gray-800">
                {getInitials(user.displayName)}
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white truncate w-full">{user.displayName}</h2>
              <p className="text-sm text-gray-500 truncate w-full">{user.email}</p>
            </div>

            <nav className="space-y-2">
              <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl bg-amber-600 text-white font-medium shadow-md">
                <FiUser /> <span>Profile</span>
              </button>
              <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <FiStar /> <span>My Reviews</span>
              </button>
              <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <FiSettings /> <span>Settings</span>
              </button>
              <button 
                onClick={logout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors mt-8 border border-transparent hover:border-red-200 dark:hover:border-red-900/40"
              >
                <FiLogOut /> <span>Log Out</span>
              </button>
            </nav>
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="w-full md:w-3/4 space-y-8">
          
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-3xl p-6 md:p-8 border border-gray-200 dark:border-gray-800 shadow-lg"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                <FiStar className="mr-3 text-amber-500" /> My Activity
              </h3>
              <div className="text-sm font-medium text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-full">
                {userReviews.length} Reviews
              </div>
            </div>
            
            {loading ? (
              <div className="flex justify-center py-20">
                <FiLoader className="animate-spin text-4xl text-amber-600" />
              </div>
            ) : userReviews.length > 0 ? (
              <div className="grid grid-cols-1 gap-6">
                <AnimatePresence>
                  {userReviews.map(review => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={review.id} 
                      className="group relative bg-white dark:bg-gray-900/40 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all hover:border-amber-200 dark:hover:border-amber-900/30"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                        <div>
                          <Link 
                            to={`/monastery/${review.monasteryId}`}
                            className="text-lg font-bold text-gray-900 dark:text-white hover:text-amber-600 transition-colors flex items-center"
                          >
                            {review.monasteryName}
                            <FiExternalLink className="ml-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                          </Link>
                          <span className="text-xs text-gray-500">{review.date}</span>
                        </div>
                        <div className="flex text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-lg font-bold text-sm">
                          <FiStar className="mr-1 mt-0.5 fill-current" /> {review.rating}
                        </div>
                      </div>
                      
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-4">
                        {review.text}
                      </p>
                      
                      <div className="flex justify-end pt-4 border-t border-gray-50 dark:border-gray-800">
                        <button 
                          onClick={() => handleDeleteReview(review.id)}
                          className="flex items-center space-x-1 text-sm text-gray-400 hover:text-red-500 transition-colors px-3 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <FiTrash2 className="mr-1" />
                          <span>Delete Review</span>
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-20 bg-gray-50 dark:bg-gray-900/30 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800">
                <FiStar className="mx-auto text-5xl text-gray-300 mb-4" />
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No reviews yet</h4>
                <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-xs mx-auto">
                  Your spiritual journey is just beginning. Share your experiences with others.
                </p>
                <Link 
                  to="/monasteries" 
                  className="inline-flex items-center text-amber-600 hover:text-amber-700 font-bold"
                >
                  Browse Monasteries
                </Link>
              </div>
            )}
          </motion.section>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
