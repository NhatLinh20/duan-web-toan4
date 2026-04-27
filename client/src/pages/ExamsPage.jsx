import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Clock, Plus, Loader2, GraduationCap, BookOpen, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
import examService from '../services/exam.service';
import useAuthStore from '../store/useAuthStore';

const gradeColors = {
  6: 'bg-rose-100',
  7: 'bg-rose-100',
  8: 'bg-rose-100',
  9: 'bg-rose-100',
  10: 'bg-rose-100',
  11: 'bg-rose-100',
  12: 'bg-rose-100',
};

const ExamsPage = ({ isAdmin = false }) => {
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const isTeacher = user && (user.role === 'teacher' || user.role === 'admin');

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const data = await examService.getExams();
        setExams(data);
      } catch (error) {
        console.error('Lỗi tải danh sách đề', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchExams();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  const handleCardClick = (event, examId) => {
    // Keep native behavior for inner actions (start button, result button...)
    if (event.target.closest('a, button')) return;
    navigate(`/exams/${examId}/take`);
  };

  const handleCardKeyDown = (event, examId) => {
    if (event.target.closest('a, button')) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      navigate(`/exams/${examId}/take`);
    }
  };

  const PageContent = (
    <div className={isAdmin ? "" : "container mx-auto p-4 py-8"}>
      {/* Header */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          {!isAdmin && (
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Link to="/" className="hover:text-primary transition-colors">Trang chủ</Link>
              <span>/</span>
              <span className="text-gray-800 font-medium">Luyện đề</span>
            </div>
          )}
          <h1 className={`${isAdmin ? 'text-2xl' : 'text-4xl'} font-bold text-gray-900 mb-2`}>
            {isAdmin ? 'Quản lý Đề thi' : 'Luyện Đề Thi'}
          </h1>
          <p className="text-gray-500 text-lg">
            {isAdmin ? 'Quản trị và theo dõi hiệu suất các đề thi' : 'Rèn luyện kỹ năng làm bài với các đề thi thực chiến'}
          </p>
        </div>
        {isTeacher && (
          <Link
            to={isAdmin ? "/admin/exams/create" : "/exams/create"}
            className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 hover:bg-primary-dark transition-colors flex items-center self-start"
          >
            <Plus size={20} className="mr-2" /> Tạo đề mới
          </Link>
        )}
      </div>

      {exams.length === 0 ? (
        <div className="text-center py-20 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
          <FileText size={60} className="mx-auto mb-4 opacity-30" />
          <p className="text-xl font-medium">Chưa có đề thi nào</p>
          {isTeacher && <p className="mt-2">Hãy bấm "Tạo đề mới" để bắt đầu!</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exams.map((exam, index) => {
            // Count question types
            const mcCount = exam.questions?.filter(q => q.type === 'multiple_choice').length || 0;
            const tfCount = exam.questions?.filter(q => q.type === 'true_false').length || 0;
            const saCount = exam.questions?.filter(q => q.type === 'short_answer').length || 0;

            return (
              <motion.div
                key={exam._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="bg-white rounded-[26px] overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group border border-rose-100/80 flex flex-col cursor-pointer"
                role="link"
                tabIndex={0}
                onClick={(event) => handleCardClick(event, exam._id)}
                onKeyDown={(event) => handleCardKeyDown(event, exam._id)}
              >
                {/* Header gradient */}
                <div className={`h-36 ${gradeColors[exam.grade] || 'bg-rose-100'} flex flex-col items-center justify-center px-4 relative`}>
                  <span className="absolute top-3 right-3 bg-white/80 text-primary text-xs font-bold px-2.5 py-1 rounded-full">
                    Lớp {exam.grade}
                  </span>
                  <h2 className="text-slate-800 font-bold text-2xl leading-tight font-sans text-center px-4 break-words">
                    {exam.title}
                  </h2>
                </div>

                {/* Info Row */}
                {/* Question type breakdown */}
                <div className="px-6 py-6 flex-grow">
                  <p className="text-slate-600 text-2xl leading-relaxed mb-4 line-clamp-2 font-sans">
                    {exam.description}
                  </p>
                  <div className="grid grid-cols-2 gap-3 items-start">
                    {/* Cột 1: Loại câu hỏi */}
                    <div className="flex flex-col gap-2">
                      {mcCount > 0 && (
                        <span className="text-[11px] font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg border border-amber-100 font-sans whitespace-nowrap w-fit">
                          Trắc nghiệm: {mcCount}
                        </span>
                      )}
                      {tfCount > 0 && (
                        <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100 font-sans whitespace-nowrap w-fit">
                          Đúng/Sai: {tfCount}
                        </span>
                      )}
                      {saCount > 0 && (
                        <span className="text-[11px] font-bold bg-violet-50 text-violet-700 px-2.5 py-1 rounded-lg border border-violet-100 font-sans whitespace-nowrap w-fit">
                          Trả lời ngắn: {saCount}
                        </span>
                      )}
                    </div>

                    {/* Cột 2: Thông tin chung */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[11px] font-bold bg-slate-50 text-slate-500 px-2.5 py-1 rounded-lg border border-slate-100 font-sans whitespace-nowrap flex items-center gap-1 w-fit">
                        <Clock size={12} /> {exam.duration}'
                      </span>
                      <span className="text-[11px] font-bold bg-slate-50 text-slate-500 px-2.5 py-1 rounded-lg border border-slate-100 font-sans whitespace-nowrap flex items-center gap-1 w-fit">
                        <BookOpen size={12} /> {exam.questionCount} câu
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action */}
                <div className="px-4 pb-4 pt-3 border-t border-rose-100/70 flex items-center justify-end gap-2">
                   <Link
                    to={`/exams/${exam._id}/take`}
                    className="shrink-0 flex items-center justify-center bg-rose-100 hover:bg-rose-200 text-primary px-3 py-2 rounded-xl text-xs font-bold transition-colors font-sans whitespace-nowrap"
                  >
                    {isAdmin ? 'Xem đề' : 'Bắt đầu thi ›'}
                  </Link>
                  {isTeacher && isAdmin && (
                    <Link
                      to={`/exams/${exam._id}/results`}
                      className="shrink-0 flex items-center justify-center bg-teal-50 hover:bg-teal-100 text-teal-700 px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <BarChart3 size={15} className="mr-1" /> Kết quả
                    </Link>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );

  return PageContent;
};

export default ExamsPage;
