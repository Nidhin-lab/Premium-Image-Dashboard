import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; // Added navigation
import { imageAPI } from '../services/api';
import Loading from '../components/Loading';

const PhotoGallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // grid or masonry
  const modalRef = useRef(null);

  // Added for annotation integration
  const [localImages, setLocalImages] = useState([]);
  const [showLocalImages, setShowLocalImages] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Load local images from localStorage (annotation integration)
  const loadLocalImages = useCallback(() => {
    const savedImages = JSON.parse(localStorage.getItem('galleryImages') || '[]');
    setLocalImages(savedImages);

    // Handle newly saved annotated image from annotation page
    if (location.state?.newImage) {
      const newImage = location.state.newImage;
      if (!savedImages.find(img => img.id === newImage.id)) {
        const updatedImages = [newImage, ...savedImages];
        setLocalImages(updatedImages);
        localStorage.setItem('galleryImages', JSON.stringify(updatedImages));
      }
    }
  }, [location.state]);

  // Lazy loading hook (your existing code)
  const loadImages = useCallback(async (pageNum = 1, reset = false) => {
    if (loading) return;

    setLoading(true);
    try {
      const response = await imageAPI.getImages(pageNum, 6);
      setImages(prev => reset ? response.images : [...prev, ...response.images]);
      setHasMore(response.currentPage < response.totalPages);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to load images:', error);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  // Initial load (enhanced with local images)
  useEffect(() => {
    loadImages(1, true);
    loadLocalImages(); // Load annotation images
  }, [loadLocalImages]);

  // Combined images from API and localStorage
  const allImages = showLocalImages ? localImages : [...localImages, ...images];

  // Filter images based on search (enhanced for annotations)
  const filteredImages = allImages.filter(image => 
    (image.title || image.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (image.tags || []).some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (image.description || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Navigate to annotation page
  const handleAnnotateImage = (image) => {
    navigate('/annotations', { 
      state: { selectedImage: image.url } 
    });
  };

  // Delete local image (for annotated images)
  const handleDeleteLocalImage = (imageId) => {
    if (confirm('Are you sure you want to delete this image?')) {
      const updatedImages = localImages.filter(img => img.id !== imageId);
      setLocalImages(updatedImages);
      localStorage.setItem('galleryImages', JSON.stringify(updatedImages));
    }
  };

  // Download image
  const downloadImage = (image) => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = image.name || image.title || `image_${image.id}.png`;
    link.click();
  };

  // Image lazy loading component (enhanced with annotation features)
  const LazyImage = ({ src, thumbnail, alt, className, onClick, image, isLocal = false }) => {
    const [imageSrc, setImageSrc] = useState(thumbnail || src);
    const [isLoaded, setIsLoaded] = useState(false);
    const imgRef = useRef();

    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setImageSrc(src);
            observer.disconnect();
          }
        },
        { threshold: 0.1 }
      );

      if (imgRef.current) {
        observer.observe(imgRef.current);
      }

      return () => observer.disconnect();
    }, [src]);

    return (
      <div className="relative overflow-hidden group">
        <img
          ref={imgRef}
          src={imageSrc}
          alt={alt}
          className={`${className} transition-all duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setIsLoaded(true)}
          onClick={onClick}
        />
        {!isLoaded && (
          <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-lg"></div>
        )}

        {/* Annotation Badge */}
        {image?.isAnnotated && (
          <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
            ✓ {image.annotations || 0}
          </div>
        )}

        {/* Hover overlay with annotation features */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="text-white text-center">
            <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
            </svg>
            <p className="text-sm font-medium">View Full Size</p>
          </div>
        </div>

        {/* Action Buttons for Local Images */}
        {isLocal && (
          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleAnnotateImage(image);
              }}
              className="px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-medium transition-colors"
              title="Annotate Image"
            >
              🎯
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                downloadImage(image);
              }}
              className="px-2 py-1 bg-green-500 hover:bg-green-600 text-white rounded text-xs font-medium transition-colors"
              title="Download"
            >
              📥
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteLocalImage(image.id);
              }}
              className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-medium transition-colors"
              title="Delete"
            >
              🗑️
            </button>
          </div>
        )}
      </div>
    );
  };

  // Image modal component (enhanced with annotation features)
  const ImageModal = ({ image, onClose }) => {
    const isLocal = localImages.some(img => img.id === image.id);

    useEffect(() => {
      const handleEscape = (e) => {
        if (e.key === 'Escape') onClose();
      };
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    if (!image) return null;

    return (
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <div 
          className="max-w-4xl max-h-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative">
            <img
              src={image.url}
              alt={image.title || image.name}
              className="w-full h-auto max-h-[70vh] object-contain"
            />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Annotation badge in modal */}
            {image.isAnnotated && (
              <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                ✓ {image.annotations || 0} annotations
              </div>
            )}
          </div>
          <div className="p-6">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
              {image.title || image.name || 'Untitled'}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {image.description || 'No description available'}
            </p>

            {/* Display tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {(image.tags || []).map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium"
                >
                  #{tag}
                </span>
              ))}
              {image.isAnnotated && (
                <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full text-sm font-medium">
                  #annotated
                </span>
              )}
            </div>

            {/* Action buttons in modal */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  onClose();
                  handleAnnotateImage(image);
                }}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
              >
                🎯 Annotate
              </button>

              <button
                onClick={() => downloadImage(image)}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors font-medium"
              >
                📥 Download
              </button>

              {isLocal && (
                <button
                  onClick={() => {
                    onClose();
                    handleDeleteLocalImage(image.id);
                  }}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium"
                >
                  🗑️ Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header (enhanced with annotation info) */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          🖼️ Premium Photo Gallery
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-4">
          Explore our curated collection with advanced annotation features
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          ⚡ Developed by Nidhin R ⚡ - Professional Image Management
        </p>
      </div>

      {/* Enhanced Controls */}
      <div className="glass-effect rounded-2xl p-6 border border-white/20 dark:border-gray-700/50">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Search (your existing code) */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search images..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/50 dark:bg-gray-800/50 border-2 border-gray-200/50 dark:border-gray-600/50 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
            />
          </div>

          {/* New annotation controls */}
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => setShowLocalImages(!showLocalImages)}
              className={`px-4 py-2 rounded-lg transition-colors font-medium ${
                showLocalImages 
                  ? 'bg-purple-500 text-white' 
                  : 'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300'
              }`}
            >
              {showLocalImages ? '📸 Show API Images' : '🎯 Show My Images'} ({localImages.length})
            </button>

            <button
              onClick={() => navigate('/annotations')}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
            >
              🎯 New Annotation
            </button>
          </div>

          {/* View Mode Toggle (your existing code) */}
          <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-4 py-2 rounded-md transition-all duration-200 ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('masonry')}
              className={`px-4 py-2 rounded-md transition-all duration-200 ${
                viewMode === 'masonry'
                  ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7H5m14 4H5m8 10H5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Panel */}
      {localImages.length > 0 && (
        <div className="glass-effect rounded-2xl p-4 border border-white/20 dark:border-gray-700/50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{localImages.length}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">My Images</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {localImages.filter(img => img.isAnnotated).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Annotated</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {localImages.reduce((sum, img) => sum + (img.annotations || 0), 0)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Annotations</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{images.length}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">API Images</div>
            </div>
          </div>
        </div>
      )}

      {/* Image Grid (enhanced with annotation support) */}
      <div className={`grid gap-6 ${
        viewMode === 'grid' 
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
          : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
      }`}>
        {filteredImages.map((image, index) => {
          const isLocal = localImages.some(img => img.id === image.id);
          return (
            <div
              key={image.id}
              className={`glass-effect rounded-2xl overflow-hidden border border-white/20 dark:border-gray-700/50 hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer ${
                viewMode === 'masonry' ? (index % 4 === 1 || index % 4 === 2 ? 'md:row-span-2' : '') : ''
              }`}
              onClick={() => setSelectedImage(image)}
            >
              <LazyImage
                src={image.url}
                thumbnail={image.thumbnail}
                alt={image.title || image.name}
                className={`w-full object-cover ${
                  viewMode === 'grid' ? 'h-48' : 'h-32'
                } ${index % 4 === 1 || index % 4 === 2 ? 'md:h-64' : ''}`}
                image={image}
                isLocal={isLocal}
              />
              <div className="p-4">
                <h3 className="font-bold text-gray-800 dark:text-white mb-2 line-clamp-1">
                  {image.title || image.name || `Image ${index + 1}`}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                  {image.description || (image.isAnnotated ? `Annotated image with ${image.annotations || 0} annotations` : 'No description available')}
                </p>
                <div className="flex flex-wrap gap-1">
                  {(image.tags || []).slice(0, 2).map((tag, tagIndex) => (
                    <span
                      key={tagIndex}
                      className="px-2 py-1 bg-blue-100/50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded text-xs"
                    >
                      #{tag}
                    </span>
                  ))}
                  {image.isAnnotated && (
                    <span className="px-2 py-1 bg-green-100/50 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded text-xs">
                      📝 {image.annotations || 0}
                    </span>
                  )}
                  {(image.tags || []).length > 2 && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      +{(image.tags || []).length - 2} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Load More Button (your existing code - only for API images) */}
      {hasMore && !searchTerm && !showLocalImages && (
        <div className="text-center">
          <button
            onClick={() => loadImages(page + 1)}
            disabled={loading}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? (
              <div className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading More...
              </div>
            ) : (
              'Load More Images'
            )}
          </button>
        </div>
      )}

      {/* No Results (enhanced) */}
      {filteredImages.length === 0 && !loading && searchTerm && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-2xl font-bold text-gray-600 dark:text-gray-400 mb-2">No images found</h3>
          <p className="text-gray-500 dark:text-gray-500 mb-4">Try adjusting your search terms</p>
          <button
            onClick={() => navigate('/annotations')}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
          >
            🎯 Create Annotated Image
          </button>
        </div>
      )}

      {/* No local images message */}
      {showLocalImages && localImages.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎯</div>
          <h3 className="text-2xl font-bold text-gray-600 dark:text-gray-400 mb-2">No annotated images yet</h3>
          <p className="text-gray-500 dark:text-gray-500 mb-4">Start by creating your first annotation</p>
          <button
            onClick={() => navigate('/annotations')}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
          >
            🎯 Start Annotating
          </button>
        </div>
      )}

      {/* Image Modal (enhanced) */}
      {selectedImage && (
        <ImageModal 
          image={selectedImage} 
          onClose={() => setSelectedImage(null)} 
        />
      )}

      {/* Loading overlay (your existing code) */}
      {loading && images.length === 0 && (
        <Loading message="Loading stunning images..." />
      )}
    </div>
  );
};

export default PhotoGallery;
