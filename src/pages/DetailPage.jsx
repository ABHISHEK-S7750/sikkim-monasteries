import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FiMapPin, 
  FiStar, 
  FiArrowLeft, 
  FiShare2, 
  FiBookmark, 
  FiLoader,
  FiTrash2,
  FiUser
} from 'react-icons/fi';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import { monasteries } from '../data/monasteries';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { 
  collection, 
  addDoc, 
  deleteDoc,
  doc,
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';

// Fix Leaflet default marker icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const DetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const monastery = monasteries.find(m => m.id === id);

  const [review, setReview] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewsList, setReviewsList] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Fetch reviews in real-time
  useEffect(() => {
    if (!id) return;

    const q = query(
      collection(db, 'reviews'),
      where('monasteryId', '==', id)
      // We removed orderBy here to avoid requiring a composite index in Firebase Console
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviews = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // Format date if it exists
        date: doc.data().createdAt?.toDate().toLocaleDateString() || 'Just now',
        // Raw timestamp for local sorting
        createdAtRaw: doc.data().createdAt?.toDate().getTime() || Date.now()
      }));
      
      // Sort locally: Newest first
      const sortedReviews = reviews.sort((a, b) => b.createdAtRaw - a.createdAtRaw);
      
      setReviewsList(sortedReviews);
      setLoadingReviews(false);
    }, (error) => {
      console.error("Firestore error:", error);
      setLoadingReviews(false);
    });

    return () => unsubscribe();
  }, [id]);

  if (!monastery) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Monastery Not Found</h2>
          <Link to="/monasteries" className="text-amber-600 hover:underline">Return to Monasteries</Link>
        </div>
      </div>
    );
  }

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!review.trim() || isSubmitting) return;
    
    // Optimistic UI: We don't await the addDoc to avoid 'stuck' buttons due to server latency
    addDoc(collection(db, 'reviews'), {
      monasteryId: id,
      userId: user.uid,
      userName: user.displayName || 'Anonymous User',
      rating,
      text: review.trim(),
      createdAt: serverTimestamp()
    }).catch(error => {
      console.error("Error adding review: ", error);
      alert("Failed to submit review. Please check your connection.");
    });
    
    // Reset form immediately for a snappy user experience
    setReview('');
    setRating(5);
    setShowSuccess(true);
    
    // Hide success message after 3 seconds
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
    } catch (error) {
      console.error("Error deleting review: ", error);
      alert("Failed to delete review.");
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: monastery.name,
        text: `Check out ${monastery.name} in Sikkim!`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Hero Image Section */}
      <div className="relative h-[50vh] md:h-[60vh] w-full">
        <img 
          src={monastery.image} 
          alt={monastery.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
        
        <div className="absolute top-4 left-4 z-10">
          <Link to="/monasteries" className="flex items-center text-white bg-black/30 hover:bg-black/50 backdrop-blur-md px-4 py-2 rounded-full transition-colors">
            <FiArrowLeft className="mr-2" /> Back
          </Link>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">{monastery.name}</h1>
                <div className="flex items-center text-gray-200 mb-4">
                  <FiMapPin className="mr-2" />
                  <span className="text-lg">{monastery.location}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 mb-4 md:mb-0">
                <div className="flex items-center bg-amber-500 text-white px-3 py-1 rounded-lg font-bold">
                  <FiStar className="mr-1" /> {monastery.rating}
                </div>
                <button 
                  onClick={handleShare}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white p-3 rounded-full transition-colors"
                >
                  <FiShare2 />
                </button>
                <button 
                  onClick={() => setIsBookmarked(!isBookmarked)}
                  className={`${isBookmarked ? 'bg-amber-500 text-white' : 'bg-white/20 text-white'} hover:bg-amber-600 backdrop-blur-md p-3 rounded-full transition-colors`}
                >
                  <FiBookmark className={isBookmarked ? 'fill-current' : ''} />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 border-b pb-2 border-gray-200 dark:border-gray-800">About</h2>
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              {monastery.description}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 border-b pb-2 border-gray-200 dark:border-gray-800">History</h2>
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              {monastery.history}
            </p>
          </section>

          {/* Reviews Section */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 border-b pb-2 border-gray-200 dark:border-gray-800">Traveler Reviews</h2>
            
            {/* Add Review Form */}
            {user ? (
              showSuccess ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-8 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-6 rounded-xl text-center"
                >
                  <p className="text-green-800 dark:text-green-300 font-bold text-lg mb-1">Review Submitted!</p>
                  <p className="text-green-600 dark:text-green-400">Thank you for sharing your experience.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="mb-8 glass p-6 rounded-xl">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Write a Review</h3>
                  <div className="flex items-center mb-4">
                    <span className="mr-2 text-gray-700 dark:text-gray-300">Rating:</span>
                    {[1,2,3,4,5].map(star => (
                      <button 
                        type="button" 
                        key={star} 
                        onClick={() => setRating(star)}
                        className={`text-2xl focus:outline-none ${star <= rating ? 'text-amber-500' : 'text-gray-300 dark:text-gray-600'}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                  <textarea 
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white mb-4 focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    rows="3"
                    required
                  ></textarea>
                  <button 
                    type="submit"
                    className="w-full md:w-auto bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center shadow-lg shadow-amber-600/30 hover:shadow-amber-600/50 active:scale-95 border border-amber-500/20"
                  >
                    Submit Review
                  </button>
                </form>
              )
            ) : (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-6 rounded-xl mb-8 flex items-center justify-between">
                <p className="text-amber-800 dark:text-amber-300 font-medium">Log in to leave a review and share your experience.</p>
                <Link to="/auth" className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg font-medium transition-colors">
                  Login
                </Link>
              </div>
            )}

            {/* Reviews List */}
            <div className="space-y-6">
              {loadingReviews ? (
                <div className="flex justify-center py-12">
                  <FiLoader className="animate-spin text-3xl text-amber-600" />
                </div>
              ) : reviewsList.length > 0 ? (
                reviewsList.map(rev => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={rev.id} 
                    className="bg-white dark:bg-gray-900/50 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-700 dark:text-amber-400 font-bold mr-3 border border-amber-200 dark:border-amber-800">
                          {getInitials(rev.userName)}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white leading-none mb-1">{rev.userName}</h4>
                          <span className="text-xs text-gray-500">{rev.date}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <div className="flex text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-md text-sm font-bold">
                          <FiStar className="mr-1 mt-0.5 fill-current" /> {rev.rating}
                        </div>
                        {user && user.uid === rev.userId && (
                          <button 
                            onClick={() => handleDeleteReview(rev.id)}
                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            title="Delete review"
                          >
                            <FiTrash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {rev.text}
                    </p>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12 bg-gray-50 dark:bg-gray-900/30 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800">
                  <FiUser className="mx-auto text-4xl text-gray-300 mb-2" />
                  <p className="text-gray-500 dark:text-gray-400">No reviews yet. Be the first to share your experience!</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column - Map */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Location</h3>
            <div className="h-64 w-full rounded-xl overflow-hidden shadow-md border border-gray-200 dark:border-gray-800 relative z-0">
              <MapContainer 
                center={monastery.coordinates} 
                zoom={13} 
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%', zIndex: 1 }}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={monastery.coordinates} />
              </MapContainer>
            </div>
            
            <div className="mt-6 bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl border border-gray-100 dark:border-gray-800">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">Coordinates</h4>
              <p className="text-gray-600 dark:text-gray-400 font-mono text-sm">
                Lat: {monastery.coordinates[0]}<br/>
                Lng: {monastery.coordinates[1]}
              </p>
              
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${monastery.coordinates[0]},${monastery.coordinates[1]}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 block w-full text-center bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Open in Google Maps
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DetailPage;
