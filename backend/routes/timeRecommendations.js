const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Course = require('../models/Course');

// Helper function to categorize by time
const categorizeByTime = (estimatedTime, availableTime) => {
  const ratio = estimatedTime / availableTime;
  
  if (ratio <= 0.5) return 'quick'; // Less than 50% of available time
  if (ratio <= 0.9) return 'perfect'; // 50-90% of available time
  return 'challenge'; // 90-100% of available time
};

// Update user's daily time availability
router.put('/time-preference', auth, async (req, res) => {
  try {
    const { dailyTimeAvailability, preferredLearningTime } = req.body;
    
    const userId = req.user._id || req.user.id;
    
    const user = await User.findByIdAndUpdate(
      userId,
      { 
        dailyTimeAvailability,
        preferredLearningTime,
        lastTimeUpdate: new Date()
      },
      { new: true }
    );

    res.json({
      success: true,
      timePreference: {
        dailyTimeAvailability: user.dailyTimeAvailability,
        preferredLearningTime: user.preferredLearningTime
      }
    });
  } catch (error) {
    console.error('Error updating time preference:', error);
    res.status(500).json({ error: 'Failed to update time preference' });
  }
});

// Get user's time preference
router.get('/time-preference', auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const user = await User.findById(userId);
    
    res.json({
      dailyTimeAvailability: user.dailyTimeAvailability || 30,
      preferredLearningTime: user.preferredLearningTime || 'anytime'
    });
  } catch (error) {
    console.error('Error fetching time preference:', error);
    res.status(500).json({ error: 'Failed to fetch time preference' });
  }
});

// Get smart time-based recommendations
router.get('/smart-recommendations', auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const user = await User.findById(userId).populate('enrolledCourses');
    const availableTime = user.dailyTimeAvailability || 30;

    // Get all enrolled courses
    const enrolledCourseIds = user.enrolledCourses.map(c => c._id);
    
    // Fetch enrolled courses with full details
    const enrolledCourses = await Course.find({
      _id: { $in: enrolledCourseIds }
    });

    // Find recommendations based on available time
    const recommendations = [];

    for (const course of enrolledCourses) {
      // Find the user's enrollment data
      const enrollment = course.enrolledStudents.find(
        e => e.student.toString() === userId.toString()
      );

      if (!enrollment) continue;

      const completedVideoIds = enrollment.completedVideos.map(v => v.toString());

      // Filter incomplete videos/lessons
      const incompleteLessons = course.videos.filter(
        video => !completedVideoIds.includes(video._id.toString())
      );

      // Categorize by time requirement
      for (const lesson of incompleteLessons) {
        const estimatedTime = lesson.estimatedTime || lesson.duration || 15;
        
        if (estimatedTime <= availableTime) {
          recommendations.push({
            courseId: course._id,
            courseTitle: course.title,
            lessonId: lesson._id,
            lessonTitle: lesson.title,
            lessonDescription: lesson.description,
            estimatedTime,
            contentType: lesson.contentType || 'video',
            videoUrl: lesson.videoUrl || lesson.url,
            thumbnail: lesson.thumbnail || course.thumbnail,
            progress: enrollment.progress,
            category: categorizeByTime(estimatedTime, availableTime)
          });
        }
      }

      // Add assessments if available
      const completedAssessmentIds = enrollment.completedAssessments.map(
        a => a.assessmentId.toString()
      );

      const incompleteAssessments = course.assessments.filter(
        assessment => !completedAssessmentIds.includes(assessment._id.toString())
      );

      for (const assessment of incompleteAssessments) {
        const estimatedTime = assessment.questions.length * 2; // 2 minutes per question
        
        if (estimatedTime <= availableTime) {
          recommendations.push({
            courseId: course._id,
            courseTitle: course.title,
            assessmentId: assessment._id,
            lessonTitle: assessment.title,
            lessonDescription: assessment.description || 'Quick assessment',
            estimatedTime,
            contentType: 'quiz',
            progress: enrollment.progress,
            category: categorizeByTime(estimatedTime, availableTime)
          });
        }
      }
    }

    // Sort recommendations: prioritize based on progress and time fit
    recommendations.sort((a, b) => {
      // Prioritize courses with higher progress (almost complete)
      if (Math.abs(a.progress - b.progress) > 20) {
        return b.progress - a.progress;
      }
      // Then by best time fit
      const aTimeFit = availableTime - a.estimatedTime;
      const bTimeFit = availableTime - b.estimatedTime;
      return aTimeFit - bTimeFit;
    });

    // Group by category
    const grouped = {
      quick: recommendations.filter(r => r.category === 'quick').slice(0, 3),
      perfect: recommendations.filter(r => r.category === 'perfect').slice(0, 3),
      challenge: recommendations.filter(r => r.category === 'challenge').slice(0, 2)
    };

    // Get the top recommendation
    const topRecommendation = recommendations[0] || null;

    res.json({
      availableTime,
      totalRecommendations: recommendations.length,
      topRecommendation,
      recommendations: grouped,
      allRecommendations: recommendations.slice(0, 10)
    });
  } catch (error) {
    console.error('Error getting smart recommendations:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
});

module.exports = router;
