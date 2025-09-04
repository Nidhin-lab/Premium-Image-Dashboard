import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLocation, useNavigate } from 'react-router-dom';

const ImageAnnotation = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [originalImage, setOriginalImage] = useState(null);
  const [annotations, setAnnotations] = useState([]);
  const [selectedTool, setSelectedTool] = useState('rectangle');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState([]);
  const [currentAnnotation, setCurrentAnnotation] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [showGallery, setShowGallery] = useState(true);
  const [annotationColor, setAnnotationColor] = useState('#ff6b6b');
  const [selectedAnnotationId, setSelectedAnnotationId] = useState(null);
  const [showTextInput, setShowTextInput] = useState(false);
  const [textInput, setTextInput] = useState('');
  const { theme } = useTheme();

  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const fileInputRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Load gallery images on mount
  useEffect(() => {
    const savedImages = JSON.parse(localStorage.getItem('galleryImages') || '[]');
    setGalleryImages(savedImages);

    // Check if image was passed from gallery
    if (location.state?.selectedImage) {
      setSelectedImage(location.state.selectedImage);
      setOriginalImage(location.state.selectedImage);
      setShowGallery(false);
    }
  }, [location]);

  // Load jsPDF dynamically
  const loadJsPDF = async () => {
    if (window.jsPDF) return window.jsPDF;

    try {
      // Load jsPDF from CDN
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.onload = () => {
        window.jsPDF = window.jspdf.jsPDF;
      };
      document.head.appendChild(script);

      return new Promise((resolve) => {
        const checkJsPDF = () => {
          if (window.jsPDF) {
            resolve(window.jsPDF);
          } else {
            setTimeout(checkJsPDF, 100);
          }
        };
        checkJsPDF();
      });
    } catch (error) {
      console.error('Failed to load jsPDF:', error);
      return null;
    }
  };

  const tools = [
    { id: 'rectangle', name: 'Rectangle', icon: '⬛' },
    { id: 'circle', name: 'Circle', icon: '⭕' },
    { id: 'freehand', name: 'Freehand', icon: '✏️' }
  ];

  const colors = [
    '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', 
    '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd'
  ];

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target.result);
        setOriginalImage(e.target.result);
        setShowGallery(false);
        setAnnotations([]);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectFromGallery = (image) => {
    setSelectedImage(image.url || image);
    setOriginalImage(image.url || image);
    setShowGallery(false);
    setAnnotations([]);
  };

  const getMousePos = useCallback((e) => {
    const rect = imageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };

    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }, []);

  const handleMouseDown = useCallback((e) => {
    if (!selectedImage || showTextInput) return;

    const pos = getMousePos(e);
    setIsDrawing(true);

    if (selectedTool === 'freehand') {
      setCurrentPath([pos]);
    } else {
      const newAnnotation = {
        id: Date.now(),
        type: selectedTool,
        startX: pos.x,
        startY: pos.y,
        endX: pos.x,
        endY: pos.y,
        color: annotationColor,
        label: '',
        path: selectedTool === 'freehand' ? [pos] : null
      };
      setCurrentAnnotation(newAnnotation);
    }
  }, [selectedImage, selectedTool, getMousePos, annotationColor, showTextInput]);

  const handleMouseMove = useCallback((e) => {
    if (!isDrawing) return;

    const pos = getMousePos(e);

    if (selectedTool === 'freehand') {
      setCurrentPath(prev => [...prev, pos]);
      if (currentAnnotation) {
        setCurrentAnnotation(prev => ({
          ...prev,
          path: [...(prev.path || []), pos]
        }));
      }
    } else if (currentAnnotation) {
      setCurrentAnnotation(prev => ({
        ...prev,
        endX: pos.x,
        endY: pos.y
      }));
    }
  }, [isDrawing, selectedTool, currentAnnotation, getMousePos]);

  const handleMouseUp = useCallback(() => {
    if (!isDrawing) return;

    if (selectedTool === 'freehand' && currentPath.length > 1) {
      const newAnnotation = {
        id: Date.now(),
        type: 'freehand',
        path: currentPath,
        color: annotationColor,
        label: ''
      };
      setAnnotations(prev => [...prev, newAnnotation]);
      setCurrentPath([]);
    } else if (currentAnnotation) {
      setAnnotations(prev => [...prev, currentAnnotation]);
      setCurrentAnnotation(null);
    }

    setIsDrawing(false);
  }, [isDrawing, selectedTool, currentPath, currentAnnotation, annotationColor]);

  const addTextToAnnotation = (annotationId) => {
    setSelectedAnnotationId(annotationId);
    setShowTextInput(true);
    const annotation = annotations.find(a => a.id === annotationId);
    setTextInput(annotation?.label || '');
  };

  const saveTextLabel = () => {
    if (selectedAnnotationId) {
      setAnnotations(prev => prev.map(annotation => 
        annotation.id === selectedAnnotationId 
          ? { ...annotation, label: textInput }
          : annotation
      ));
    }
    setShowTextInput(false);
    setSelectedAnnotationId(null);
    setTextInput('');
  };

  const deleteAnnotation = (id) => {
    setAnnotations(prev => prev.filter(ann => ann.id !== id));
  };

  const saveToGallery = async () => {
    if (!selectedImage || annotations.length === 0) {
      alert('Please add some annotations before saving!');
      return;
    }

    try {
      // Create canvas to combine image and annotations
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        // Draw original image
        ctx.drawImage(img, 0, 0);

        // Draw annotations
        const rect = imageRef.current.getBoundingClientRect();
        const scaleX = img.width / rect.width;
        const scaleY = img.height / rect.height;

        annotations.forEach(annotation => {
          ctx.strokeStyle = annotation.color;
          ctx.fillStyle = annotation.color + '40';
          ctx.lineWidth = 3;
          ctx.font = 'bold 20px Arial';

          if (annotation.type === 'rectangle') {
            const width = (annotation.endX - annotation.startX) * scaleX;
            const height = (annotation.endY - annotation.startY) * scaleY;
            const x = annotation.startX * scaleX;
            const y = annotation.startY * scaleY;

            ctx.strokeRect(x, y, width, height);
            ctx.fillRect(x, y, width, height);

            if (annotation.label) {
              ctx.fillStyle = annotation.color;
              ctx.fillText(annotation.label, x, y - 5);
            }
          } else if (annotation.type === 'circle') {
            const centerX = ((annotation.startX + annotation.endX) / 2) * scaleX;
            const centerY = ((annotation.startY + annotation.endY) / 2) * scaleY;
            const radius = Math.abs(annotation.endX - annotation.startX) * scaleX / 2;

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.fill();

            if (annotation.label) {
              ctx.fillStyle = annotation.color;
              ctx.fillText(annotation.label, centerX - 20, centerY - radius - 5);
            }
          } else if (annotation.type === 'freehand' && annotation.path) {
            ctx.beginPath();
            ctx.moveTo(annotation.path[0].x * scaleX, annotation.path[0].y * scaleY);
            annotation.path.forEach(point => {
              ctx.lineTo(point.x * scaleX, point.y * scaleY);
            });
            ctx.stroke();

            if (annotation.label && annotation.path.length > 0) {
              ctx.fillStyle = annotation.color;
              ctx.fillText(annotation.label, annotation.path[0].x * scaleX, annotation.path[0].y * scaleY - 5);
            }
          }
        });

        // Convert to blob and save to PhotoGallery
        canvas.toBlob(blob => {
          const reader = new FileReader();
          reader.onload = () => {
            const annotatedImageUrl = reader.result;
            const newImage = {
              id: Date.now(),
              url: annotatedImageUrl,
              name: `Annotated_${Date.now()}.png`,
              uploadDate: new Date().toISOString(),
              annotations: annotations.length,
              isAnnotated: true,
              developer: 'Developed by Nidhin R'
            };

            const existingImages = JSON.parse(localStorage.getItem('galleryImages') || '[]');
            const updatedImages = [newImage, ...existingImages];
            localStorage.setItem('galleryImages', JSON.stringify(updatedImages));

            alert(`✅ Annotated image saved to PhotoGallery with ${annotations.length} annotations!`);
            setGalleryImages(updatedImages);

            // Navigate to PhotoGallery to show saved image
            navigate('/gallery', { state: { newImage: newImage } });
          };
          reader.readAsDataURL(blob);
        }, 'image/png');
      };

      img.src = originalImage;
    } catch (error) {
      console.error('Error saving annotated image:', error);
      alert('Error saving image. Please try again.');
    }
  };

  const exportAsJPG = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Draw annotations (same logic as saveToGallery)
      const rect = imageRef.current.getBoundingClientRect();
      const scaleX = img.width / rect.width;
      const scaleY = img.height / rect.height;

      annotations.forEach(annotation => {
        ctx.strokeStyle = annotation.color;
        ctx.fillStyle = annotation.color + '40';
        ctx.lineWidth = 3;
        ctx.font = 'bold 20px Arial';

        if (annotation.type === 'rectangle') {
          const width = (annotation.endX - annotation.startX) * scaleX;
          const height = (annotation.endY - annotation.startY) * scaleY;
          const x = annotation.startX * scaleX;
          const y = annotation.startY * scaleY;

          ctx.strokeRect(x, y, width, height);
          if (annotation.label) {
            ctx.fillStyle = annotation.color;
            ctx.fillText(annotation.label, x, y - 5);
          }
        } else if (annotation.type === 'circle') {
          const centerX = ((annotation.startX + annotation.endX) / 2) * scaleX;
          const centerY = ((annotation.startY + annotation.endY) / 2) * scaleY;
          const radius = Math.abs(annotation.endX - annotation.startX) * scaleX / 2;

          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
          ctx.stroke();

          if (annotation.label) {
            ctx.fillStyle = annotation.color;
            ctx.fillText(annotation.label, centerX - 20, centerY - radius - 5);
          }
        } else if (annotation.type === 'freehand' && annotation.path) {
          ctx.beginPath();
          ctx.moveTo(annotation.path[0].x * scaleX, annotation.path[0].y * scaleY);
          annotation.path.forEach(point => {
            ctx.lineTo(point.x * scaleX, point.y * scaleY);
          });
          ctx.stroke();

          if (annotation.label && annotation.path.length > 0) {
            ctx.fillStyle = annotation.color;
            ctx.fillText(annotation.label, annotation.path[0].x * scaleX, annotation.path[0].y * scaleY - 5);
          }
        }
      });

      // Download as JPG
      canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `annotated_image_by_nidhin_${Date.now()}.jpg`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/jpeg', 0.9);
    };

    img.src = originalImage;
  };

  const exportAsPDF = async () => {
    try {
      const jsPDF = await loadJsPDF();
      if (!jsPDF) {
        alert('Failed to load PDF library. Please try again.');
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Set canvas size
        canvas.width = img.width;
        canvas.height = img.height;

        // White background
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw image
        ctx.drawImage(img, 0, 0);

        // Draw annotations
        const rect = imageRef.current.getBoundingClientRect();
        const scaleX = img.width / rect.width;
        const scaleY = img.height / rect.height;

        annotations.forEach(annotation => {
          ctx.strokeStyle = annotation.color;
          ctx.fillStyle = annotation.color + '40';
          ctx.lineWidth = 3;
          ctx.font = 'bold 20px Arial';

          if (annotation.type === 'rectangle') {
            const width = (annotation.endX - annotation.startX) * scaleX;
            const height = (annotation.endY - annotation.startY) * scaleY;
            const x = annotation.startX * scaleX;
            const y = annotation.startY * scaleY;

            ctx.strokeRect(x, y, width, height);
            if (annotation.label) {
              ctx.fillStyle = annotation.color;
              ctx.fillText(annotation.label, x, y - 5);
            }
          } else if (annotation.type === 'circle') {
            const centerX = ((annotation.startX + annotation.endX) / 2) * scaleX;
            const centerY = ((annotation.startY + annotation.endY) / 2) * scaleY;
            const radius = Math.abs(annotation.endX - annotation.startX) * scaleX / 2;

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            ctx.stroke();

            if (annotation.label) {
              ctx.fillStyle = annotation.color;
              ctx.fillText(annotation.label, centerX - 20, centerY - radius - 5);
            }
          } else if (annotation.type === 'freehand' && annotation.path) {
            ctx.beginPath();
            ctx.moveTo(annotation.path[0].x * scaleX, annotation.path[0].y * scaleY);
            annotation.path.forEach(point => {
              ctx.lineTo(point.x * scaleX, point.y * scaleY);
            });
            ctx.stroke();

            if (annotation.label && annotation.path.length > 0) {
              ctx.fillStyle = annotation.color;
              ctx.fillText(annotation.label, annotation.path[0].x * scaleX, annotation.path[0].y * scaleY - 5);
            }
          }
        });

        // Create PDF
        const imgData = canvas.toDataURL('image/jpeg', 1.0);

        // Calculate PDF dimensions
        const pdfWidth = 210; // A4 width in mm
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        const pdf = new jsPDF('p', 'mm', 'a4');

        // Add header
        pdf.setFontSize(16);
        pdf.setTextColor(40);
        pdf.text('Annotated Image Report', 20, 20);

        pdf.setFontSize(10);
        pdf.text('⚡ Developed by Nidhin R ⚡', 20, 30);
        pdf.text(`Date: ${new Date().toLocaleDateString()}`, 20, 35);
        pdf.text(`Total Annotations: ${annotations.length}`, 20, 40);

        // Add image
        const yPosition = 50;
        const maxWidth = 170; // Max width for image in PDF
        const maxHeight = 200; // Max height for image in PDF

        let finalWidth = pdfWidth - 40;
        let finalHeight = pdfHeight;

        // Scale down if too large
        if (finalWidth > maxWidth) {
          finalWidth = maxWidth;
          finalHeight = (canvas.height * maxWidth) / canvas.width;
        }

        if (finalHeight > maxHeight) {
          finalHeight = maxHeight;
          finalWidth = (canvas.width * maxHeight) / canvas.height;
        }

        pdf.addImage(imgData, 'JPEG', 20, yPosition, finalWidth, finalHeight);

        // Add annotation details
        let yPos = yPosition + finalHeight + 20;

        if (annotations.length > 0) {
          pdf.setFontSize(12);
          pdf.text('Annotation Details:', 20, yPos);
          yPos += 10;

          pdf.setFontSize(10);
          annotations.forEach((annotation, index) => {
            if (yPos > 270) { // Check if we need a new page
              pdf.addPage();
              yPos = 20;
            }

            const label = annotation.label || `${annotation.type} ${index + 1}`;
            pdf.text(`${index + 1}. ${label} (${annotation.type})`, 25, yPos);
            yPos += 5;
          });
        }

        // Save PDF
        pdf.save(`annotated_report_by_nidhin_${Date.now()}.pdf`);
      };

      img.src = originalImage;
    } catch (error) {
      console.error('Error creating PDF:', error);
      alert('Error creating PDF. Please try again.');
    }
  };

  const renderAnnotation = (annotation) => {
    if (annotation.type === 'rectangle') {
      const width = Math.abs(annotation.endX - annotation.startX);
      const height = Math.abs(annotation.endY - annotation.startY);
      const left = Math.min(annotation.startX, annotation.endX);
      const top = Math.min(annotation.startY, annotation.endY);

      return (
        <div key={annotation.id} className="annotation-group">
          <div
            className="annotation-rectangle"
            style={{
              position: 'absolute',
              left: `${left}px`,
              top: `${top}px`,
              width: `${width}px`,
              height: `${height}px`,
              border: `2px solid ${annotation.color}`,
              backgroundColor: `${annotation.color}20`,
              cursor: 'pointer'
            }}
            onClick={() => addTextToAnnotation(annotation.id)}
          />
          {annotation.label && (
            <div
              className="annotation-label"
              style={{
                position: 'absolute',
                left: `${left}px`,
                top: `${top - 25}px`,
                background: annotation.color,
                color: 'white',
                padding: '2px 6px',
                fontSize: '12px',
                borderRadius: '3px',
                fontWeight: 'bold',
                pointerEvents: 'none'
              }}
            >
              {annotation.label}
            </div>
          )}
        </div>
      );
    } else if (annotation.type === 'circle') {
      const centerX = (annotation.startX + annotation.endX) / 2;
      const centerY = (annotation.startY + annotation.endY) / 2;
      const radius = Math.abs(annotation.endX - annotation.startX) / 2;

      return (
        <div key={annotation.id} className="annotation-group">
          <div
            className="annotation-circle"
            style={{
              position: 'absolute',
              left: `${centerX - radius}px`,
              top: `${centerY - radius}px`,
              width: `${radius * 2}px`,
              height: `${radius * 2}px`,
              border: `2px solid ${annotation.color}`,
              borderRadius: '50%',
              backgroundColor: `${annotation.color}20`,
              cursor: 'pointer'
            }}
            onClick={() => addTextToAnnotation(annotation.id)}
          />
          {annotation.label && (
            <div
              className="annotation-label"
              style={{
                position: 'absolute',
                left: `${centerX - 20}px`,
                top: `${centerY - radius - 25}px`,
                background: annotation.color,
                color: 'white',
                padding: '2px 6px',
                fontSize: '12px',
                borderRadius: '3px',
                fontWeight: 'bold',
                pointerEvents: 'none'
              }}
            >
              {annotation.label}
            </div>
          )}
        </div>
      );
    } else if (annotation.type === 'freehand' && annotation.path) {
      return (
        <svg
          key={annotation.id}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none'
          }}
        >
          <path
            d={`M ${annotation.path.map(p => `${p.x} ${p.y}`).join(' L ')}`}
            stroke={annotation.color}
            strokeWidth="3"
            fill="none"
            style={{ cursor: 'pointer', pointerEvents: 'all' }}
            onClick={() => addTextToAnnotation(annotation.id)}
          />
          {annotation.label && annotation.path.length > 0 && (
            <text
              x={annotation.path[0].x}
              y={annotation.path[0].y - 5}
              fill={annotation.color}
              fontSize="12"
              fontWeight="bold"
            >
              {annotation.label}
            </text>
          )}
        </svg>
      );
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 p-6`}>
      {/* Header */}
      <div className="glass-effect rounded-2xl p-6 mb-6 border border-white/20 dark:border-gray-700/50">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              🎯 Advanced Image Annotator
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              ⚡ Developed by Nidhin R ⚡ - Professional Annotation Tool
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => setShowGallery(!showGallery)}
              className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors font-medium"
            >
              🖼️ {showGallery ? 'Hide' : 'Show'} Gallery
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
            >
              📸 Upload New
            </button>

            <button
              onClick={saveToGallery}
              disabled={annotations.length === 0}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded-lg transition-colors font-medium"
            >
              💾 Save to PhotoGallery
            </button>
          </div>
        </div>
      </div>

      {/* Gallery Selection */}
      {showGallery && (
        <div className="glass-effect rounded-2xl p-6 mb-6 border border-white/20 dark:border-gray-700/50">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">📸 Select from PhotoGallery</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {galleryImages.map((image, index) => (
              <div
                key={index}
                className="relative cursor-pointer group"
                onClick={() => selectFromGallery(image)}
              >
                <img
                  src={image.url || image}
                  alt={`Gallery ${index}`}
                  className="w-full h-24 object-cover rounded-lg group-hover:scale-105 transition-transform"
                />
                {image.isAnnotated && (
                  <div className="absolute top-1 right-1 bg-green-500 text-white text-xs px-1 rounded">
                    ✓ {image.annotations}
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-white text-xs rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  Click to annotate
                </div>
              </div>
            ))}
            {galleryImages.length === 0 && (
              <div className="col-span-full text-center text-gray-500 py-8">
                No images in PhotoGallery yet. Upload some images first!
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Tools Panel */}
        <div className="glass-effect rounded-2xl p-6 border border-white/20 dark:border-gray-700/50">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">🛠️ Annotation Tools</h3>

          <div className="space-y-3 mb-6">
            {tools.map(tool => (
              <button
                key={tool.id}
                onClick={() => setSelectedTool(tool.id)}
                className={`w-full p-3 rounded-lg transition-all text-left flex items-center gap-3 ${
                  selectedTool === tool.id
                    ? 'bg-blue-500 text-white shadow-lg transform scale-105'
                    : 'bg-white/50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white/70 hover:scale-102'
                }`}
              >
                <span className="text-xl">{tool.icon}</span>
                <span className="font-medium">{tool.name}</span>
              </button>
            ))}
          </div>

          {/* Color Picker */}
          <div className="mb-6">
            <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-2">🎨 Colors</h4>
            <div className="grid grid-cols-4 gap-2">
              {colors.map(color => (
                <button
                  key={color}
                  onClick={() => setAnnotationColor(color)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                    annotationColor === color ? 'border-gray-800 shadow-lg scale-110' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <div className="text-center mt-2 text-sm text-gray-600 dark:text-gray-400">
              Selected: <span style={{ color: annotationColor }}>●</span>
            </div>
          </div>

          {/* Export Options */}
          <div className="space-y-2">
            <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-2">📤 Export Options</h4>
            <button
              onClick={exportAsJPG}
              disabled={annotations.length === 0}
              className="w-full p-3 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white rounded-lg transition-all text-sm font-medium hover:scale-105"
            >
              📄 Export as JPG
            </button>
            <button
              onClick={exportAsPDF}
              disabled={annotations.length === 0}
              className="w-full p-3 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white rounded-lg transition-all text-sm font-medium hover:scale-105"
            >
              📋 Export as PDF Report
            </button>
          </div>
        </div>

        {/* Main Canvas */}
        <div className="lg:col-span-2">
          <div className="glass-effect rounded-2xl p-6 border border-white/20 dark:border-gray-700/50">
            {!selectedImage ? (
              <div 
                className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-12 text-center cursor-pointer hover:border-blue-500 transition-colors min-h-[400px] flex items-center justify-center"
                onClick={() => fileInputRef.current?.click()}
              >
                <div>
                  <div className="text-6xl mb-4">📸</div>
                  <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Select image from PhotoGallery or upload new
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Click to browse files or select from gallery above
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative">
                <img
                  ref={imageRef}
                  src={selectedImage}
                  alt="Annotation target"
                  className="max-w-full h-auto rounded-lg shadow-lg cursor-crosshair"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  draggable={false}
                />

                {/* Render annotations */}
                {annotations.map(renderAnnotation)}

                {/* Render current annotation being drawn */}
                {currentAnnotation && renderAnnotation(currentAnnotation)}

                {/* Render current freehand path */}
                {selectedTool === 'freehand' && currentPath.length > 1 && (
                  <svg
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      pointerEvents: 'none'
                    }}
                  >
                    <path
                      d={`M ${currentPath.map(p => `${p.x} ${p.y}`).join(' L ')}`}
                      stroke={annotationColor}
                      strokeWidth="3"
                      fill="none"
                    />
                  </svg>
                )}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Properties Panel */}
        <div className="glass-effect rounded-2xl p-6 border border-white/20 dark:border-gray-700/50">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">⚙️ Properties</h3>

          {/* Statistics */}
          <div className="space-y-3 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Total Annotations:</span>
              <span className="font-bold text-blue-600">{annotations.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Active Tool:</span>
              <span className="font-medium">{tools.find(t => t.id === selectedTool)?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">With Labels:</span>
              <span className="font-bold text-green-600">{annotations.filter(a => a.label).length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Current Color:</span>
              <span style={{ color: annotationColor }}>●</span>
            </div>
          </div>

          {/* Annotations List */}
          <div>
            <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-3">📋 Annotations</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {annotations.map((annotation, index) => (
                <div
                  key={annotation.id}
                  className="p-3 bg-white/50 dark:bg-gray-700/50 rounded-lg flex justify-between items-center border-l-4 hover:bg-white/70 transition-colors"
                  style={{ borderLeftColor: annotation.color }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{tools.find(t => t.id === annotation.type)?.icon}</span>
                    <span className="text-sm font-medium truncate">
                      {annotation.label || `${annotation.type} ${index + 1}`}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => addTextToAnnotation(annotation.id)}
                      className="text-blue-500 hover:text-blue-600 text-sm hover:scale-110 transition-transform"
                      title="Add/Edit Label"
                    >
                      📝
                    </button>
                    <button
                      onClick={() => deleteAnnotation(annotation.id)}
                      className="text-red-500 hover:text-red-600 text-sm hover:scale-110 transition-transform"
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
              {annotations.length === 0 && (
                <p className="text-gray-500 text-sm text-center py-4">
                  No annotations yet. Start by selecting a tool and drawing on the image.
                </p>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 space-y-2">
            <button
              onClick={() => setAnnotations([])}
              disabled={annotations.length === 0}
              className="w-full p-3 bg-red-500/20 text-red-600 rounded-lg hover:bg-red-500/30 transition-colors disabled:opacity-50 font-medium"
            >
              🗑️ Clear All Annotations
            </button>
            <button
              onClick={() => navigate('/gallery')}
              className="w-full p-3 bg-purple-500/20 text-purple-600 rounded-lg hover:bg-purple-500/30 transition-colors font-medium"
            >
              🖼️ Go to PhotoGallery
            </button>
          </div>
        </div>
      </div>

      {/* Text Input Modal */}
      {showTextInput && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-effect rounded-2xl p-6 max-w-md w-full mx-4 border border-white/20">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
              📝 Add Text Label
            </h3>
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Enter label text..."
              className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white mb-4"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && saveTextLabel()}
            />
            <div className="flex gap-3">
              <button
                onClick={saveTextLabel}
                className="flex-1 p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
              >
                ✅ Save Label
              </button>
              <button
                onClick={() => setShowTextInput(false)}
                className="flex-1 p-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium"
              >
                ❌ Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 glass-effect rounded-2xl p-4 border border-white/20 dark:border-gray-700/50">
        <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-2">💡 How to Use</h4>
        <div className="text-sm text-gray-600 dark:text-gray-400 grid md:grid-cols-3 gap-4">
          <div>
            <p><strong>📸 Input:</strong> Select from PhotoGallery or upload new image</p>
            <p><strong>🛠️ Tools:</strong> Choose Rectangle, Circle, or Freehand</p>
          </div>
          <div>
            <p><strong>✏️ Draw:</strong> Click and drag to create annotations</p>
            <p><strong>📝 Label:</strong> Click any annotation to add text labels</p>
          </div>
          <div>
            <p><strong>💾 Save:</strong> Save annotated image to PhotoGallery</p>
            <p><strong>📤 Export:</strong> Download as JPG or PDF report</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageAnnotation;
