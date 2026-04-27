import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import exerciseService from '../services/exercise.service';
import MathRenderer from './MathRenderer';

const ExerciseSection = ({ lessonId }) => {
  const [exercises, setExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Format: { exerciseId: selectedOptionString }
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchExercises = async () => {
      setIsLoading(true);
      setResult(null);
      setAnswers({});
      try {
        const data = await exerciseService.getExercisesByLesson(lessonId);
        setExercises(data);
      } catch (error) {
        console.error('Lỗi tải bài tập', error);
      } finally {
        setIsLoading(false);
      }
    };
    if (lessonId) {
      fetchExercises();
    }
  }, [lessonId]);

  const handleSelectOption = (exerciseId, option) => {
    if (result) return; // Prevent changing answer after submit
    setAnswers(prev => ({
      ...prev,
      [exerciseId]: option
    }));
  };

  const handleSubmit = async () => {
    // Check if all answered
    if (Object.keys(answers).length < exercises.length) {
      alert('Vui lòng trả lời tất cả các câu hỏi trước khi nộp bài.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([exerciseId, answer]) => ({
        exerciseId,
        answer
      }));
      const res = await exerciseService.submitExercises(formattedAnswers);
      setResult(res);
    } catch (error) {
      console.error('Lỗi nộp bài', error);
      alert('Đã xảy ra lỗi khi nộp bài. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-8 flex justify-center">
        <Loader2 className="animate-spin text-primary" size={30} />
      </div>
    );
  }

  if (exercises.length === 0) {
    return null; // Don't show anything if no exercises
  }

  return (
    <div className="mt-12 bg-white p-8 md:p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-primary/20 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-orange-400"></div>
      
      <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center">
        <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center mr-3 text-sm">📝</span>
        Bài tập thực hành
      </h2>

      {result && (
        <div className={`mb-8 p-6 rounded-2xl border ${result.score === result.total ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
          <h3 className="text-xl font-bold mb-2 flex items-center">
            {result.score === result.total ? (
              <><span className="text-green-600 mr-2">Xuất sắc!</span> Hoàn thành trọn vẹn</>
            ) : (
              <><span className="text-orange-600 mr-2">Cố gắng lên!</span> Kết quả của bạn</>
            )}
          </h3>
          <p className="text-gray-700 text-lg">Bạn đã trả lời đúng <strong className="text-xl">{result.score}/{result.total}</strong> câu hỏi.</p>
        </div>
      )}

      <div className="space-y-8">
        {exercises.map((exercise, index) => {
          const selectedAnswer = answers[exercise._id];
          const resultDetail = result?.results.find(r => r.exerciseId === exercise._id);

          return (
            <div key={exercise._id} className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-bold text-gray-500 mb-3 shadow-sm">
                  Câu {index + 1}
                </span>
                <div className="text-gray-800 text-lg font-medium">
                  <MathRenderer content={exercise.question} />
                </div>
              </div>

              <div className="space-y-3 mt-4">
                {exercise.options.map((option, oIndex) => {
                  const isSelected = selectedAnswer === option;
                  let optionClass = "border-gray-200 bg-white hover:bg-gray-50";
                  
                  if (resultDetail) {
                    if (option === resultDetail.correctAnswer) {
                      optionClass = "border-green-500 bg-green-50 text-green-800"; // Correct answer is always green
                    } else if (isSelected && !resultDetail.isCorrect) {
                      optionClass = "border-red-500 bg-red-50 text-red-800"; // Selected wrong answer is red
                    } else {
                      optionClass = "border-gray-200 bg-white opacity-50"; // Other unselected options fade out
                    }
                  } else if (isSelected) {
                    optionClass = "border-primary bg-primary/5 text-primary-dark shadow-sm"; // Currently selected
                  }

                  return (
                    <button
                      key={oIndex}
                      disabled={!!result}
                      onClick={() => handleSelectOption(exercise._id, option)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center ${optionClass}`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mr-4 flex items-center justify-center transition-colors ${
                        resultDetail 
                          ? (option === resultDetail.correctAnswer ? 'border-green-500 bg-green-500' : isSelected ? 'border-red-500 bg-red-500' : 'border-gray-300')
                          : isSelected ? 'border-primary bg-primary' : 'border-gray-300'
                      }`}>
                        {(resultDetail && option === resultDetail.correctAnswer) || (!resultDetail && isSelected) ? (
                          <div className="w-2 h-2 rounded-full bg-white"></div>
                        ) : resultDetail && isSelected && !resultDetail.isCorrect ? (
                          <div className="w-2 h-2 rounded-full bg-white"></div>
                        ) : null}
                      </div>
                      <div className="flex-1">
                        <MathRenderer content={option} />
                      </div>
                      
                      {resultDetail && option === resultDetail.correctAnswer && (
                        <CheckCircle className="text-green-500 ml-2" size={20} />
                      )}
                      {resultDetail && isSelected && !resultDetail.isCorrect && (
                        <XCircle className="text-red-500 ml-2" size={20} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {!result && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || Object.keys(answers).length === 0}
            className="bg-primary text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center"
          >
            {isSubmitting ? (
              <><Loader2 className="animate-spin mr-2" size={20} /> Đang nộp bài...</>
            ) : (
              'Nộp bài'
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default ExerciseSection;
