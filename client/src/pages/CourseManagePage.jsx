import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit, 
  ChevronRight, 
  ChevronDown, 
  PlayCircle, 
  Save, 
  X, 
  GripVertical,
  PlusCircle,
  Layers,
  FileText,
  Video,
  Loader2
} from 'lucide-react';
import courseService from '../services/course.service';
import lessonService from '../services/lesson.service';
import { motion, AnimatePresence } from 'framer-motion';

const CourseManagePage = () => {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingCourse, setEditingCourse] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch all courses on mount
  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const data = await courseService.getCourses();
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCourse = async () => {
    const title = prompt('Nhập tên khóa học mới:');
    if (!title) return;

    try {
      await courseService.createCourse({ title, description: '' });
      fetchCourses();
    } catch (error) {
      console.error('Error creating course:', error);
      alert('Không thể tạo khóa học');
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa khóa học này? Tất cả bài giảng liên quan cũng sẽ bị xóa.')) return;

    try {
      await courseService.deleteCourse(id);
      fetchCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
      alert('Không thể xóa khóa học');
    }
  };

  const startEditing = async (id) => {
    setIsLoading(true);
    try {
      const course = await courseService.getCourseById(id);
      setEditingCourse(course);
    } catch (error) {
      console.error('Error fetching course details:', error);
      alert('Không thể tải thông tin khóa học');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCourse = async () => {
    if (!editingCourse) return;
    setIsSaving(true);
    try {
      await courseService.updateCourse(editingCourse._id, editingCourse);
      setEditingCourse(null);
      fetchCourses();
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Không thể lưu khóa học');
    } finally {
      setIsSaving(false);
    }
  };

  const addChapter = () => {
    const newChapter = {
      title: 'Chương mới',
      lessons: []
    };
    setEditingCourse({
      ...editingCourse,
      chapters: [...(editingCourse.chapters || []), newChapter]
    });
  };

  const updateChapterTitle = (index, title) => {
    const chapters = [...editingCourse.chapters];
    chapters[index].title = title;
    setEditingCourse({ ...editingCourse, chapters });
  };

  const deleteChapter = (index) => {
    if (!window.confirm('Xóa chương này?')) return;
    const chapters = [...editingCourse.chapters];
    chapters.splice(index, 1);
    setEditingCourse({ ...editingCourse, chapters });
  };

  const addLessonToChapter = async (chapterIndex) => {
    const title = prompt('Nhập tên bài giảng:');
    if (!title) return;

    try {
      const newLesson = await lessonService.createLesson({
        title,
        courseId: editingCourse._id,
        content: '',
        videoUrl: ''
      });

      const chapters = [...editingCourse.chapters];
      chapters[chapterIndex].lessons.push(newLesson);
      setEditingCourse({ ...editingCourse, chapters });
    } catch (error) {
      console.error('Error creating lesson:', error);
      alert('Không thể tạo bài giảng');
    }
  };

  const removeLessonFromChapter = (chapterIndex, lessonIndex) => {
    if (!window.confirm('Gỡ bài giảng này khỏi chương? (Bài giảng vẫn tồn tại trong hệ thống)')) return;
    const chapters = [...editingCourse.chapters];
    chapters[chapterIndex].lessons.splice(lessonIndex, 1);
    setEditingCourse({ ...editingCourse, chapters });
  };

  const [editingLesson, setEditingLesson] = useState(null);

  const openLessonEditor = (lesson) => {
    setEditingLesson({ ...lesson });
  };

  const handleUpdateLessonDetail = async () => {
    try {
      const updated = await lessonService.updateLesson(editingLesson._id, editingLesson);
      
      const chapters = editingCourse.chapters.map(ch => ({
        ...ch,
        lessons: ch.lessons.map(l => l._id === updated._id ? updated : l)
      }));
      
      setEditingCourse({ ...editingCourse, chapters });
      setEditingLesson(null);
    } catch (error) {
      console.error('Error updating lesson:', error);
      alert('Không thể cập nhật bài giảng');
    }
  };

  if (isLoading && !editingCourse) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!editingCourse ? (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-800">Quản lý Khóa học</h2>
            <button 
              onClick={handleCreateCourse}
              className="bg-primary text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-primary-dark transition-all shadow-md shadow-primary/20"
            >
              <Plus size={20} /> Tạo Khóa học
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {courses.map(course => (
              <div key={course._id} className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center justify-between hover:shadow-md transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-primary">
                    <Layers size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{course.title}</h3>
                    <p className="text-sm text-slate-500">{course.description || 'Chưa có mô tả'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => startEditing(course._id)}
                    className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                    title="Chỉnh sửa"
                  >
                    <Edit size={20} />
                  </button>
                  <button 
                    onClick={() => handleDeleteCourse(course._id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="Xóa"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm sticky top-0 z-20">
            <div className="flex items-center gap-4">
              <button onClick={() => setEditingCourse(null)} className="p-2 hover:bg-slate-100 rounded-lg">
                <X size={20} />
              </button>
              <div>
                <input 
                  type="text" 
                  value={editingCourse.title} 
                  onChange={(e) => setEditingCourse({...editingCourse, title: e.target.value})}
                  className="font-bold text-xl text-slate-800 bg-transparent border-b border-transparent focus:border-primary outline-none"
                />
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mt-1">Đang chỉnh sửa khóa học</p>
              </div>
            </div>
            <button 
              onClick={handleSaveCourse}
              disabled={isSaving}
              className="bg-primary text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-primary-dark transition-all disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} Lưu thay đổi
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-700">Cấu trúc Chương bài</h3>
                <button 
                  onClick={addChapter}
                  className="text-primary text-sm font-bold flex items-center gap-1 hover:underline"
                >
                  <PlusCircle size={16} /> Thêm chương
                </button>
              </div>

              <div className="space-y-4">
                {editingCourse.chapters?.map((chapter, cIndex) => (
                  <div key={cIndex} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                    <div className="p-4 bg-slate-50/50 flex items-center justify-between border-b border-slate-100">
                      <div className="flex items-center gap-3 flex-1">
                        <GripVertical size={18} className="text-slate-300 cursor-grab" />
                        <input 
                          type="text" 
                          value={chapter.title} 
                          onChange={(e) => updateChapterTitle(cIndex, e.target.value)}
                          className="bg-transparent font-bold text-slate-700 outline-none focus:text-primary w-full"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => addLessonToChapter(cIndex)}
                          className="p-1.5 text-primary hover:bg-primary/10 rounded-md transition-all"
                          title="Thêm bài giảng"
                        >
                          <PlusCircle size={18} />
                        </button>
                        <button 
                          onClick={() => deleteChapter(cIndex)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-all"
                          title="Xóa chương"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="p-2 space-y-1">
                      {chapter.lessons?.map((lesson, lIndex) => (
                        <div key={lIndex} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-all group">
                          <div className="flex items-center gap-3">
                            <PlayCircle size={16} className="text-slate-300" />
                            <span className="text-sm font-medium text-slate-600">{lesson.title}</span>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                            <button 
                              onClick={() => openLessonEditor(lesson)}
                              className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-md"
                              title="Sửa nội dung"
                            >
                              <Edit size={14} />
                            </button>
                            <button 
                              onClick={() => removeLessonFromChapter(cIndex, lIndex)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md"
                              title="Gỡ khỏi chương"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(!chapter.lessons || chapter.lessons.length === 0) && (
                        <div className="p-8 text-center text-slate-400 text-xs italic">
                          Chưa có bài giảng trong chương này
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-700">Thông tin chung</h3>
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Mô tả khóa học</label>
                  <textarea 
                    rows={4}
                    value={editingCourse.description}
                    onChange={(e) => setEditingCourse({...editingCourse, description: e.target.value})}
                    className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="Mô tả tóm tắt về khóa học..."
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingLesson && (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-xl text-slate-800">Sửa Bài Giảng</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Nội dung chi tiết</p>
              </div>
              <button onClick={() => setEditingLesson(null)} className="p-2 hover:bg-slate-100 rounded-xl">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Tiêu đề bài giảng</label>
                <input 
                  type="text"
                  value={editingLesson.title}
                  onChange={(e) => setEditingLesson({...editingLesson, title: e.target.value})}
                  className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                  <Video size={16} className="text-primary" /> URL Video
                </label>
                <input 
                  type="text"
                  value={editingLesson.videoUrl}
                  onChange={(e) => setEditingLesson({...editingLesson, videoUrl: e.target.value})}
                  className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                  <FileText size={16} className="text-primary" /> Nội dung
                </label>
                <textarea 
                  rows={10}
                  value={editingLesson.content}
                  onChange={(e) => setEditingLesson({...editingLesson, content: e.target.value})}
                  className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                />
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
              <button onClick={() => setEditingLesson(null)} className="flex-1 py-3 font-bold text-slate-600 hover:bg-slate-200 rounded-2xl transition-all">Hủy</button>
              <button onClick={handleUpdateLessonDetail} className="flex-1 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/20">Xác nhận</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CourseManagePage;
