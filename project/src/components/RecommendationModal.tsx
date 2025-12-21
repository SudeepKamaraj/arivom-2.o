import React, { useState } from 'react';
import { X, ArrowRight, ArrowLeft, Brain, BookOpen, Star, Clock, Sparkles } from 'lucide-react';
import { Course } from '../contexts/CourseContext';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config/api';

interface RecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCourseSelect: (course: Course) => void;
  courses: Course[];
}

interface QuestionnaireData {
  experience: string;
  interests: string[];
  goals: string[];
  timeCommitment: string;
  learningStyle: string;
  careerLevel?: string;
  industryPreference?: string[];
  currentSkills?: string[];
  projectType?: string[];
  learningPace?: string;
  certificationsNeeded?: boolean;
  budgetRange?: string;
}

const RecommendationModal: React.FC<RecommendationModalProps> = ({ 
  isOpen, 
  onClose, 
  onCourseSelect,
  courses 
}) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [questionnaire, setQuestionnaire] = useState<QuestionnaireData>({
    experience: '',
    interests: [],
    goals: [],
    timeCommitment: '',
    learningStyle: ''
  });
  const [recommendations, setRecommendations] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);

  const experienceOptions = [
    { value: 'beginner', label: 'Complete Beginner', description: 'New to programming/tech' },
    { value: 'some-experience', label: 'Some Experience', description: 'Know basics, want to expand' },
    { value: 'intermediate', label: 'Intermediate', description: 'Comfortable with fundamentals' },
    { value: 'advanced', label: 'Advanced', description: 'Looking to specialize or master' }
  ];

  const interestOptions = [
    'Web Development', 'Mobile Apps', 'Data Science', 'AI/Machine Learning',
    'Game Development', 'Cybersecurity', 'Cloud & DevOps', 'UI/UX Design'
  ];

  const goalOptions = [
    '💼 Career Switch', '📈 Skill Upgrade', '🎨 Creative Projects', '🚀 Start a Business',
    '🏆 Get Certified', '💡 Learn for Fun', '👔 Job Promotion'
  ];

  const timeOptions = [
    { value: '1-2', label: 'No Courses Yet', description: 'This will be my first online course' },
    { value: '3-5', label: '1-3 Courses', description: 'Completed a couple of courses' },
    { value: '6-10', label: '4-10 Courses', description: 'Have good learning experience' },
    { value: '10+', label: '10+ Courses', description: 'Experienced online learner' }
  ];

  const learningOptions = [
    { value: 'video', label: 'Video-Based Courses', description: 'Prefer watching video lectures and tutorials' },
    { value: 'project', label: 'Project-Based Learning', description: 'Learn by building real-world projects' },
    { value: 'interactive', label: 'Interactive Coding', description: 'Hands-on exercises and coding challenges' },
    { value: 'comprehensive', label: 'Comprehensive Courses', description: 'In-depth courses with multiple formats' }
  ];

  const handleArraySelection = (field: 'interests' | 'goals', value: string) => {
    setQuestionnaire(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const generateRecommendations = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
    
    // Enhanced recommendation algorithm based on comprehensive questionnaire
    let filtered = courses.filter(course => {
      // Experience level filtering (mandatory)
      if (questionnaire.experience === 'beginner' && course.level !== 'Beginner') return false;
      if (questionnaire.experience === 'advanced' && course.level === 'Beginner') return false;
      
      // Interest matching (high priority)
      const hasMatchingInterest = questionnaire.interests.some(interest =>
        course.title.toLowerCase().includes(interest.toLowerCase()) ||
        course.description.toLowerCase().includes(interest.toLowerCase()) ||
        course.skills?.some(skill => skill.toLowerCase().includes(interest.toLowerCase()))
      );
      if (!hasMatchingInterest && questionnaire.interests.length > 0) return false;
      
      return true;
    });

    // Enhanced scoring algorithm
    filtered = filtered.map(course => {
      let score = 50; // Base score
      const reasons = [];
      
      // Interest matching (25 points max)
      questionnaire.interests.forEach(interest => {
        if (course.title.toLowerCase().includes(interest.toLowerCase())) {
          score += 15;
          reasons.push(`Strongly matches your interest in ${interest}`);
        } else if (course.description.toLowerCase().includes(interest.toLowerCase()) ||
                  course.skills?.some(skill => skill.toLowerCase().includes(interest.toLowerCase()))) {
          score += 10;
          reasons.push(`Relates to your interest in ${interest}`);
        }
      });
      
      // Experience level matching (15 points max)
      if (questionnaire.experience === 'beginner' && course.level === 'Beginner') {
        score += 15;
        reasons.push('Perfect for beginners');
      } else if (questionnaire.experience === 'intermediate' && course.level === 'Intermediate') {
        score += 15;
        reasons.push('Ideal for intermediate learners');
      } else if (questionnaire.experience === 'advanced' && course.level === 'Advanced') {
        score += 15;
        reasons.push('Designed for advanced learners');
      }
      
      // Career level and goals alignment (10 points max)
      questionnaire.goals.forEach(goal => {
        if (goal.includes('Career') && course.title.toLowerCase().includes('career')) {
          score += 5;
          reasons.push('Great for career changers');
        } else if (goal.includes('Certified') && course.title.toLowerCase().includes('certification')) {
          score += 5;
          reasons.push('Offers professional certification');
        } else if (goal.includes('Skill') && course.title.toLowerCase().includes('advanced')) {
          score += 3;
          reasons.push('Enhances existing skills');
        }
      });
      
      // Past learning experience alignment (5 points max)
      if (questionnaire.timeCommitment === '1-2') {
        if (course.level === 'Beginner' && course.duration && course.duration.includes('week')) {
          score += 5;
          reasons.push('Perfect starting point for new learners');
        }
      } else if (questionnaire.timeCommitment === '10+') {
        if (course.title.toLowerCase().includes('advanced') || course.title.toLowerCase().includes('bootcamp')) {
          score += 5;
          reasons.push('Challenging content for experienced learners');
        }
      } else if (questionnaire.timeCommitment === '6-10' || questionnaire.timeCommitment === '3-5') {
        if (course.level === 'Intermediate') {
          score += 4;
          reasons.push('Matches your learning experience level');
        }
      }

      // Course format preference alignment (5 points max)
      if (questionnaire.learningStyle === 'video' && course.title.toLowerCase().includes('video')) {
        score += 5;
        reasons.push('Video-based format matches your preference');
      } else if (questionnaire.learningStyle === 'project' && course.title.toLowerCase().includes('project')) {
        score += 5;
        reasons.push('Project-focused learning approach');
      } else if (questionnaire.learningStyle === 'interactive' && 
                 (course.title.toLowerCase().includes('interactive') || course.title.toLowerCase().includes('coding'))) {
        score += 5;
        reasons.push('Interactive hands-on format');
      } else if (questionnaire.learningStyle === 'comprehensive') {
        score += 3;
        reasons.push('Comprehensive learning path');
      }
      
      // Ensure we have at least one reason
      if (reasons.length === 0) {
        reasons.push('Recommended based on your comprehensive profile');
      }
      
      return {
        ...course,
        score: Math.min(score, 100), // Cap at 100
        reasons: reasons.slice(0, 3) // Limit to top 3 reasons
      };
    });

    // Sort by score and get top recommendations
    const sortedRecommendations = filtered
      .sort((a, b) => b.score - a.score)
      .slice(0, 8); // Increased to 8 recommendations
    
    setRecommendations(sortedRecommendations);
    
    // Save results to backend
    try {
      const token = localStorage.getItem('authToken');
      if (token) {
        const response = await fetch(`${API_BASE_URL}/recommendations/save-questionnaire`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            questionnaire,
            recommendations: sortedRecommendations
          })
        });
        
        if (response.ok) {
          console.log('Questionnaire results saved successfully');
        } else {
          console.warn('Failed to save questionnaire results');
        }
      }
    } catch (error) {
      console.error('Error saving questionnaire results:', error);
      // Don't show error to user, just log it
    }
    
    setLoading(false);
    setStep(6);
  };

  const resetModal = () => {
    setStep(1);
    setQuestionnaire({
      experience: '',
      interests: [],
      goals: [],
      timeCommitment: '',
      learningStyle: ''
    });
    setRecommendations([]);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white relative">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 p-3 rounded-full">
              <Brain className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">AI Course Recommender</h2>
              <p className="text-blue-100">Find your perfect learning path</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span>Step {step} of {step <= 5 ? '5' : '6'}</span>
              <span>{Math.round((step / (step <= 5 ? 5 : 6)) * 100)}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{ width: `${(step / (step <= 5 ? 5 : 6)) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Step 1: Experience Level */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  What's your experience level?
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  This helps us recommend courses at the right difficulty level
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {experienceOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setQuestionnaire(prev => ({ ...prev, experience: option.value }))}
                    className={`p-6 rounded-2xl border-2 text-left transition-all duration-300 hover:scale-105 ${
                      questionnaire.experience === option.value
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                    }`}
                  >
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-1">
                      {option.label}
                    </h4>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                      {option.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Interests */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  What interests you most?
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Select all areas that spark your curiosity (multiple selections allowed)
                </p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {interestOptions.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => handleArraySelection('interests', interest)}
                    className={`p-4 rounded-xl border-2 text-center transition-all duration-300 hover:scale-105 ${
                      questionnaire.interests.includes(interest)
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
                        : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
                    }`}
                  >
                    <span className="font-medium text-sm">{interest}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Goals */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  What are your learning goals?
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Select what you hope to achieve (multiple selections allowed)
                </p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {goalOptions.map((goal) => (
                  <button
                    key={goal}
                    onClick={() => handleArraySelection('goals', goal)}
                    className={`p-4 rounded-xl border-2 text-center transition-all duration-300 hover:scale-105 ${
                      questionnaire.goals.includes(goal)
                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                        : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
                    }`}
                  >
                    <span className="font-medium text-sm">{goal}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Past Courses Completed */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  How many online courses have you completed?
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  This helps us understand your learning experience level
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {timeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setQuestionnaire(prev => ({ ...prev, timeCommitment: option.value }))}
                    className={`p-6 rounded-2xl border-2 text-left transition-all duration-300 hover:scale-105 ${
                      questionnaire.timeCommitment === option.value
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-orange-300'
                    }`}
                  >
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-1">
                      {option.label}
                    </h4>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                      {option.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Preferred Course Format */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  What course format works best for you?
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Choose the teaching style that helps you learn effectively
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {learningOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setQuestionnaire(prev => ({ ...prev, learningStyle: option.value }))}
                    className={`p-6 rounded-2xl border-2 text-left transition-all duration-300 hover:scale-105 ${
                      questionnaire.learningStyle === option.value
                        ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-cyan-300'
                    }`}
                  >
                    <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-1">
                      {option.label}
                    </h4>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                      {option.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 6: Recommendations */}
          {step === 6 && (
            <div className="space-y-6">
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Analyzing Your Preferences...
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    Our AI is finding the perfect courses for you
                  </p>
                </div>
              ) : (
                <>
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-2 mb-4">
                      <Sparkles className="w-8 h-8 text-yellow-500" />
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Your Personalized Recommendations
                      </h3>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300">
                      Based on your preferences, here are the courses we recommend
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {recommendations.map((course, index) => (
                      <div
                        key={course.id}
                        className="group bg-gradient-to-br from-white to-blue-50/50 dark:from-gray-800 dark:to-blue-900/20 rounded-2xl border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-all duration-300 overflow-hidden cursor-pointer"
                        onClick={() => {
                          onCourseSelect(course);
                          handleClose();
                        }}
                      >
                        <div className="relative">
                          <img
                            src={course.thumbnail || 'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=400'}
                            alt={course.title}
                            className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded text-xs font-bold">
                            #{index + 1} Match
                          </div>
                        </div>
                        
                        <div className="p-4">
                          <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-2 line-clamp-1">
                            {course.title}
                          </h4>
                          <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                            {course.description}
                          </p>
                          
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                course.level === 'Beginner' ? 'bg-green-100 text-green-700' :
                                course.level === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {course.level}
                              </span>
                              <div className="flex items-center space-x-1">
                                <Clock className="w-3 h-3" />
                                <span className="text-gray-600 dark:text-gray-400">{course.duration}</span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                              <span className="font-medium">
                                {typeof course.rating === 'number' ? course.rating : course.rating?.average || 4.5}
                              </span>
                            </div>
                          </div>
                          
                          <button className="w-full mt-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-colors">
                            Start Learning
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {recommendations.length === 0 && (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        No Perfect Matches Found
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4">
                        Don't worry! Try adjusting your preferences or browse all available courses.
                      </p>
                      <button
                        onClick={() => setStep(1)}
                        className="px-6 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                      >
                        Try Again
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 6 ? (
          <div className="bg-gray-50 dark:bg-gray-800 px-8 py-4 flex items-center justify-between">
            <button
              onClick={handleClose}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <span>Close</span>
            </button>
            
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  handleClose();
                  navigate('/recommendations');
                }}
                className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-colors font-medium"
              >
                <span>View All Recommendations</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : step < 6 && (
          <div className="bg-gray-50 dark:bg-gray-800 px-8 py-4 flex items-center justify-between">
            <button
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            
            <div className="flex space-x-2">
              {Array.from({ length: 5 }, (_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i + 1 <= step ? 'bg-blue-500' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
            
            <button
              onClick={() => {
                if (step === 5) {
                  generateRecommendations();
                } else {
                  setStep(Math.min(6, step + 1));
                }
              }}
              disabled={
                (step === 1 && !questionnaire.experience) ||
                (step === 2 && questionnaire.interests.length === 0) ||
                (step === 3 && questionnaire.goals.length === 0) ||
                (step === 4 && !questionnaire.timeCommitment) ||
                (step === 5 && !questionnaire.learningStyle)
              }
              className="flex items-center space-x-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span>{step === 5 ? 'Get Recommendations' : 'Next'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendationModal;