import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PlayCircle, ChevronLeft, Loader2, ChevronDown, ChevronRight, BookOpen, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import courseService from '../services/course.service';
import lessonService from '../services/lesson.service';

const CourseDetailPage = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [lessonContent, setLessonContent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);
  const [expandedChapters, setExpandedChapters] = useState({ 0: true });

  const toggleChapter = (index) => {
    setExpandedChapters(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const data = await courseService.getCourseById(id);
        setCourse(data);
        if (data.lessons && data.lessons.length > 0) {
          setActiveLessonId(data.lessons[0]._id);
        }
      } catch (error) {
        console.error('Lỗi tải khóa học', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourseData();
  }, [id]);

  useEffect(() => {
    if (activeLessonId) {
      const fetchLesson = async () => {
        setIsLoadingLesson(true);
        try {
          const lessonData = await lessonService.getLessonById(activeLessonId);
          setLessonContent(lessonData);
        } catch (error) {
          console.error('Lỗi tải nội dung bài giảng', error);
        } finally {
          setIsLoadingLesson(false);
        }
      };
      fetchLesson();
    }
  }, [activeLessonId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-background">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!course) {
    return <div className="text-center mt-20">Không tìm thấy khóa học</div>;
  }

  // Mock chapters for demonstration since the current data structure is flat
  // In a real scenario, this would come from the backend
  const chapters = [
    {
      title: "Chương 1: Kiến thức nền tảng",
      lessons: course.lessons || []
    }
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] bg-slate-50">
      {/* Sidebar */}
      <div className="w-full md:w-72 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col md:h-[calc(100vh-80px)] md:sticky md:top-20 z-10">
        <div className="p-4 border-b border-gray-100">
          <Link to="/" className="text-[11px] text-gray-400 hover:text-primary flex items-center mb-3 transition-colors font-bold uppercase tracking-wider">
            <ChevronLeft size={14} className="mr-1" /> Trở lại
          </Link>
          <h2 className="font-extrabold text-sm text-gray-800 line-clamp-2 leading-tight uppercase tracking-tight">{course.title}</h2>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
          <div className="py-2">
            {chapters.map((chapter, cIndex) => (
              <div key={cIndex} className="mb-1">
                {/* Chapter Header */}
                <button
                  onClick={() => toggleChapter(cIndex)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-gray-50/50 hover:bg-gray-50 transition-colors border-y border-gray-100/50"
                >
                  <div className="flex items-center gap-2">
                    <Layers size={14} className="text-primary" />
                    <span className="text-[12px] font-bold text-gray-700 uppercase tracking-tight">{chapter.title}</span>
                  </div>
                  {expandedChapters[cIndex] ? <ChevronDown size={14} className="text-gray-400" /> : <ChevronRight size={14} className="text-gray-400" />}
                </button>

                {/* Lessons List */}
                <AnimatePresence>
                  {expandedChapters[cIndex] && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      {chapter.lessons.map((lesson, lIndex) => (
                        <button
                          key={lesson._id}
                          onClick={() => setActiveLessonId(lesson._id)}
                          className={`w-full text-left px-5 py-2.5 flex items-center gap-3 transition-all border-l-2 ${
                            activeLessonId === lesson._id 
                              ? 'bg-primary/5 border-primary text-primary' 
                              : 'border-transparent hover:bg-gray-50 text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <div className={`flex-shrink-0 ${activeLessonId === lesson._id ? 'text-primary' : 'text-gray-300'}`}>
                            <PlayCircle size={14} className={activeLessonId === lesson._id ? 'fill-primary/10' : ''} />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[12px] font-medium truncate leading-tight">{lesson.title}</span>
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto relative">
        {isLoadingLesson ? (
          <div className="absolute inset-0 flex justify-center items-center bg-white/50 backdrop-blur-sm z-10">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : null}
        
        {lessonContent ? (
          <div className="max-w-4xl mx-auto p-4 md:p-10 pb-20">
            <div className="mb-10">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">{lessonContent.title}</h1>
              {lessonContent.videoUrl && (
                <div className="aspect-video bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-100/10">
                  {(() => {
                    const url = lessonContent.videoUrl;
                    let src = url;
                    try {
                      const u = new URL(url);
                      if (u.hostname.includes('drive.google.com')) {
                        // Convert share link like /file/d/FILE_ID/view?usp=sharing to the preview embed URL
                        // Use /preview so it can be embedded in an iframe
                        src = url.replace('/view', '/preview');
                      }
                    } catch (e) {
                      // not a valid URL, leave as-is
                    }

                    return (
                      <iframe
                        width="100%"
                        height="100%"
                        src={src}
                        title="Video Player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      ></iframe>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Nội dung và bài tập đã được gỡ bỏ theo yêu cầu */}
          </div>
        ) : (
          <div className="flex justify-center items-center h-full text-gray-500 font-medium text-lg">
            Chọn một bài học ở thanh bên để bắt đầu
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetailPage;
