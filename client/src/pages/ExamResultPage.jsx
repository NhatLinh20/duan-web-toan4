import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, Trophy, ChevronLeft } from 'lucide-react';

const formatAnswer = (answer, question) => {
  if (!answer) return '(Chưa trả lời)';

  if (question.type === 'multiple_choice') {
    return `Đáp án ${answer}`;
  }

  if (question.type === 'true_false') {
    try {
      const parsed = typeof answer === 'string' ? JSON.parse(answer) : answer;
      return Object.entries(parsed).map(([idx, val]) => {
        const letter = String.fromCharCode(97 + Number(idx));
        return `${letter}) ${val}`;
      }).join(', ');
    } catch { return answer; }
  }

  return answer;
};

const formatCorrectAnswer = (correctAnswer, question) => {
  if (question.type === 'multiple_choice') {
    return `Đáp án ${correctAnswer}`;
  }

  if (question.type === 'true_false') {
    try {
      const parsed = typeof correctAnswer === 'string' ? JSON.parse(correctAnswer) : correctAnswer;
      return Object.entries(parsed).map(([idx, val]) => {
        const letter = String.fromCharCode(97 + Number(idx));
        return `${letter}) ${val}`;
      }).join(', ');
    } catch { return correctAnswer; }
  }

  return correctAnswer;
};

const parseTrueFalseAnswer = (value) => {
  try {
    return typeof value === 'string' ? JSON.parse(value || '{}') : (value || {});
  } catch {
    return {};
  }
};

const ExamResultPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.result || !state.exam) {
    return (
      <div className="container mx-auto p-4 py-20 text-center">
        <p className="text-gray-500 text-lg">Không có dữ liệu kết quả.</p>
        <Link to="/exams" className="text-primary font-semibold mt-4 inline-block hover:underline">
          ← Quay lại Luyện đề
        </Link>
      </div>
    );
  }

  const { result, exam } = state;
  const formatScore = (value) => {
    const rounded = Math.round((Number(value) || 0) * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
  };
  const percentage = Math.round(((result.score || 0) / (result.totalAutoGraded || 1)) * 100) || 0;

  const getScoreBg = () => {
    if (percentage >= 80) return 'from-green-400 to-emerald-600';
    if (percentage >= 50) return 'from-orange-400 to-amber-600';
    return 'from-red-400 to-rose-600';
  };

  const typeLabel = (type) => (
    type === 'multiple_choice' ? 'Trắc nghiệm' :
    type === 'true_false' ? 'Đúng/Sai' : 'Trả lời ngắn'
  );

  const renderTrueFalseBreakdown = (resultItem, question, mode = 'student') => {
    const studentMap = parseTrueFalseAnswer(resultItem.answer);
    const correctMap = parseTrueFalseAnswer(resultItem.correctAnswer);
    const mapToShow = mode === 'correct' ? correctMap : studentMap;

    return (
      <div className="space-y-1">
        {question.options.map((_, idx) => {
          const key = String(idx);
          const letter = String.fromCharCode(97 + idx);
          const studentVal = studentMap[key];
          const correctVal = correctMap[key];
          const val = mapToShow[key] || '(chưa chọn)';
          const subCorrect = studentVal && correctVal && studentVal === correctVal;
          return (
            <div key={`${mode}-${idx}`} className="flex items-center gap-2">
              <span className="text-gray-500 font-semibold">{letter})</span>
              <span
                className={`font-semibold ${
                  mode === 'correct'
                    ? 'text-green-700'
                    : subCorrect
                      ? 'text-green-600'
                      : 'text-red-600'
                }`}
              >
                {mode === 'student' ? `${subCorrect ? '✔️' : 'X'} ${val}` : val}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="container mx-auto p-4 py-8 max-w-4xl">
      <button onClick={() => navigate('/exams')} className="text-gray-500 hover:text-primary flex items-center mb-6 font-medium transition-colors">
        <ChevronLeft size={18} className="mr-1" /> Quay lại Luyện đề
      </button>

      {/* Score Card */}
      <div className={`bg-gradient-to-br ${getScoreBg()} rounded-3xl p-10 text-white text-center mb-10 relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-10 w-20 h-20 border-4 border-white rounded-full"></div>
          <div className="absolute bottom-6 right-12 w-32 h-32 border-4 border-white rounded-full"></div>
        </div>
        <Trophy size={48} className="mx-auto mb-4 opacity-80" />
        <h1 className="text-3xl font-bold mb-2">{exam.title}</h1>
        <div className="text-7xl font-black my-6">
          {formatScore(result.score)}/{formatScore(result.totalAutoGraded)}
        </div>
        <p className="text-xl opacity-90">
          {percentage >= 80 ? 'Xuất sắc! Bạn làm rất tốt! 🎉' :
           percentage >= 50 ? 'Khá tốt! Cố gắng thêm nhé! 💪' :
           'Cần luyện tập thêm! Đừng bỏ cuộc! 📚'}
        </p>
        {result.pendingManualGrade && (
          <p className="mt-4 bg-white/20 backdrop-blur-sm inline-block px-4 py-2 rounded-full text-sm font-semibold">
            <Clock size={14} className="inline mr-1" />
            Có câu trả lời ngắn đang chờ giáo viên chấm
          </p>
        )}
      </div>

      {/* Score Statistics Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Bảng thống kê điểm chi tiết</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-slate-800 to-slate-700 text-white">
                <th className="text-left px-3 py-3 font-semibold rounded-l-lg">Câu</th>
                <th className="text-left px-3 py-3 font-semibold">Loại</th>
                <th className="text-left px-3 py-3 font-semibold">Bạn trả lời</th>
                <th className="text-left px-3 py-3 font-semibold">Đáp án đúng</th>
                <th className="text-right px-3 py-3 font-semibold rounded-r-lg">Điểm</th>
              </tr>
            </thead>
            <tbody>
              {result.results.map((r, index) => {
                const question = exam.questions[r.questionIndex];
                if (!question) return null;
                return (
                  <tr key={`score-row-${index}`} className={`border-b border-gray-100 last:border-b-0 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'} hover:bg-primary/5 transition-colors`}>
                    <td className="px-3 py-2.5 font-semibold text-slate-800">Câu {r.questionIndex + 1}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        question.type === 'multiple_choice'
                          ? 'bg-amber-100 text-amber-700'
                          : question.type === 'true_false'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-violet-100 text-violet-700'
                      }`}>
                        {typeLabel(question.type)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-gray-700">
                      {question.type === 'true_false' ? (
                        renderTrueFalseBreakdown(r, question, 'student')
                      ) : (
                        <span className={`inline-flex items-center gap-2 font-medium ${
                          r.pending ? 'text-orange-600' : r.isCorrect ? 'text-green-600' : 'text-red-600'
                        }`}>
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold bg-current/10">
                            {r.pending ? '?' : r.isCorrect ? '✔️' : 'X'}
                          </span>
                          <span>{formatAnswer(r.answer, question)}</span>
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-green-700">
                      {question.type === 'true_false' ? renderTrueFalseBreakdown(r, question, 'correct') : formatCorrectAnswer(r.correctAnswer, question)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <span className={`inline-flex items-center justify-center min-w-12 rounded-lg px-2 py-1 font-bold ${
                        Number(r.earnedScore || 0) > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {formatScore(r.earnedScore || 0)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-gradient-to-r from-primary/10 to-orange-100 border-t-2 border-primary/30">
                <td className="px-3 py-3 font-bold text-slate-900" colSpan={4}>Tổng điểm</td>
                <td className="px-3 py-3 text-right text-lg font-extrabold text-primary">
                  <span className="inline-flex items-center justify-center rounded-xl bg-white px-3 py-1 shadow-sm border border-primary/20">
                    {formatScore(result.score)}
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Detailed Results */}
      <h2 className="text-xl font-bold text-gray-800 mb-6">Chi tiết từng câu</h2>
      <div className="space-y-4">
        {result.results.map((r, index) => {
          const question = exam.questions[r.questionIndex];
          if (!question) return null;

          return (
            <div
              key={index}
              className={`bg-white p-6 rounded-2xl border-2 ${
                r.pending ? 'border-orange-200' :
                r.isCorrect ? 'border-green-200' : 'border-red-200'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`mt-0.5 flex-shrink-0 ${
                  r.pending ? 'text-orange-400' :
                  r.isCorrect ? 'text-green-500' : 'text-red-500'
                }`}>
                  {r.pending ? <Clock size={24} /> :
                   r.isCorrect ? <CheckCircle size={24} /> : <XCircle size={24} />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-gray-400">Câu {r.questionIndex + 1}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      question.type === 'multiple_choice' ? 'bg-amber-100 text-amber-700' :
                      question.type === 'true_false' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-violet-100 text-violet-700'
                    }`}>
                      {question.type === 'multiple_choice' ? 'Trắc nghiệm' :
                       question.type === 'true_false' ? 'Đúng/Sai' : 'Trả lời ngắn'}
                    </span>
                  </div>
                  <p className="text-gray-800 font-medium mb-3">{question.content}</p>

                  <div className="text-sm space-y-1">
                    {question.type === 'true_false' ? (
                      <div>
                        <span className="text-gray-500">Bạn chọn: </span>
                        <div className="mt-1">{renderTrueFalseBreakdown(r, question, 'student')}</div>
                      </div>
                    ) : (
                      <p>
                        <span className="text-gray-500">Bạn chọn: </span>
                        <span className={`font-semibold ${
                          r.pending ? 'text-orange-600' :
                          r.isCorrect ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatAnswer(r.answer, question)}
                        </span>
                      </p>
                    )}
                    {!r.pending && !r.isCorrect && (
                      question.type === 'true_false' ? (
                        <div>
                          <span className="text-gray-500">Đáp án đúng: </span>
                          <div className="mt-1">{renderTrueFalseBreakdown(r, question, 'correct')}</div>
                        </div>
                      ) : (
                        <p>
                          <span className="text-gray-500">Đáp án đúng: </span>
                          <span className="font-semibold text-green-600">
                            {formatCorrectAnswer(r.correctAnswer, question)}
                          </span>
                        </p>
                      )
                    )}
                    {r.pending && (
                      <p className="text-orange-600 font-medium">⏳ Chờ giáo viên chấm điểm</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExamResultPage;
