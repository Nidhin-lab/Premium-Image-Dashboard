// Mock image data - in production,  would come from backend
const mockImages = [
  {
    id: 1,
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop',
    title: 'Mountain Landscape',
    description: 'Beautiful mountain scenery',
    tags: ['nature', 'mountains', 'landscape']
  },
  {
    id: 2,
    url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&h=200&fit=crop',
    title: 'Forest Path',
    description: 'Serene forest walkway',
    tags: ['nature', 'forest', 'path']
  },
  {
    id: 3,
    url: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=300&h=200&fit=crop',
    title: 'Ocean Waves',
    description: 'Powerful ocean waves',
    tags: ['nature', 'ocean', 'waves']
  },
  {
    id: 4,
    url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=300&h=200&fit=crop',
    title: 'Sunset Sky',
    description: 'Dramatic sunset clouds',
    tags: ['nature', 'sunset', 'sky']
  },
  {
    id: 5,
    url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=800&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=300&h=200&fit=crop',
    title: 'Desert Landscape',
    description: 'Vast desert dunes',
    tags: ['nature', 'desert', 'landscape']
  },
  {
    id: 6,
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop',
    title: 'Alpine Lake',
    description: 'Crystal clear mountain lake',
    tags: ['nature', 'lake', 'mountains']
  }
];

// Simulate API delay for realistic experience
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const imageAPI = {
  // Get all images with pagination
  getImages: async (page = 1, limit = 6) => {
    await delay(800); // Simulate network delay
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedImages = mockImages.slice(startIndex, endIndex);

    return {
      images: paginatedImages,
      totalImages: mockImages.length,
      totalPages: Math.ceil(mockImages.length / limit),
      currentPage: page
    };
  },

  // Get single image by ID
  getImageById: async (id) => {
    await delay(500);
    const image = mockImages.find(img => img.id === parseInt(id));
    if (!image) {
      throw new Error('Image not found');
    }
    return image;
  },

  // Add annotation to image
  addAnnotation: async (imageId, annotation) => {
    await delay(600);
    // In a real app, this would save to database
    console.log('Annotation saved:', { imageId, annotation });
    return {
      id: Date.now(),
      imageId,
      ...annotation,
      createdAt: new Date().toISOString()
    };
  },

  // Get annotations for an image
  getAnnotations: async (imageId) => {
    await delay(400);
    // Mock annotations data
    return [
      {
        id: 1,
        x: 150,
        y: 200,
        width: 100,
        height: 80,
        label: 'Mountain Peak',
        createdAt: new Date().toISOString()
      }
    ];
  }
};
