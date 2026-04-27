import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Trash2, ChevronLeft, Loader2, FileUp } from 'lucide-react';
import examService from '../services/exam.service';

const QUESTION_TYPES = [
  { value: 'multiple_choice', label: 'Trắc nghiệm (4 phương án)' },
  { value: 'true_false', label: 'Đúng / Sai (4 mệnh đề)' },
  { value: 'short_answer', label: 'Trả lời ngắn' },
];

const emptyQuestion = (type = 'multiple_choice') => ({
  type,
  content: '',
  options: type === 'true_false' ? ['', '', '', ''] : type === 'multiple_choice' ? ['', '', '', ''] : [],
  correctAnswer: type === 'true_false' ? '{"0":"","1":"","2":"","3":""}' : ''
});

const ExamCreatePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');
  const backPath = isAdminPath ? '/admin/exams' : '/exams';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [grade, setGrade] = useState(9);
  const [duration, setDuration] = useState(45);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [pdfFile, setPdfFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addQuestion = () => {
    setQuestions([...questions, emptyQuestion()]);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };

    if (field === 'type') {
      if (value === 'true_false') {
        updated[index].options = ['', '', '', ''];
        updated[index].correctAnswer = '{"0":"","1":"","2":"","3":""}';
      } else if (value === 'multiple_choice') {
        updated[index].options = ['', '', '', ''];
        updated[index].correctAnswer = '';
      } else {
        updated[index].options = [];
        updated[index].correctAnswer = '';
      }
    }

    setQuestions(updated);
  };

  const updateOption = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  // For true_false correct answer (JSON-based)
  const setTrueFalseCorrect = (qIndex, subIndex, value) => {
    const updated = [...questions];
    try {
      const parsed = JSON.parse(updated[qIndex].correctAnswer);
      parsed[subIndex] = value;
      updated[qIndex].correctAnswer = JSON.stringify(parsed);
    } catch {
      const obj = {};
      obj[subIndex] = value;
      updated[qIndex].correctAnswer = JSON.stringify(obj);
    }
    setQuestions(updated);
  };

  const getTrueFalseCorrect = (qIndex, subIndex) => {
    try {
      const parsed = JSON.parse(questions[qIndex].correctAnswer);
      return parsed[subIndex] || '';
    } catch { return ''; }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) return alert('Vui lòng nhập tên đề thi');
    if (questions.length === 0) return alert('Vui lòng thêm ít nhất 1 câu hỏi');

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.content.trim()) return alert(`Câu ${i + 1}: Chưa nhập nội dung`);
      if (q.type === 'true_false') {
        const parsed = JSON.parse(q.correctAnswer);
        const allFilled = Object.values(parsed).every(v => v === 'Đúng' || v === 'Sai');
        if (!allFilled) return alert(`Câu ${i + 1}: Chưa chọn Đúng/Sai cho tất cả mệnh đề`);
      } else {
        if (!q.correctAnswer.trim()) return alert(`Câu ${i + 1}: Chưa chọn đáp án đúng`);
      }
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('grade', grade);
      formData.append('duration', duration);
      formData.append('questions', JSON.stringify(questions));
      if (pdfFile) formData.append('pdf', pdfFile);

      await examService.createExam(formData);
      navigate(backPath);
    } catch (error) {
      console.error('Lỗi tạo đề', error);
      alert('Đã xảy ra lỗi khi tạo đề thi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`${isAdminPath ? "" : "container mx-auto p-4 py-8 max-w-4xl"}`}>
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => navigate(backPath)} className="text-gray-400 hover:text-primary flex items-center text-sm font-medium transition-colors">
          <ChevronLeft size={16} className="mr-1" /> Quay lại
        </button>
        <h1 className="text-xl font-bold text-gray-900">Tạo Đề Thi Mới</h1>
        <div className="w-20"></div> {/* Spacer to center title if needed, or for extra action */}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold text-gray-700">Thông tin đề thi</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 mb-1">Tên đề thi *</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                placeholder="VD: Đề kiểm tra 15 phút..." />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 mb-1">Mô tả</label>
              <input type="text" value={description} onChange={e => setDescription(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                placeholder="Mô tả ngắn gọn..." />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 mb-1">Lớp *</label>
              <select value={grade} onChange={e => setGrade(Number(e.target.value))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition bg-white">
                {[6, 7, 8, 9, 10, 11, 12].map(g => (
                  <option key={g} value={g}>Lớp {g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 mb-1">Thời gian (phút) *</label>
              <input type="number" value={duration} onChange={e => setDuration(Number(e.target.value))} min={5} max={180}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-400 mb-1">File PDF đề gốc (tuỳ chọn)</label>
            <label className="flex items-center gap-3 border-2 border-dashed border-gray-100 rounded-lg p-3 cursor-pointer hover:border-primary/40 transition">
              <FileUp size={20} className="text-gray-300" />
              <span className="text-xs text-gray-400">{pdfFile ? pdfFile.name : 'Chọn file PDF...'}</span>
              <input type="file" accept=".pdf" className="hidden" onChange={e => setPdfFile(e.target.files[0])} />
            </label>
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-gray-700">Danh sách câu hỏi ({questions.length})</h2>

          {questions.map((q, qIndex) => (
            <div key={qIndex} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                  Câu {qIndex + 1}
                </span>
                <div className="flex items-center gap-3">
                  <select value={q.type} onChange={e => updateQuestion(qIndex, 'type', e.target.value)}
                    className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:ring-2 focus:ring-primary/20 outline-none">
                    {QUESTION_TYPES.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                  {questions.length > 1 && (
                    <button type="button" onClick={() => removeQuestion(qIndex)}
                      className="text-gray-300 hover:text-red-500 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-600 mb-1.5">Nội dung câu hỏi *</label>
                <textarea value={q.content} onChange={e => updateQuestion(qIndex, 'content', e.target.value)} rows={2}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition resize-none text-sm"
                  placeholder="Nhập nội dung câu hỏi..." />
              </div>

              {/* ===== TRẮC NGHIỆM ===== */}
              {q.type === 'multiple_choice' && (
                <>
                  <div className="space-y-2 mb-4">
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Các phương án</label>
                    {q.options.map((opt, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {String.fromCharCode(65 + oIndex)}
                        </span>
                        <input type="text" value={opt} onChange={e => updateOption(qIndex, oIndex, e.target.value)}
                          className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                          placeholder={`Phương án ${String.fromCharCode(65 + oIndex)}`} />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1.5">Đáp án đúng *</label>
                    <div className="flex gap-3">
                      {['A', 'B', 'C', 'D'].map(letter => (
                        <button key={letter} type="button" onClick={() => updateQuestion(qIndex, 'correctAnswer', letter)}
                          className={`w-12 h-12 rounded-xl font-bold text-lg border-2 transition-all ${
                            q.correctAnswer === letter
                              ? 'border-primary bg-primary text-white shadow-md'
                              : 'border-gray-200 text-gray-500 hover:border-gray-300'
                          }`}>
                          {letter}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* ===== ĐÚNG / SAI (4 mệnh đề) ===== */}
              {q.type === 'true_false' && (
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-600 mb-1">4 mệnh đề (nhập nội dung + chọn Đúng/Sai)</label>
                  {q.options.map((opt, oIndex) => {
                    const letter = String.fromCharCode(97 + oIndex);
                    const correctVal = getTrueFalseCorrect(qIndex, oIndex);
                    return (
                      <div key={oIndex} className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {letter}
                        </span>
                        <input type="text" value={opt} onChange={e => updateOption(qIndex, oIndex, e.target.value)}
                          className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                          placeholder={`Mệnh đề ${letter})`} />
                        <button type="button" onClick={() => setTrueFalseCorrect(qIndex, oIndex, 'Đúng')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all ${
                            correctVal === 'Đúng' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-400'
                          }`}>Đ</button>
                        <button type="button" onClick={() => setTrueFalseCorrect(qIndex, oIndex, 'Sai')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all ${
                            correctVal === 'Sai' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 text-gray-400'
                          }`}>S</button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ===== TRẢ LỜI NGẮN ===== */}
              {q.type === 'short_answer' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1.5">Đáp án đúng *</label>
                  <input type="text" value={q.correctAnswer} onChange={e => updateQuestion(qIndex, 'correctAnswer', e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                    placeholder="Nhập đáp án đúng..." />
                </div>
              )}
            </div>
          ))}

          <button type="button" onClick={addQuestion}
            className="w-full py-4 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 hover:text-primary hover:border-primary/40 transition-colors flex items-center justify-center font-semibold">
            <Plus size={20} className="mr-2" /> Thêm câu hỏi
          </button>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button type="submit" disabled={isSubmitting}
            className="bg-primary text-white px-10 py-3.5 rounded-xl font-bold shadow-lg shadow-primary/30 hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center text-lg">
            {isSubmitting ? <><Loader2 className="animate-spin mr-2" size={20} /> Đang tạo...</> : 'Tạo đề thi'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ExamCreatePage;
