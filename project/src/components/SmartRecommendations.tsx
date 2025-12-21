import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, BookOpen, CheckCircle, Clock, TrendingUp, Award, Zap, Target, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

interface Recommendation {
  courseId: string;
  courseTitle: string;
  lessonId?: string;
  assessmentId?: string;
  lessonTitle: string;
  lessonDescription: string;
  estimatedTime: number;
  contentType: 'video' | 'reading' | 'quiz' | 'practice';
  videoUrl?: string;
  thumbnail?: string;
  progress: number;
  category: 'quick' | 'perfect' | 'challenge';
}

interface SmartRecommendationsProps {
  availableTime?: number;
  onRecommendationsFetched?: (count: number) => void;
}

const SmartRecommendations: React.FC<SmartRecommendationsProps> = ({ 
  availableTime: propAvailableTime,
  onRecommendationsFetched 
}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [availableTime, setAvailableTime] = useState<number>(propAvailableTime || 30);
  const [topRecommendation, setTopRecommendation] = useState<Recommendation | null>(null);
  const [recommendations, setRecommendations] = useState<{
    quick: Recommendation[];
    perfect: Recommendation[];
    challenge: Recommendation[];
  }>({ quick: [], perfect: [], challenge: [] });
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    fetchRecommendations();
  }, [propAvailableTime]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/time-recommendations/smart-recommendations`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableTime(data.availableTime);
        setTopRecommendation(data.topRecommendation);
        setRecommendations(data.recommendations);
        setTotalCount(data.totalRecommendations);
        
        if (onRecommendationsFetched) {
          onRecommendationsFetched(data.totalRecommendations);
        }
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartLesson = (rec: Recommendation) => {
    if (rec.assessmentId) {
      navigate(`/course/${rec.courseId}`);
    } else if (rec.lessonId) {
      // Store the lesson URL for VideoPlayer to use
      localStorage.setItem('currentVideoUrl', rec.videoUrl || '');
      navigate(`/course/${rec.courseId}`);
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'video': return <Play className="w-5 h-5" />;
      case 'quiz': return <CheckCircle className="w-5 h-5" />;
      case 'reading': return <BookOpen className="w-5 h-5" />;
      case 'practice': return <Target className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const getCategoryInfo = (category: string) => {
    switch (category) {
      case 'quick':
        return {
          title: '⚡ Quick Wins',
          description: 'Short lessons you can finish fast',
          color: 'from-green-500 to-emerald-600',
          icon: Zap
        };
      case 'perfect':
        return {
          title: '🎯 Perfect Fit',
          description: 'Ideal for your available time',
          color: 'from-blue-500 to-indigo-600',
          icon: Target
        };
      case 'challenge':
        return {
          title: '🏆 Challenge Mode',
          description: 'Push yourself to complete these',
          color: 'from-purple-500 to-pink-600',
          icon: Award
        };
      default:
        return {
          title: 'Recommendations',
          description: 'Based on your time',
          color: 'from-gray-500 to-gray-600',
          icon: BookOpen
        };
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl p-12 border border-gray-200/50 dark:border-gray-700/50 w-full">
          <div className="animate-pulse space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-gradient-to-br from-blue-200 to-purple-200 dark:from-blue-800 dark:to-purple-800 rounded-2xl"></div>
              <div className="flex-1 space-y-3">
                <div className="h-8 bg-gradient-to-r from-blue-200 to-purple-200 dark:from-blue-800 dark:to-purple-800 rounded-lg w-2/3"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-32 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-xl"></div>
              <div className="h-24 bg-gray-100 dark:bg-gray-800 rounded-xl"></div>
              <div className="h-24 bg-gray-100 dark:bg-gray-800 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!topRecommendation && totalCount === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl p-12 text-center border border-gray-200/50 dark:border-gray-700/50">
          <div className="mb-6">
            <div className="inline-block p-6 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full mb-4">
              <div className="text-7xl">🎉</div>
            </div>
          </div>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
            All Caught Up!
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6 text-lg">
            No pending lessons right now. Explore new courses to continue your learning journey.
          </p>
          <button
            onClick={() => navigate('/courses')}
            className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <span className="relative z-10 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Browse Courses
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 h-full">
      {/* Top Recommendation - Hero Card */}
      {topRecommendation && (
        <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-2xl shadow-2xl p-8 text-white overflow-hidden group hover:shadow-3xl transition-all duration-300">
          {/* Animated Background Elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 group-hover:scale-110 transition-transform duration-700"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full -ml-32 -mb-32 group-hover:scale-110 transition-transform duration-700"></div>
          <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-white/5 rounded-full -ml-16 -mt-16 animate-pulse"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                <TrendingUp className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold uppercase tracking-wider">Top Pick for You</span>
            </div>
            
            <div className="mb-6">
              <h2 className="text-4xl font-bold mb-3 leading-tight">
                You have {availableTime} minutes today
              </h2>
              <p className="text-xl text-blue-100 font-medium">
                {topRecommendation.contentType === 'quiz' ? 'Complete this assessment' : 'Start this lesson'} and keep your streak going! 🔥
              </p>
            </div>

            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-6 mb-6 border border-white/20 hover:bg-white/20 transition-all duration-300">
              <div className="flex items-start gap-5">
                {topRecommendation.thumbnail && (
                  <div className="flex-shrink-0">
                    <img
                      src={topRecommendation.thumbnail}
                      alt={topRecommendation.lessonTitle}
                      className="w-24 h-24 rounded-xl object-cover shadow-lg"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-blue-200 mb-2 font-medium">{topRecommendation.courseTitle}</p>
                  <h3 className="text-2xl font-bold mb-3 leading-snug">{topRecommendation.lessonTitle}</h3>
                  <p className="text-blue-100 text-base mb-4 line-clamp-2">{topRecommendation.lessonDescription}</p>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-lg">
                      <Clock className="w-4 h-4" />
                      <span className="font-semibold">{topRecommendation.estimatedTime} min</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-lg">
                      {getContentIcon(topRecommendation.contentType)}
                      <span className="capitalize font-semibold">{topRecommendation.contentType}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-lg">
                      <TrendingUp className="w-4 h-4" />
                      <span className="font-semibold">{topRecommendation.progress}% complete</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleStartLesson(topRecommendation)}
              className="w-full bg-white text-blue-600 font-bold py-5 px-8 rounded-xl hover:bg-blue-50 transition-all duration-300 flex items-center justify-center gap-3 text-xl shadow-xl hover:shadow-2xl transform hover:scale-[1.02] group"
            >
              <Play className="w-7 h-7 group-hover:scale-110 transition-transform" />
              Start Learning Now
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {/* Categorized Recommendations */}
      {['quick', 'perfect', 'challenge'].map((category) => {
        const items = recommendations[category as keyof typeof recommendations];
        if (items.length === 0) return null;

        const categoryInfo = getCategoryInfo(category);
        const CategoryIcon = categoryInfo.icon;

        return (
          <div key={category} className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center gap-4 mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
              <div className={`p-3 bg-gradient-to-br ${categoryInfo.color} rounded-xl shadow-lg`}>
                <CategoryIcon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{categoryInfo.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{categoryInfo.description}</p>
              </div>
              <div className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{items.length}</span>
              </div>
            </div>

            <div className="grid gap-4">
              {items.map((rec, index) => (
                <div
                  key={`${rec.courseId}-${rec.lessonId || rec.assessmentId}-${index}`}
                  className="group border-2 border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-xl transition-all duration-300 cursor-pointer bg-white dark:bg-gray-800/50 hover:bg-gradient-to-br hover:from-blue-50/50 hover:to-purple-50/50 dark:hover:from-blue-900/20 dark:hover:to-purple-900/20 transform hover:scale-[1.02]"
                  onClick={() => handleStartLesson(rec)}
                >
                  <div className="flex items-start gap-4">
                    {rec.thumbnail && (
                      <div className="flex-shrink-0">
                        <img
                          src={rec.thumbnail}
                          alt={rec.lessonTitle}
                          className="w-20 h-20 rounded-xl object-cover shadow-md group-hover:shadow-lg transition-shadow"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium uppercase tracking-wide">{rec.courseTitle}</p>
                      <h4 className="font-bold text-gray-900 dark:text-white text-lg mb-2 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {rec.lessonTitle}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{rec.lessonDescription}</p>
                      
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <div className="flex items-center gap-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-3 py-1.5 rounded-lg font-semibold">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{rec.estimatedTime} min</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-3 py-1.5 rounded-lg font-semibold capitalize">
                          {getContentIcon(rec.contentType)}
                          <span>{rec.contentType}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${rec.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-gray-600 dark:text-gray-400 font-bold">{rec.progress}%</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartLesson(rec);
                      }}
                      className="flex-shrink-0 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 text-sm font-bold shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      Start
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Summary */}
      {totalCount > 0 && (
        <div className="bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 dark:from-blue-900/20 dark:via-purple-900/20 dark:to-pink-900/20 rounded-2xl p-6 text-center border-2 border-blue-200 dark:border-blue-800 shadow-lg">
          <div className="flex items-center justify-center gap-3">
            <div className="p-2 bg-white/80 dark:bg-gray-800/80 rounded-lg">
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-lg text-gray-700 dark:text-gray-300">
              <span className="font-bold text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{totalCount}</span>
              {' '}lessons perfectly match your{' '}
              <span className="font-bold text-blue-600 dark:text-blue-400">{availableTime}-minute</span> session
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartRecommendations;
