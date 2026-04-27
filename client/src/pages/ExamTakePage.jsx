import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Loader2, AlertTriangle, Send, FileText, BookOpen } from 'lucide-react';
import examService from '../services/exam.service';
import MathRenderer from '../components/MathRenderer';

const typeBadge = {
  multiple_choice: { label: 'Trắc nghiệm', bg: 'bg-amber-100 text-amber-700' },
  true_false:      { label: 'Đúng/Sai',    bg: 'bg-emerald-100 text-emerald-700' },
  short_answer:    { label: 'Trả lời ngắn',bg: 'bg-violet-100 text-violet-700' },
};

const ExamTakePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [mobileTab, setMobileTab] = useState('question');
  const [activeNavIndex, setActiveNavIndex] = useState(null);
  const [highlightedQuestion, setHighlightedQuestion] = useState(null);

  const timerRef = useRef(null);
  const navEffectTimeoutRef = useRef(null);
  // Separate refs for left panel and right panel question cards
  const leftQuestionRefs = useRef([]);
  const rightQuestionRefs = useRef([]);
  const mobileAnswerRefs = useRef([]);
  // Keep exam in ref so timer callback can access it without stale closure
  const examRef = useRef(null);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        const data = await examService.getExamById(id);
        setExam(data);
        examRef.current = data;
        setTimeLeft(data.duration * 60);
      } catch (error) {
        console.error('Lỗi tải đề', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchExam();
  }, [id]);

  // Start timer ONCE after exam loads
  useEffect(() => {
    if (!examRef.current) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [exam]); // runs once when exam first loads

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeLeft === 0 && exam) {
      handleSubmit();
    }
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const setAnswer = useCallback((questionIndex, value) => {
    setAnswers(prev => ({ ...prev, [questionIndex]: value }));
  }, []);

  const setTrueFalseAnswer = useCallback((questionIndex, subIndex, value) => {
    setAnswers(prev => {
      const current = prev[questionIndex] ? JSON.parse(prev[questionIndex]) : {};
      current[subIndex] = value;
      return { ...prev, [questionIndex]: JSON.stringify(current) };
    });
  }, []);

  const getTrueFalseAnswer = (questionIndex, subIndex) => {
    try {
      const parsed = answers[questionIndex] ? JSON.parse(answers[questionIndex]) : {};
      return parsed[subIndex] || null;
    } catch { return null; }
  };

  const isTrueFalseAnswered = (questionIndex) => {
    try {
      if (!answers[questionIndex]) return false;
      const parsed = JSON.parse(answers[questionIndex]);
      return Object.keys(parsed).length > 0;
    } catch { return false; }
  };

  const isAnswered = (question, qIndex) => {
    if (question.type === 'true_false') return isTrueFalseAnswered(qIndex);
    return answers[qIndex] !== undefined && answers[qIndex] !== '';
  };

  const scrollToQuestion = (index) => {
    setActiveNavIndex(index);
    setHighlightedQuestion(index);
    clearTimeout(navEffectTimeoutRef.current);
    navEffectTimeoutRef.current = setTimeout(() => {
      setActiveNavIndex(null);
      setHighlightedQuestion(null);
    }, 700);

    // Jump to answer block in the right panel/list.
    if (window.innerWidth < 768) {
      setMobileTab('answer');
      setTimeout(() => mobileAnswerRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    } else {
      rightQuestionRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    return () => clearTimeout(navEffectTimeoutRef.current);
  }, []);

  const handleSubmit = async () => {
    clearInterval(timerRef.current);
    setIsSubmitting(true);
    setShowConfirm(false);
    try {
      const currentExam = examRef.current;
      const formattedAnswers = Object.entries(answers).map(([qi, answer]) => ({
        questionIndex: Number(qi),
        answer
      }));
      const result = await examService.submitExam(id, formattedAnswers);
      navigate(`/exams/${id}/result`, { state: { result, exam: currentExam } });
    } catch (error) {
      console.error('Lỗi nộp bài', error);
      alert('Lỗi nộp bài. Vui lòng thử lại.');
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-slate-50">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!exam) {
    return <div className="text-center mt-20 text-gray-500">Không tìm thấy đề thi</div>;
  }

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = exam.questions.length;
  const percentage = Math.round((answeredCount / totalQuestions) * 100);
  const isUrgent = timeLeft <= 60;
  const pdfSrc = exam.pdfUrl ? `http://127.0.0.1:5000${exam.pdfUrl}` : null;

  // ── Stats bar JSX (reused in both panels) ─────────────────────────────────
  const statsJSX = (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className={`flex items-center gap-1 font-mono text-sm font-bold px-2 py-1 rounded-lg ${isUrgent ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-700'}`}>
          <Clock size={14} />
          {formatTime(timeLeft)}
        </div>
        <div className="flex-1 flex items-center justify-end gap-3 text-[11px] font-bold text-slate-600">
          <span className="flex items-center gap-1">Đã làm: <span className="text-primary">{answeredCount}/{totalQuestions}</span></span>
          <span className="flex items-center gap-1">Còn lại: <span className="text-orange-500">{totalQuestions - answeredCount}</span></span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-orange-400 transition-all duration-500"
            style={{ width: `${percentage}%` }} />
        </div>
        <span className="text-[10px] font-black text-slate-500 w-8 text-right">{percentage}%</span>
      </div>
    </div>
  );

  // ── Per-question answer input JSX ──────────────────────────────────────────
  const renderAnswerInput = (question, qIndex) => {
    if (question.type === 'multiple_choice') {
      return (
        <div className="flex gap-2">
          {question.options.map((_, oIndex) => {
            const letter = String.fromCharCode(65 + oIndex);
            const isSelected = answers[qIndex] === letter;
            return (
              <button
                key={oIndex}
                onClick={() => setAnswer(qIndex, letter)}
                className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  isSelected
                    ? 'bg-primary text-white shadow-md shadow-primary/30 scale-105'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      );
    }

    if (question.type === 'true_false') {
      return (
        <div className="space-y-1.5">
          {question.options.map((_, sIndex) => {
            const letter = String.fromCharCode(97 + sIndex);
            const selected = getTrueFalseAnswer(qIndex, sIndex);
            return (
              <div key={sIndex} className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2.5">
                <span className="text-xs font-bold text-slate-600 w-5 flex-shrink-0">{letter})</span>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => setTrueFalseAnswer(qIndex, sIndex, 'Đúng')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${
                      selected === 'Đúng'
                        ? 'border-green-500 bg-green-50 text-green-700 shadow-sm scale-105'
                        : 'border-gray-200 text-gray-500 hover:border-gray-300'
                    }`}
                  >Đúng</button>
                  <button
                    onClick={() => setTrueFalseAnswer(qIndex, sIndex, 'Sai')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${
                      selected === 'Sai'
                        ? 'border-red-500 bg-red-50 text-red-700 shadow-sm scale-105'
                        : 'border-gray-200 text-gray-500 hover:border-gray-300'
                    }`}
                  >Sai</button>
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (question.type === 'short_answer') {
      return (
        <input
          type="text"
          value={answers[qIndex] || ''}
          onChange={e => setAnswer(qIndex, e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition"
          placeholder="Nhập đáp án..."
        />
      );
    }

    return null;
  };

  // ── Navigator + Submit JSX ─────────────────────────────────────────────────
  const navigatorJSX = (
    <>
      <div className="grid grid-cols-11 gap-1 mb-3">
        {exam.questions.map((q, i) => {
          const done = isAnswered(q, i);
          return (
            <button
              key={i}
              onClick={() => scrollToQuestion(i)}
              className={`h-8 rounded-md text-xs font-bold flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-sm ${
                activeNavIndex === i
                  ? 'bg-primary text-white shadow-md shadow-primary/30 scale-110'
                  : done
                    ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                    : 'bg-white text-gray-400 border border-gray-200 hover:bg-primary/10 hover:text-primary hover:border-primary/30'
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <button
        onClick={() => setShowConfirm(true)}
        className="w-full bg-teal-600 hover:bg-teal-700 text-white py-1.5 rounded-md font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-teal-600/10"
      >
        <Send size={14} /> Nộp Bài
      </button>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* ── Header ── */}
      <div className="bg-white border-b border-gray-100 flex-shrink-0 shadow-sm md:hidden">
        {/* Removed exam title and timer bar */}


        {/* Mobile Tabs */}
        <div className="md:hidden flex border-t border-gray-100">
          <button
            onClick={() => setMobileTab('question')}
            className={`flex-1 py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
              mobileTab === 'question' ? 'text-primary border-b-2 border-primary bg-primary/5' : 'text-gray-500'
            }`}
          >
            <BookOpen size={15} /> Đề bài
          </button>
          <button
            onClick={() => setMobileTab('answer')}
            className={`flex-1 py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
              mobileTab === 'answer' ? 'text-primary border-b-2 border-primary bg-primary/5' : 'text-gray-500'
            }`}
          >
            <FileText size={15} /> Bài làm
            {answeredCount > 0 && (
              <span className="ml-1 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {answeredCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── DESKTOP: 2-column ── */}
      <div className="hidden md:flex flex-1 w-full">

        {/* Left: PDF or question text */}
        <div className="flex-1 border-r border-gray-200 bg-white overflow-y-auto" style={{ height: 'calc(100vh - 40px)' }}>
          {pdfSrc ? (
            <iframe src={pdfSrc} title="Đề thi PDF" className="w-full h-full" style={{ border: 'none' }} />
          ) : (
            <div className="p-6">
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-6 pb-5 border-b border-gray-200">
                  <h2 className="text-2xl font-bold text-slate-800 mb-1">{exam.title}</h2>
                  <p className="text-gray-500 text-sm">Thời gian: {exam.duration} phút — {totalQuestions} câu hỏi</p>
                </div>
                {exam.questions.map((question, qIndex) => (
                  <div key={qIndex} ref={el => leftQuestionRefs.current[qIndex] = el} className="mb-8 scroll-mt-4">
                    <div className="flex items-start gap-2 mb-3 flex-wrap">
                      <span className="inline-block bg-slate-800 text-white text-xs font-bold px-2.5 py-1 rounded-md">
                        Câu {qIndex + 1}
                      </span>
                      <span className={`text-xs font-semibold px-2 py-1 rounded-md ${typeBadge[question.type]?.bg}`}>
                        {typeBadge[question.type]?.label}
                      </span>
                    </div>
                    <div className="text-slate-700 text-[15px] leading-relaxed mb-3 pl-1">
                      <MathRenderer content={question.content} />
                    </div>
                    {question.type === 'multiple_choice' && (
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1 pl-1">
                        {question.options.map((opt, oIndex) => (
                          <div key={oIndex} className="text-sm text-slate-600 py-1 flex gap-2">
                            <span className="font-bold text-slate-500 flex-shrink-0">{String.fromCharCode(65 + oIndex)}.</span>
                            <MathRenderer content={opt} />
                          </div>
                        ))}
                      </div>
                    )}
                    {question.type === 'true_false' && (
                      <div className="pl-1 space-y-2">
                        {question.options.map((opt, oIndex) => (
                          <div key={oIndex} className="text-sm text-slate-600 py-1 flex gap-2">
                            <span className="font-bold text-slate-500 flex-shrink-0">{String.fromCharCode(97 + oIndex)})</span>
                            <MathRenderer content={opt} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Answer panel */}
        <div className="w-[450px] lg:w-[500px] flex-shrink-0 bg-white flex flex-col" style={{ height: 'calc(100vh - 40px)', position: 'sticky', top: '0px' }}>
          <div className="p-2 border-b border-gray-100 flex-shrink-0">
            {statsJSX}
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {exam.questions.map((question, qIndex) => {
              const done = isAnswered(question, qIndex);
              return (
                <div
                  key={qIndex}
                  ref={el => rightQuestionRefs.current[qIndex] = el}
                  className={`rounded-xl border p-5 transition-all duration-300 ${
                    highlightedQuestion === qIndex
                      ? 'border-primary/60 bg-primary/5 ring-2 ring-primary/20'
                      : done
                        ? 'border-emerald-200 bg-emerald-50/30 hover:bg-emerald-50/60'
                        : 'border-gray-100 hover:bg-primary/5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold text-slate-700">Câu {qIndex + 1}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${typeBadge[question.type]?.bg}`}>
                      {typeBadge[question.type]?.label}
                    </span>
                  </div>
                  {renderAnswerInput(question, qIndex)}
                </div>
              );
            })}
          </div>
          <div className="p-3 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
            {navigatorJSX}
          </div>
        </div>
      </div>

      {/* ── MOBILE: Tab view ── */}
      <div className="md:hidden flex-1 overflow-hidden">
        {/* Đề bài tab */}
        <div className={`h-full overflow-y-auto bg-white ${mobileTab === 'question' ? 'block' : 'hidden'}`}>
          {pdfSrc ? (
            <iframe src={pdfSrc} title="Đề thi PDF" className="w-full" style={{ border: 'none', height: 'calc(100vh - 82px)' }} />
          ) : (
            <div className="p-4">
              <div className="text-center mb-5 pb-4 border-b border-gray-200">
                <h2 className="text-lg font-bold text-slate-800 mb-1">{exam.title}</h2>
                <p className="text-gray-500 text-sm">Thời gian: {exam.duration} phút — {totalQuestions} câu hỏi</p>
              </div>
              {exam.questions.map((question, qIndex) => (
                <div key={qIndex} ref={el => leftQuestionRefs.current[qIndex] = el} className="mb-7 scroll-mt-2">
                  <div className="flex items-start gap-2 mb-2 flex-wrap">
                    <span className="inline-block bg-slate-800 text-white text-xs font-bold px-2.5 py-1 rounded-md">
                      Câu {qIndex + 1}
                    </span>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-md ${typeBadge[question.type]?.bg}`}>
                      {typeBadge[question.type]?.label}
                    </span>
                  </div>
                  <div className="text-slate-700 text-sm leading-relaxed mb-2">
                    <MathRenderer content={question.content} />
                  </div>
                  {question.type === 'multiple_choice' && (
                    <div className="space-y-1 pl-1">
                      {question.options.map((opt, oIndex) => (
                        <div key={oIndex} className="text-sm text-slate-600 flex gap-2">
                          <span className="font-bold text-slate-500 flex-shrink-0">{String.fromCharCode(65 + oIndex)}.</span>
                          <MathRenderer content={opt} />
                        </div>
                      ))}
                    </div>
                  )}
                  {question.type === 'true_false' && (
                    <div className="pl-1 space-y-1">
                      {question.options.map((opt, oIndex) => (
                        <div key={oIndex} className="text-sm text-slate-600 flex gap-2">
                          <span className="font-bold text-slate-500 flex-shrink-0">{String.fromCharCode(97 + oIndex)})</span>
                          <MathRenderer content={opt} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bài làm tab */}
        <div className={`h-full flex flex-col bg-white ${mobileTab === 'answer' ? 'flex' : 'hidden'}`} style={{ height: 'calc(100vh - 82px)' }}>
          <div className="p-2 border-b border-gray-100 flex-shrink-0">
            {statsJSX}
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {exam.questions.map((question, qIndex) => {
              const done = isAnswered(question, qIndex);
              return (
                <div
                  key={qIndex}
                  ref={el => mobileAnswerRefs.current[qIndex] = el}
                  className={`rounded-xl border p-5 transition-all duration-300 ${
                    highlightedQuestion === qIndex
                      ? 'border-primary/60 bg-primary/5 ring-2 ring-primary/20'
                      : done
                        ? 'border-emerald-200 bg-emerald-50/30 hover:bg-emerald-50/60'
                        : 'border-gray-100 hover:bg-primary/5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold text-slate-700">Câu {qIndex + 1}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${typeBadge[question.type]?.bg}`}>
                      {typeBadge[question.type]?.label}
                    </span>
                  </div>
                  {renderAnswerInput(question, qIndex)}
                </div>
              );
            })}
          </div>
          <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
            {navigatorJSX}
          </div>
        </div>
      </div>

      {/* ── Confirm Modal ── */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="text-orange-500" size={28} />
              <h3 className="text-xl font-bold text-gray-800">Xác nhận nộp bài</h3>
            </div>
            <p className="text-gray-600 mb-2">
              Bạn đã trả lời <strong>{answeredCount}/{totalQuestions}</strong> câu hỏi.
            </p>
            {answeredCount < totalQuestions && (
              <p className="text-orange-600 text-sm mb-4">
                ⚠️ Còn {totalQuestions - answeredCount} câu chưa trả lời!
              </p>
            )}
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-600 hover:bg-gray-50 transition">
                Quay lại
              </button>
              <button onClick={handleSubmit} disabled={isSubmitting}
                className="flex-1 py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition disabled:opacity-50 flex items-center justify-center gap-2">
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <><Send size={16} /> Nộp bài</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamTakePage;
