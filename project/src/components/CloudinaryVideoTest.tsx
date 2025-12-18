import React, { useState } from 'react';
import { ArrowLeft, Play, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CloudinaryVideoTest: React.FC = () => {
  const navigate = useNavigate();
  const [testUrl, setTestUrl] = useState('https://player.cloudinary.com/embed/?cloud_name=dcikcdzob&public_id=607455_People_Middle_aged_3840x2160_tzr29n&profile=cld-default');
  const [convertedUrl, setConvertedUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  const convertCloudinaryUrl = (url: string) => {
    if (!url) return '';
    
    // If it's already a direct video URL, return it
    if (url.includes('.mp4') || url.includes('.mov') || url.includes('res.cloudinary.com/video')) {
      return url;
    }
    
    // If it's an embed URL, extract public_id and cloud_name
    if (url.includes('player.cloudinary.com/embed')) {
      try {
        const urlObj = new URL(url);
        const cloudName = urlObj.searchParams.get('cloud_name');
        const publicId = urlObj.searchParams.get('public_id');
        
        if (cloudName && publicId) {
          // Convert to direct video URL
          return `https://res.cloudinary.com/${cloudName}/video/upload/${publicId}.mp4`;
        }
      } catch (e) {
        console.error('Error parsing Cloudinary URL:', e);
      }
    }
    
    return url;
  };

  const handleConvert = () => {
    const converted = convertCloudinaryUrl(testUrl);
    setConvertedUrl(converted);
    setIsPlaying(false);
  };

  const handleTest = () => {
    const converted = convertCloudinaryUrl(testUrl);
    setConvertedUrl(converted);
    setIsPlaying(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <button
          onClick={() => navigate('/admin/videos')}
          className="flex items-center text-gray-600 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Video Manager
        </button>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-2">
            Cloudinary Video Tester
          </h1>
          <p className="text-gray-600">
            Test if your Cloudinary video URLs work correctly
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Enter Cloudinary URL
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cloudinary Video URL
              </label>
              <textarea
                value={testUrl}
                onChange={(e) => setTestUrl(e.target.value)}
                placeholder="Paste your Cloudinary URL here..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent font-mono text-sm"
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleConvert}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
              >
                Convert URL
              </button>
              <button
                onClick={handleTest}
                className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 flex items-center justify-center"
              >
                <Play className="w-5 h-5 mr-2" />
                Test Video
              </button>
            </div>
          </div>

          {/* Converted URL Display */}
          {convertedUrl && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start">
                <CheckCircle className="w-5 h-5 text-green-600 mr-2 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-green-800 mb-2">
                    Converted Direct URL:
                  </p>
                  <p className="text-xs font-mono text-green-700 break-all bg-white p-3 rounded border border-green-300">
                    {convertedUrl}
                  </p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(convertedUrl);
                      alert('URL copied to clipboard!');
                    }}
                    className="mt-2 text-xs text-green-700 hover:text-green-800 font-medium underline"
                  >
                    Copy URL
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Video Player */}
        {isPlaying && convertedUrl && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Video Preview
            </h3>
            
            <div className="bg-black rounded-xl overflow-hidden">
              <video
                src={convertedUrl}
                controls
                autoPlay
                className="w-full"
                crossOrigin="anonymous"
                onError={(e) => {
                  console.error('Video error:', e);
                }}
                onLoadedData={() => {
                  console.log('Video loaded successfully');
                }}
              >
                Your browser does not support the video tag.
              </video>
            </div>

            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>✅ If the video plays:</strong> The URL is working correctly! You can use it in your courses.
              </p>
              <p className="text-sm text-blue-800 mt-2">
                <strong>❌ If the video doesn't play:</strong> Check your Cloudinary settings or try a different URL format.
              </p>
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-2xl shadow-lg border border-cyan-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-3">
            📌 Supported URL Formats
          </h3>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="bg-white rounded-lg p-3 border border-cyan-200">
              <p className="font-semibold text-cyan-800 mb-1">Embed URL (will be converted):</p>
              <p className="font-mono text-xs break-all text-gray-600">
                https://player.cloudinary.com/embed/?cloud_name=xxx&public_id=yyy&profile=cld-default
              </p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-cyan-200">
              <p className="font-semibold text-cyan-800 mb-1">Direct Video URL:</p>
              <p className="font-mono text-xs break-all text-gray-600">
                https://res.cloudinary.com/xxx/video/upload/yyy.mp4
              </p>
            </div>
          </div>
        </div>

        {/* Your Test URL */}
        <div className="mt-6 bg-green-50 border border-green-200 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-green-800 mb-3">
            🎯 Your Test URL (Pre-filled)
          </h3>
          <div className="bg-white rounded-lg p-4 border border-green-300">
            <p className="text-xs font-mono break-all text-gray-700">
              https://player.cloudinary.com/embed/?cloud_name=dcikcdzob&public_id=607455_People_Middle_aged_3840x2160_tzr29n&profile=cld-default
            </p>
          </div>
          <div className="mt-3 text-sm text-green-800">
            <p><strong>Converts to:</strong></p>
            <p className="mt-1 font-mono text-xs bg-white p-3 rounded border border-green-300 break-all">
              https://res.cloudinary.com/dcikcdzob/video/upload/607455_People_Middle_aged_3840x2160_tzr29n.mp4
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloudinaryVideoTest;
