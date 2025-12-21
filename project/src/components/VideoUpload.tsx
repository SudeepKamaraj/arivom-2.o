import React, { useState } from 'react';
import { Upload, Video, CheckCircle, AlertCircle, Loader, X } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

interface VideoUploadProps {
  courseId?: string;
  lessonId?: string;
  onUploadComplete?: (videoData: any) => void;
}

const VideoUpload: React.FC<VideoUploadProps> = ({ courseId, lessonId, onUploadComplete }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedVideo, setUploadedVideo] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check if file is a video
      if (!file.type.startsWith('video/')) {
        setError('Please select a video file');
        return;
      }
      
      // Check file size (max 500MB)
      if (file.size > 500 * 1024 * 1024) {
        setError('Video file size must be less than 500MB');
        return;
      }
      
      setSelectedFile(file);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);
    setError('');

    try {
      const formData = new FormData();
      formData.append('video', selectedFile);
      if (courseId) formData.append('courseId', courseId);
      if (lessonId) formData.append('lessonId', lessonId);
      formData.append('title', selectedFile.name);

      const token = localStorage.getItem('authToken');
      
      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          setUploadedVideo(response);
          setUploading(false);
          setUploadProgress(100);
          
          if (onUploadComplete) {
            onUploadComplete(response);
          }
        } else {
          setError('Upload failed. Please try again.');
          setUploading(false);
        }
      });

      xhr.addEventListener('error', () => {
        setError('Upload failed. Please check your connection and try again.');
        setUploading(false);
      });

      xhr.open('POST', `${API_BASE_URL}/cloudinary/upload-video`);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);

    } catch (err: any) {
      setError(err.message || 'Upload failed');
      setUploading(false);
    }
  };

  const resetUpload = () => {
    setSelectedFile(null);
    setUploadedVideo(null);
    setUploadProgress(0);
    setError('');
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
        <Video className="w-6 h-6 mr-2 text-cyan-600" />
        Upload Video to Cloudinary
      </h3>

      {!uploadedVideo ? (
        <>
          {/* File Selection */}
          {!selectedFile ? (
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-cyan-400 transition-colors cursor-pointer"
                 onClick={() => document.getElementById('video-upload')?.click()}>
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
              <p className="text-gray-600 mb-2">Click to select a video file</p>
              <p className="text-sm text-gray-400">MP4, MOV, AVI (Max 500MB)</p>
              <input
                id="video-upload"
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <Video className="w-5 h-5 text-cyan-600 mr-2" />
                  <span className="font-medium text-gray-800">{selectedFile.name}</span>
                </div>
                {!uploading && (
                  <button onClick={resetUpload} className="text-gray-400 hover:text-red-500">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              <p className="text-sm text-gray-500">
                Size: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          )}

          {/* Upload Progress */}
          {uploading && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Uploading...</span>
                <span className="text-sm font-medium text-cyan-600">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-start">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Upload Button */}
          {selectedFile && !uploading && (
            <button
              onClick={handleUpload}
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 flex items-center justify-center"
            >
              <Upload className="w-5 h-5 mr-2" />
              Upload to Cloudinary
            </button>
          )}

          {uploading && (
            <div className="flex items-center justify-center py-3 text-cyan-600">
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              <span className="font-medium">Uploading to Cloudinary...</span>
            </div>
          )}
        </>
      ) : (
        /* Success State */
        <div className="text-center">
          <div className="bg-green-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h4 className="text-lg font-bold text-gray-800 mb-2">Upload Successful!</h4>
          <p className="text-gray-600 mb-4">Your video has been uploaded to Cloudinary</p>
          
          <div className="bg-gray-50 rounded-xl p-4 mb-4 text-left">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{Math.round(uploadedVideo.duration)}s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Format:</span>
                <span className="font-medium uppercase">{uploadedVideo.format}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Resolution:</span>
                <span className="font-medium">{uploadedVideo.width}×{uploadedVideo.height}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Size:</span>
                <span className="font-medium">{(uploadedVideo.size / (1024 * 1024)).toFixed(2)} MB</span>
              </div>
            </div>
            
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-xs text-gray-500 break-all">
                <strong>URL:</strong> {uploadedVideo.url}
              </p>
            </div>
          </div>

          {/* Preview */}
          <video 
            src={uploadedVideo.url} 
            controls 
            className="w-full rounded-lg mb-4"
            poster={uploadedVideo.thumbnail}
          />

          <button
            onClick={resetUpload}
            className="w-full bg-gradient-to-r from-gray-600 to-gray-700 text-white py-3 rounded-xl font-semibold hover:from-gray-700 hover:to-gray-800 transition-all duration-300"
          >
            Upload Another Video
          </button>
        </div>
      )}

      {/* Info Box */}
      <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-blue-800">
          <strong>📌 Note:</strong> Videos are optimized automatically by Cloudinary for best performance and quality.
        </p>
      </div>
    </div>
  );
};

export default VideoUpload;
