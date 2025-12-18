import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, ArrowLeft, BookOpen, Link as LinkIcon, CheckCircle, Copy } from 'lucide-react';

const AdminVideoManager: React.FC = () => {
  const navigate = useNavigate();
  const [cloudinaryUrl, setCloudinaryUrl] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [addedVideos, setAddedVideos] = useState<any[]>([]);
  const [testVideoUrl, setTestVideoUrl] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const handleAddVideo = () => {
    if (!cloudinaryUrl.trim()) {
      alert('Please enter a Cloudinary URL');
      return;
    }

    // Extract video details from Cloudinary URL
    let videoData: any = {
      url: cloudinaryUrl,
      title: videoTitle || 'Untitled Video',
      addedAt: new Date().toISOString()
    };

    // Try to extract public_id and cloud_name from URL
    try {
      if (cloudinaryUrl.includes('player.cloudinary.com/embed')) {
        const urlObj = new URL(cloudinaryUrl);
        const cloudName = urlObj.searchParams.get('cloud_name');
        const publicId = urlObj.searchParams.get('public_id');
        videoData.cloudName = cloudName;
        videoData.publicId = publicId;
        videoData.directUrl = `https://res.cloudinary.com/${cloudName}/video/upload/${publicId}.mp4`;
      } else if (cloudinaryUrl.includes('res.cloudinary.com')) {
        // Direct Cloudinary URL
        videoData.directUrl = cloudinaryUrl;
      }
    } catch (e) {
      console.error('Error parsing URL:', e);
    }

    setAddedVideos(prev => [...prev, videoData]);
    setCloudinaryUrl('');
    setVideoTitle('');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('URL copied to clipboard!');
  };

  const testVideo = () => {
    setTestVideoUrl(cloudinaryUrl);
    setShowPreview(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/courses')}
            className="flex items-center text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Admin
          </button>
          
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-2">
                  Video Manager
                </h1>
                <p className="text-gray-600">
                  Upload and manage course videos using Cloudinary
                </p>
              </div>
              <div className="bg-gradient-to-r from-cyan-100 to-blue-100 rounded-2xl p-4">
                <Video className="w-12 h-12 text-cyan-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/courses')}
            className="flex items-center text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Admin
          </button>
          
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-2">
                  Cloudinary Video Manager
                </h1>
                <p className="text-gray-600">
                  Add Cloudinary video URLs to your courses
                </p>
              </div>
              <div className="bg-gradient-to-r from-cyan-100 to-blue-100 rounded-2xl p-4">
                <Video className="w-12 h-12 text-cyan-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Video URL Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <LinkIcon className="w-6 h-6 mr-2 text-cyan-600" />
              Add Cloudinary Video
            </h3>

            <div className="space-y-4">
              {/* Video Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video Title (Optional)
                </label>
                <input
                  type="text"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="e.g., Introduction to React"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>

              {/* Cloudinary URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cloudinary Video URL
                </label>
                <textarea
                  value={cloudinaryUrl}
                  onChange={(e) => setCloudinaryUrl(e.target.value)}
                  placeholder="Paste your Cloudinary URL here..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent font-mono text-sm"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Accepts: Embed URLs or direct video URLs
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button
                  onClick={testVideo}
                  disabled={!cloudinaryUrl.trim()}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Test Video
                </button>
                <button
                  onClick={handleAddVideo}
                  disabled={!cloudinaryUrl.trim()}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Add Video
                </button>
              </div>

              {/* Video Preview */}
              {showPreview && testVideoUrl && (
                <div className="mt-4">
                  <h4 className="font-semibold text-gray-800 mb-2">Preview:</h4>
                  <div className="bg-black rounded-lg overflow-hidden">
                    <video
                      src={testVideoUrl.includes('player.cloudinary.com/embed') 
                        ? (() => {
                            try {
                              const urlObj = new URL(testVideoUrl);
                              const cloudName = urlObj.searchParams.get('cloud_name');
                              const publicId = urlObj.searchParams.get('public_id');
                              return `https://res.cloudinary.com/${cloudName}/video/upload/${publicId}.mp4`;
                            } catch {
                              return testVideoUrl;
                            }
                          })()
                        : testVideoUrl
                      }
                      controls
                      className="w-full"
                      crossOrigin="anonymous"
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                </div>
              )}
            </div>

            {/* Example URLs */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800 font-semibold mb-2">
                📌 Example Cloudinary URLs:
              </p>
              <div className="space-y-1 text-xs text-blue-700 font-mono">
                <p className="break-all">
                  Embed: https://player.cloudinary.com/embed/?cloud_name=xxx&public_id=yyy
                </p>
                <p className="break-all">
                  Direct: https://res.cloudinary.com/xxx/video/upload/yyy.mp4
                </p>
              </div>
            </div>
          </div>

          {/* Added Videos List */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <BookOpen className="w-6 h-6 mr-2 text-cyan-600" />
              Added Videos ({addedVideos.length})
            </h3>

            {addedVideos.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <LinkIcon className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500">No videos added yet</p>
                <p className="text-sm text-gray-400 mt-2">
                  Add your first Cloudinary video URL
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {addedVideos.map((video, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:border-cyan-300 transition-colors"
                  >
                    <div className="space-y-3">
                      {/* Title */}
                      <div className="flex items-start justify-between">
                        <p className="font-semibold text-gray-800">
                          {video.title}
                        </p>
                        <span className="text-xs text-gray-500">
                          #{index + 1}
                        </span>
                      </div>

                      {/* URLs */}
                      <div className="space-y-2">
                        {video.directUrl && (
                          <div className="bg-white rounded p-2 border border-gray-200">
                            <p className="text-xs text-gray-500 mb-1">Direct URL:</p>
                            <p className="text-xs font-mono text-gray-700 break-all">
                              {video.directUrl}
                            </p>
                            <button
                              onClick={() => copyToClipboard(video.directUrl)}
                              className="mt-2 text-xs text-cyan-600 hover:text-cyan-700 font-medium flex items-center"
                            >
                              <Copy className="w-3 h-3 mr-1" />
                              Copy Direct URL
                            </button>
                          </div>
                        )}
                        
                        <div className="bg-white rounded p-2 border border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">Original URL:</p>
                          <p className="text-xs font-mono text-gray-700 break-all">
                            {video.url}
                          </p>
                          <button
                            onClick={() => copyToClipboard(video.url)}
                            className="mt-2 text-xs text-cyan-600 hover:text-cyan-700 font-medium flex items-center"
                          >
                            <Copy className="w-3 h-3 mr-1" />
                            Copy Original URL
                          </button>
                        </div>
                      </div>

                      {/* Video Preview */}
                      <div className="bg-black rounded-lg overflow-hidden">
                        <video
                          src={video.directUrl || video.url}
                          controls
                          className="w-full"
                          crossOrigin="anonymous"
                        >
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-2xl shadow-lg border border-cyan-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-3">
            📚 How to Use Cloudinary Videos
          </h3>
          <div className="space-y-2 text-sm text-gray-700">
            <p>
              <strong>1. Upload to Cloudinary:</strong> Upload your videos to your Cloudinary account
            </p>
            <p>
              <strong>2. Get Video URL:</strong> Copy either the embed URL or direct video URL from Cloudinary
            </p>
            <p>
              <strong>3. Paste URL:</strong> Paste the URL in the input field above
            </p>
            <p>
              <strong>4. Test:</strong> Click "Test Video" to preview and ensure it works
            </p>
            <p>
              <strong>5. Add:</strong> Click "Add Video" to save the URL
            </p>
            <p>
              <strong>6. Copy URL:</strong> Copy the direct URL and use it when creating/editing course lessons
            </p>
          </div>
        </div>

        {/* Test Video Section */}
        <div className="mt-6 bg-green-50 border border-green-200 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-green-800 mb-3">
            ✅ Test with Your Video
          </h3>
          <div className="text-sm text-green-800 space-y-2">
            <p>
              <strong>Your Cloudinary URL:</strong>
            </p>
            <div className="bg-white rounded p-3 border border-green-300">
              <p className="text-xs font-mono break-all">
                https://player.cloudinary.com/embed/?cloud_name=dcikcdzob&public_id=607455_People_Middle_aged_3840x2160_tzr29n&profile=cld-default
              </p>
            </div>
            <p className="text-xs">
              This URL will be automatically converted to a direct video URL for playback.
            </p>
            <p className="text-xs">
              <strong>Converted to:</strong> https://res.cloudinary.com/dcikcdzob/video/upload/607455_People_Middle_aged_3840x2160_tzr29n.mp4
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminVideoManager;
