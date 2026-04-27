import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Loader2, ChevronRight } from 'lucide-react';
import courseService from '../services/course.service';
import { motion } from 'framer-motion';

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await courseService.getCourses();
        setCourses(data);
      } catch (error) {
        console.error('Lỗi khi tải khóa học', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 py-8">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Các Khóa Học Nổi Bật</h1>
        <p className="text-gray-500 text-lg">Chinh phục điểm cao với lộ trình học tập bài bản từ Li-Math</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses.map((course, index) => (
          <motion.div
            key={course._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 group border border-gray-100 flex flex-col"
          >
            <div className="h-48 bg-gradient-to-br from-primary/20 to-red-100 flex items-center justify-center relative overflow-hidden">
              <BookOpen size={60} className="text-primary/40 group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-primary">
                Mới
              </div>
            </div>
            
            <div className="p-6 flex-grow flex flex-col">
              <h2 className="text-2xl font-bold text-gray-800 mb-3 group-hover:text-primary transition-colors line-clamp-2">
                {course.title}
              </h2>
              <p className="text-gray-600 mb-6 line-clamp-3 text-sm leading-relaxed flex-grow">
                {course.description}
              </p>
              
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                <div className="flex items-center text-sm text-gray-500 font-medium">
                  <Clock size={16} className="mr-2 text-primary" />
                  Học tự do
                </div>
                <Link
                  to={`/courses/${course._id}`}
                  className="bg-primary/10 text-primary hover:bg-primary hover:text-white px-4 py-2 rounded-xl transition-all font-semibold flex items-center"
                >
                  Vào học <ChevronRight size={16} className="ml-1" />
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CoursesPage;
