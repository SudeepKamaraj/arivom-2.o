const express = require('express');
const { auth } = require('../middleware/auth');
const Course = require('../models/Course');
const User = require('../models/User');

const router = express.Router();

// Get personalized course recommendations based on hybrid approach
// Combines: user profile, interests, past learning behavior, and collaborative filtering
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 10, category, level } = req.query;
    
    // Get user profile with full details
    const user = await User.findById(userId)
      .populate('enrolledCourses.course')
      .populate('completedCourses');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user's enrolled and completed courses
    const enrolledCourses = await Course.find({
      'enrolledStudents.student': userId
    }).select('_id category skills level');
    
    const enrolledCourseIds = enrolledCourses.map(course => course._id.toString());
    
    // Get courses completed by similar users (collaborative filtering)
    const similarUsers = await User.find({
      _id: { $ne: userId },
      $or: [
        { interests: { $in: user.interests || [] } },
        { skills: { $in: user.skills || [] } },
        { experienceLevel: user.experienceLevel }
      ]
    }).limit(50).select('enrolledCourses completedCourses');
    
    const collaborativeCourseIds = new Map();
    similarUsers.forEach(similarUser => {
      if (similarUser.enrolledCourses) {
        similarUser.enrolledCourses.forEach(enrollment => {
          const courseId = enrollment.course?.toString();
          if (courseId && !enrolledCourseIds.includes(courseId)) {
            collaborativeCourseIds.set(courseId, (collaborativeCourseIds.get(courseId) || 0) + 1);
          }
        });
      }
    });
    
    // Build recommendation query
    let query = { 
      isPublished: true,
      _id: { $nin: enrolledCourseIds }
    };
    
    if (category) query.category = category;
    if (level) query.level = level;
    
    // Get all available courses
    let courses = await Course.find(query).populate('reviews');
    
    // Extract user's learning patterns from past behavior
    const userCategories = new Set();
    const userSkillsSet = new Set(user.skills || []);
    const userInterestsSet = new Set(user.interests || []);
    
    enrolledCourses.forEach(course => {
      if (course.category) userCategories.add(course.category);
      (course.skills || []).forEach(skill => userSkillsSet.add(skill));
    });
    
    // Enhanced recommendation scoring with hybrid approach
    const recommendedCourses = courses.map(course => {
      let score = 0;
      const reasons = [];
      const metadata = {
        contentScore: 0,
        collaborativeScore: 0,
        behaviorScore: 0,
        popularityScore: 0
      };
      
      // ===== 1. CONTENT-BASED FILTERING (50% weight) =====
      
      // Skill matching (20% weight)
      if (user.skills && user.skills.length > 0) {
        const skillMatches = user.skills.filter(userSkill => 
          course.skills?.some(courseSkill => 
            courseSkill.toLowerCase().includes(userSkill.toLowerCase()) ||
            userSkill.toLowerCase().includes(courseSkill.toLowerCase())
          )
        );
        
        if (skillMatches.length > 0) {
          const skillScore = (skillMatches.length / user.skills.length) * 20;
          score += skillScore;
          metadata.contentScore += skillScore;
          reasons.push(`Matches ${skillMatches.length} of your skills: ${skillMatches.slice(0, 2).join(', ')}`);
        }
      }
      
      // Interest matching (15% weight)
      if (user.interests && user.interests.length > 0) {
        const interestMatches = user.interests.filter(interest => 
          course.category?.toLowerCase().includes(interest.toLowerCase()) ||
          course.title?.toLowerCase().includes(interest.toLowerCase()) ||
          course.description?.toLowerCase().includes(interest.toLowerCase()) ||
          course.skills?.some(skill => skill.toLowerCase().includes(interest.toLowerCase()))
        );
        
        if (interestMatches.length > 0) {
          const interestScore = (interestMatches.length / user.interests.length) * 15;
          score += interestScore;
          metadata.contentScore += interestScore;
          reasons.push(`Aligns with your interests in ${interestMatches.slice(0, 2).join(', ')}`);
        }
      }
      
      // Experience level matching (15% weight)
      if (user.experienceLevel && course.level) {
        const experienceLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
        const userLevelIndex = experienceLevels.indexOf(user.experienceLevel);
        const courseLevelIndex = experienceLevels.indexOf(course.level);
        
        if (userLevelIndex !== -1 && courseLevelIndex !== -1) {
          let levelScore = 0;
          if (courseLevelIndex === userLevelIndex) {
            levelScore = 15;
            reasons.push(`Perfect match for ${user.experienceLevel} level`);
          } else if (courseLevelIndex === userLevelIndex + 1) {
            levelScore = 12;
            reasons.push(`Next level up from ${user.experienceLevel}`);
          } else if (courseLevelIndex === userLevelIndex - 1) {
            levelScore = 8;
            reasons.push(`Build foundation for ${user.experienceLevel} skills`);
          }
          score += levelScore;
          metadata.contentScore += levelScore;
        }
      }
      
      // ===== 2. COLLABORATIVE FILTERING (25% weight) =====
      const collaborativeCount = collaborativeCourseIds.get(course._id.toString()) || 0;
      if (collaborativeCount > 0) {
        const collaborativeScore = Math.min(25, collaborativeCount * 2);
        score += collaborativeScore;
        metadata.collaborativeScore = collaborativeScore;
        reasons.push(`${collaborativeCount} users with similar interests enrolled`);
      }
      
      // ===== 3. LEARNING BEHAVIOR PATTERNS (15% weight) =====
      
      // Category continuation
      if (userCategories.has(course.category)) {
        score += 8;
        metadata.behaviorScore += 8;
        reasons.push(`Continues your ${course.category} learning path`);
      }
      
      // Skill progression
      const userSkillsArray = Array.from(userSkillsSet);
      const courseSkillOverlap = (course.skills || []).filter(skill => 
        userSkillsArray.some(userSkill => 
          skill.toLowerCase().includes(userSkill.toLowerCase())
        )
      ).length;
      
      if (courseSkillOverlap > 0 && course.skills) {
        const newSkillsCount = course.skills.length - courseSkillOverlap;
        if (newSkillsCount > 0) {
          score += Math.min(7, newSkillsCount * 1.5);
          metadata.behaviorScore += Math.min(7, newSkillsCount * 1.5);
          reasons.push(`Learn ${newSkillsCount} new skills building on what you know`);
        }
      }
      
      // ===== 4. COURSE QUALITY & POPULARITY (10% weight) =====
      
      // Rating score
      const avgRating = course.rating?.average || course.rating || 0;
      if (avgRating >= 4.5) {
        score += 6;
        metadata.popularityScore += 6;
        reasons.push(`Excellent rating (${avgRating.toFixed(1)}/5)`);
      } else if (avgRating >= 4.0) {
        score += 4;
        metadata.popularityScore += 4;
        reasons.push(`Highly rated (${avgRating.toFixed(1)}/5)`);
      }
      
      // Enrollment count
      if (course.students >= 5000) {
        score += 4;
        metadata.popularityScore += 4;
        reasons.push(`Popular: ${(course.students / 1000).toFixed(1)}K students`);
      } else if (course.students >= 1000) {
        score += 2;
        metadata.popularityScore += 2;
      }
      
      // Recency bonus for new courses
      if (course.createdAt) {
        const daysSinceCreation = (Date.now() - new Date(course.createdAt).getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceCreation < 30) {
          score += 3;
          reasons.push('New course!');
        }
      }
      
      // Questionnaire alignment bonus
      if (user.recommendationProfile?.questionnaire) {
        const questionnaire = user.recommendationProfile.questionnaire;
        
        // Goals alignment
        if (questionnaire.goals && Array.isArray(questionnaire.goals)) {
          const goalMatch = questionnaire.goals.some(goal => 
            course.title?.toLowerCase().includes(goal.toLowerCase()) ||
            course.description?.toLowerCase().includes(goal.toLowerCase()) ||
            course.category?.toLowerCase().includes(goal.toLowerCase())
          );
          if (goalMatch) {
            score += 10;
            reasons.push('Matches your learning goals');
          }
        }
        
        // Learning style alignment
        if (questionnaire.learningStyle) {
          if (questionnaire.learningStyle === 'Visual' && course.thumbnail) {
            score += 3;
          } else if (questionnaire.learningStyle === 'Hands-on' && course.lessons?.length > 5) {
            score += 3;
          }
        }
      }
      
      // Ensure minimum discovery score
      if (score < 15) {
        score = 15 + Math.random() * 5;
        if (reasons.length === 0) {
          reasons.push('Recommended for skill exploration');
        }
      }
      
      return {
        ...course.toObject(),
        recommendationScore: Math.round(score),
        recommendationReasons: reasons.slice(0, 3), // Top 3 reasons
        matchType: score >= 60 ? 'high' : score >= 35 ? 'medium' : 'low',
        scoreBreakdown: metadata
      };
    });
    
    // Sort by recommendation score (descending)
    recommendedCourses.sort((a, b) => b.recommendationScore - a.recommendationScore);
    
    // Diversify recommendations - mix high, medium, and low matches
    const highMatches = recommendedCourses.filter(c => c.matchType === 'high');
    const mediumMatches = recommendedCourses.filter(c => c.matchType === 'medium');
    const lowMatches = recommendedCourses.filter(c => c.matchType === 'low');
    
    let diversifiedCourses = [];
    const limitNum = parseInt(limit);
    
    // Strategy: 60% high matches, 30% medium, 10% low for variety
    const highCount = Math.ceil(limitNum * 0.6);
    const mediumCount = Math.ceil(limitNum * 0.3);
    const lowCount = limitNum - highCount - mediumCount;
    
    diversifiedCourses = [
      ...highMatches.slice(0, highCount),
      ...mediumMatches.slice(0, mediumCount),
      ...lowMatches.slice(0, lowCount)
    ];
    
    // If not enough courses, fill with remaining
    if (diversifiedCourses.length < limitNum) {
      const remainingCourses = recommendedCourses.filter(
        c => !diversifiedCourses.includes(c)
      );
      diversifiedCourses = [
        ...diversifiedCourses,
        ...remainingCourses.slice(0, limitNum - diversifiedCourses.length)
      ];
    }
    
    // Final limit
    const finalRecommendations = diversifiedCourses.slice(0, limitNum);
    
    res.json({
      success: true,
      recommendations: finalRecommendations,
      total: recommendedCourses.length,
      stats: {
        highMatches: highMatches.length,
        mediumMatches: mediumMatches.length,
        lowMatches: lowMatches.length,
        avgScore: Math.round(
          recommendedCourses.reduce((sum, c) => sum + c.recommendationScore, 0) / 
          recommendedCourses.length
        )
      },
      userProfile: {
        skills: user.skills || [],
        interests: user.interests || [],
        experienceLevel: user.experienceLevel || 'Beginner',
        enrolledCoursesCount: enrolledCourses.length,
        hasQuestionnaire: !!user.recommendationProfile?.questionnaire
      },
      algorithm: 'Hybrid (Content-Based + Collaborative Filtering + Behavior Analysis)'
    });
    
  } catch (error) {
    console.error('Error fetching course recommendations:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch recommendations',
      error: error.message
    });
  }
});

// Get recommendations by category
router.get('/category/:category', auth, async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 6 } = req.query;
    const userId = req.user._id;
    
    // Get user's enrolled courses to avoid duplicates
    const enrolledCourses = await Course.find({
      'enrolledStudents.student': userId
    }).select('_id');
    
    const enrolledCourseIds = enrolledCourses.map(course => course._id.toString());
    
    const courses = await Course.find({
      category: { $regex: category, $options: 'i' },
      isPublished: true,
      _id: { $nin: enrolledCourseIds }
    })
    .sort({ 'rating.average': -1, students: -1 })
    .limit(parseInt(limit));
    
    res.json({
      category,
      courses,
      total: courses.length
    });
    
  } catch (error) {
    console.error('Error fetching category recommendations:', error);
    res.status(500).json({ message: 'Failed to fetch category recommendations' });
  }
});

// Get trending courses
router.get('/trending', async (req, res) => {
  try {
    const { limit = 8 } = req.query;
    
    // Get trending courses based on recent enrollments and ratings
    const courses = await Course.find({ isPublished: true })
      .sort({ 
        students: -1, 
        'rating.average': -1,
        createdAt: -1 
      })
      .limit(parseInt(limit));
    
    res.json({
      trending: courses,
      total: courses.length
    });
    
  } catch (error) {
    console.error('Error fetching trending courses:', error);
    res.status(500).json({ message: 'Failed to fetch trending courses' });
  }
});

// Get similar courses based on a specific course
router.get('/similar/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    const { limit = 6 } = req.query;
    
    const baseCourse = await Course.findById(courseId);
    if (!baseCourse) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Find similar courses based on category, skills, and level
    const similarCourses = await Course.find({
      _id: { $ne: courseId },
      isPublished: true,
      $or: [
        { category: baseCourse.category },
        { level: baseCourse.level },
        { skills: { $in: baseCourse.skills || [] } }
      ]
    })
    .sort({ 'rating.average': -1, students: -1 })
    .limit(parseInt(limit));
    
    res.json({
      baseCourse: {
        id: baseCourse._id,
        title: baseCourse.title,
        category: baseCourse.category
      },
      similarCourses,
      total: similarCourses.length
    });
    
  } catch (error) {
    console.error('Error fetching similar courses:', error);
    res.status(500).json({ message: 'Failed to fetch similar courses' });
  }
});

// Save questionnaire results and recommendations
router.post('/save-questionnaire', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { questionnaire, recommendations } = req.body;

    if (!questionnaire || !recommendations) {
      return res.status(400).json({ 
        message: 'Questionnaire data and recommendations are required' 
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prepare recommendation data with course validation
    const savedRecommendations = [];
    for (const rec of recommendations) {
      const course = await Course.findById(rec.id);
      if (course) {
        savedRecommendations.push({
          courseId: rec.id,
          recommendationScore: rec.score || 85, // Default score if not provided
          recommendationReasons: rec.reasons || ['Based on your questionnaire responses'],
          generatedAt: new Date()
        });
      }
    }

    // Initialize recommendationProfile if it doesn't exist
    if (!user.recommendationProfile) {
      user.recommendationProfile = {};
    }

    // Update user's recommendation profile
    user.recommendationProfile.questionnaire = {
      experience: questionnaire.experience,
      interests: questionnaire.interests || [],
      goals: questionnaire.goals || [],
      timeCommitment: questionnaire.timeCommitment,
      learningStyle: questionnaire.learningStyle,
      completedAt: new Date()
    };

    user.recommendationProfile.savedRecommendations = savedRecommendations;
    user.recommendationProfile.lastRecommendationUpdate = new Date();

    await user.save();

    res.json({
      message: 'Questionnaire and recommendations saved successfully',
      recommendationCount: savedRecommendations.length,
      profile: user.recommendationProfile
    });

  } catch (error) {
    console.error('Error saving questionnaire results:', error);
    res.status(500).json({ 
      message: 'Failed to save questionnaire results',
      error: error.message 
    });
  }
});

// Get user's questionnaire-based recommendations
router.get('/questionnaire', auth, async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId)
      .populate({
        path: 'recommendationProfile.savedRecommendations.courseId',
        model: 'Course'
      });

    if (!user || !user.recommendationProfile || !user.recommendationProfile.savedRecommendations) {
      return res.json({
        message: 'No questionnaire-based recommendations found',
        recommendations: [],
        questionnaire: null
      });
    }

    // Format recommendations for frontend
    const formattedRecommendations = user.recommendationProfile.savedRecommendations
      .filter(rec => rec.courseId) // Only include recommendations with valid course references
      .map(rec => ({
        ...rec.courseId.toObject(),
        recommendationScore: rec.recommendationScore,
        recommendationReasons: rec.recommendationReasons,
        generatedAt: rec.generatedAt,
        source: 'questionnaire'
      }));

    res.json({
      message: 'Questionnaire-based recommendations retrieved successfully',
      recommendations: formattedRecommendations,
      questionnaire: user.recommendationProfile.questionnaire,
      lastUpdate: user.recommendationProfile.lastRecommendationUpdate
    });

  } catch (error) {
    console.error('Error getting questionnaire recommendations:', error);
    res.status(500).json({ 
      message: 'Failed to get questionnaire recommendations',
      error: error.message 
    });
  }
});

module.exports = router;
