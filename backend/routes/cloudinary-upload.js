const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const { auth } = require('../middleware/auth');
const Course = require('../models/Course');

// Configure multer for memory storage (we'll upload directly to Cloudinary)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB max file size
  },
  fileFilter: (req, file, cb) => {
    // Accept video files only
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed!'), false);
    }
  }
});

// Upload video to Cloudinary
router.post('/upload-video', auth, upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No video file provided' });
    }

    const { courseId, lessonId, title } = req.body;

    // Upload to Cloudinary using upload stream
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'video',
        folder: 'course-videos',
        public_id: lessonId || `video_${Date.now()}`,
        chunk_size: 6000000, // 6MB chunks for large files
        eager: [
          { width: 1280, height: 720, crop: 'limit', quality: 'auto' },
          { width: 854, height: 480, crop: 'limit', quality: 'auto' }
        ],
        eager_async: true,
        // Enable adaptive bitrate streaming
        streaming_profile: 'hd'
      },
      async (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return res.status(500).json({ message: 'Error uploading video', error: error.message });
        }

        // Update course lesson with new video URL if courseId and lessonId provided
        if (courseId && lessonId) {
          try {
            const course = await Course.findById(courseId);
            if (course) {
              const lesson = course.lessons.id(lessonId);
              if (lesson) {
                lesson.videoUrl = result.secure_url;
                lesson.videoDuration = result.duration;
                await course.save();
              }
            }
          } catch (dbError) {
            console.error('Error updating course:', dbError);
          }
        }

        res.json({
          message: 'Video uploaded successfully',
          url: result.secure_url,
          publicId: result.public_id,
          duration: result.duration,
          format: result.format,
          width: result.width,
          height: result.height,
          size: result.bytes,
          thumbnail: result.eager?.[0]?.secure_url || result.secure_url.replace(/\.[^/.]+$/, '.jpg')
        });
      }
    );

    // Pipe the file buffer to Cloudinary
    const bufferStream = require('stream').Readable.from(req.file.buffer);
    bufferStream.pipe(uploadStream);

  } catch (error) {
    console.error('Upload route error:', error);
    res.status(500).json({ message: 'Server error during upload', error: error.message });
  }
});

// Get upload signature (for direct browser uploads)
router.post('/get-signature', auth, async (req, res) => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const { folder = 'course-videos' } = req.body;

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp: timestamp,
        folder: folder,
        resource_type: 'video'
      },
      process.env.CLOUDINARY_API_SECRET
    );

    res.json({
      signature,
      timestamp,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      folder
    });
  } catch (error) {
    console.error('Signature generation error:', error);
    res.status(500).json({ message: 'Error generating upload signature' });
  }
});

// Delete video from Cloudinary
router.delete('/delete-video/:publicId', auth, async (req, res) => {
  try {
    const publicId = req.params.publicId.replace(/_/g, '/'); // Restore folder structure
    
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'video' });
    
    if (result.result === 'ok') {
      res.json({ message: 'Video deleted successfully' });
    } else {
      res.status(400).json({ message: 'Failed to delete video', result });
    }
  } catch (error) {
    console.error('Delete video error:', error);
    res.status(500).json({ message: 'Error deleting video' });
  }
});

// List all videos from Cloudinary
router.get('/list-videos', auth, async (req, res) => {
  try {
    const result = await cloudinary.api.resources({
      type: 'upload',
      resource_type: 'video',
      prefix: 'course-videos/',
      max_results: 100
    });

    const videos = result.resources.map(video => ({
      publicId: video.public_id,
      url: video.secure_url,
      duration: video.duration,
      format: video.format,
      size: video.bytes,
      createdAt: video.created_at
    }));

    res.json({ videos, count: videos.length });
  } catch (error) {
    console.error('List videos error:', error);
    res.status(500).json({ message: 'Error fetching video list' });
  }
});

module.exports = router;
