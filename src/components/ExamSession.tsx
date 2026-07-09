import React, { useState } from 'react';
import { ExamRound, ExamQuestion, UserProgress } from '../types';
import { 
  ArrowLeft, 
  HelpCircle, 
  Award, 
  BookOpen, 
  Check, 
  RotateCcw, 
  X, 
  CheckCircle,
  AlertCircle,
  FileText,
  Clock,
  Sparkles
} from 'lucide-react';

interface ExamSessionProps {
  examRounds: ExamRound[];
  progress: UserProgress;
  onBackToDashboard: () => void;
  onSaveExamResult: (round: number, score: number, checkedAnswers: { [qId: number]: number }) => void;
}

export default function ExamSession({
  examRounds,
  progress,
  onBackToDashboard,
  onSaveExamResult
}: ExamSessionProps) {
  const [selectedRound, setSelectedRound] = useState<ExamRound | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: number]: number }>({});
  const [revealedAnswers, setRevealedAnswers] = useState<{ [qId: number]: boolean }>({});
  const [examFinished, setExamFinished] = useState<boolean>(false);
  const [examScore, setExamScore] = useState<number>(0);

  const handleSelectRound = (round: ExamRound) => {
    setSelectedRound(round);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setRevealedAnswers({});
    setExamFinished(false);
    setExamScore(0);
  };

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    if (revealedAnswers[questionId] || examFinished) return;

    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleCheckSingleAnswer = (question: ExamQuestion) => {
    const userAnswer = selectedAnswers[question.id];
    if (!userAnswer) return;

    setRevealedAnswers(prev => ({
      ...prev,
      [question.id]: true
    }));
  };

  const handleNextQuestion = () => {
    if (!selectedRound) return;
    if (currentQuestionIndex < selectedRound.questions.length - 1) {
      setCurrentIndexSafe(currentQuestionIndex + 1);
    } else {
      // 마지막 문제 완료 -> 전체 최종 성적 산출
      calculateAndFinishExam();
    }
  };

  const setCurrentIndexSafe = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const calculateAndFinishExam = () => {
    if (!selectedRound) return;

    let correctScoreSum = 0;
    let totalScoreSum = 0;

    selectedRound.questions.forEach(q => {
      const isCorrect = selectedAnswers[q.id] === q.answer;
      totalScoreSum += q.score;
      if (isCorrect) {
        correctScoreSum += q.score;
      }
    });

    // 100점 만점 기준으로 환산 (우리가 준비한 대표 문항의 점수 비중 고려)
    const finalScore = Math.round((correctScoreSum / totalScoreSum) * 100);
    setExamScore(finalScore);
    setExamFinished(true);

    // 결과를 부모 상태 및 localStorage에 저장
    onSaveExamResult(selectedRound.round, finalScore, selectedAnswers);
  };

  const handleBackToSelection = () => {
    setSelectedRound(null);
  };

  const getPassGrade = (score: number) => {
    if (score >= 80) return { label: "심화 1급 합격", color: "text-amber-700 bg-amber-100 border-amber-300" };
    if (score >= 70) return { label: "심화 2급 합격", color: "text-slate-700 bg-slate-100 border-slate-300" };
    if (score >= 60) return { label: "심화 3급 합격", color: "text-orange-700 bg-orange-100 border-orange-300" };
    return { label: "아쉬운 불합격 (60점 미만)", color: "text-red-700 bg-red-50 border-red-200" };
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 font-sans">
      {/* 상단 네비게이션 */}
      <div className="flex justify-between items-center mb-8">
        <button
          onClick={selectedRound ? handleBackToSelection : onBackToDashboard}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{selectedRound ? '기출문제 목록으로' : '메인 대시보드로'}</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1 rounded-full border border-indigo-200 flex items-center gap-1">
            <Award className="w-3.5 h-3.5" /> 실전 기출 정복방
          </span>
        </div>
      </div>

      {!selectedRound ? (
        // 1. 회차 선택 대시보드
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
              <FileText className="w-48 h-44 text-white" />
            </div>
            <div className="relative z-10 max-w-2xl">
              <span className="bg-indigo-500/30 text-indigo-300 border border-indigo-400/20 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                빗장 풀린 실전 코스
              </span>
              <h2 className="text-2xl md:text-3xl font-bold mt-3 tracking-tight">
                실제 기출문제 다운로드 및 모의평가
              </h2>
              <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                모든 기본 영역 개념을 90% 이상 완벽히 다진 훌륭한 생도들을 위한 최종 시험장입니다. 
                제70회부터 제78회까지의 역사적인 대표 문제를 풀고, 합격 등급 판정을 쟁취해 보세요!
              </p>
            </div>
          </div>

          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 pt-4">
            <FileText className="w-5 h-5 text-indigo-700" />
            <span>기출문제 시험지 목록</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {examRounds.map((round) => {
              const prevAttempt = progress.solvedExams[round.round];
              const bestScore = prevAttempt ? prevAttempt.score : null;

              return (
                <div 
                  key={round.round}
                  onClick={() => handleSelectRound(round)}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 p-5 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md">
                        제 {round.round}회 기출
                      </span>
                      {bestScore !== null && (
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          bestScore >= 80 
                            ? 'bg-amber-50 text-amber-800 border-amber-200' 
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}>
                          최고 {bestScore}점 &middot; {getPassGrade(bestScore).label}
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-bold text-slate-800 group-hover:text-indigo-800 transition-colors">
                      {round.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      총 {round.questions.length}문항 엄선 수록 &middot; 실전 배점 매칭
                    </p>
                  </div>
                  
                  <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 font-semibold">
                    <span>{prevAttempt ? "재응시 및 점수 갱신" : "처음 응시하기"}</span>
                    <span className="text-indigo-600 group-hover:translate-x-1 transition-transform inline-block">
                      시험지 펼치기 &rarr;
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : !examFinished ? (
        // 2. 시험 치기 화면
        <div className="bg-[#FAF9F5] border border-amber-100 rounded-3xl shadow-xl p-6 md:p-8 min-h-[500px] flex flex-col justify-between">
          
          {/* 시험지 상단 헤더 */}
          <div className="border-b-2 border-slate-800 pb-4 mb-6 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <span className="text-xs font-mono font-bold text-slate-400">한능검 정복 모의고사</span>
              <h2 className="text-lg md:text-xl font-serif font-extrabold text-slate-800">
                {selectedRound.title}
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 bg-white border border-amber-200/50 py-1.5 px-3.5 rounded-xl shrink-0">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> 문항수: {selectedRound.questions.length}개
              </span>
              <span>배점: 합산제</span>
            </div>
          </div>

          {/* 문제 영역 */}
          {(() => {
            const currentQuestion = selectedRound.questions[currentQuestionIndex];
            const isRevealed = revealedAnswers[currentQuestion.id];
            const selectedOption = selectedAnswers[currentQuestion.id];

            return (
              <div className="space-y-6">
                {/* 문항 번호 및 발문 */}
                <div className="flex gap-2 items-start">
                  <span className="font-serif font-black text-xl text-slate-800 bg-white border-2 border-slate-800 w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                    {currentQuestion.questionNum}
                  </span>
                  <div className="flex-1 pt-1">
                    <h3 className="text-base md:text-lg font-bold text-slate-800 leading-snug">
                      {currentQuestion.question}
                      <span className="text-indigo-600 text-xs ml-1.5 font-bold">[{currentQuestion.score}점]</span>
                    </h3>
                  </div>
                </div>

                {/* 사료 지문 박스 */}
                {currentQuestion.material && (
                  <div className="bg-white/80 border border-amber-200/80 rounded-xl p-5 text-sm text-slate-700 leading-relaxed font-serif relative">
                    <div className="absolute top-2 right-2 text-[10px] text-amber-800 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
                      [ 제시 사료 ]
                    </div>
                    {currentQuestion.material.split('\n').map((line, i) => (
                      <p key={i} className="mt-1">{line}</p>
                    ))}
                  </div>
                )}

                {/* 5지 선다형 보기 */}
                <div className="space-y-2 pt-2">
                  {currentQuestion.options.map((option, idx) => {
                    const optionNum = idx + 1;
                    const isSelected = selectedOption === optionNum;
                    const isCorrectOption = optionNum === currentQuestion.answer;
                    
                    let optionStyle = "border-slate-200 bg-white hover:bg-slate-50";
                    if (isSelected) {
                      optionStyle = "border-indigo-600 bg-indigo-50/50 text-indigo-900";
                    }
                    if (isRevealed) {
                      if (isCorrectOption) {
                        optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20";
                      } else if (isSelected) {
                        optionStyle = "border-rose-400 bg-rose-50 text-rose-900 line-through";
                      }
                    }

                    return (
                      <div 
                        key={idx}
                        id={`option-${currentQuestion.id}-${optionNum}`}
                        onClick={() => handleSelectOption(currentQuestion.id, optionNum)}
                        className={`flex items-center gap-3 p-3.5 border rounded-xl cursor-pointer text-sm font-medium transition-all duration-200 ${optionStyle}`}
                      >
                        <span className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-xs shrink-0 font-bold ${
                          isSelected 
                            ? 'bg-indigo-600 text-white' 
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {optionNum}
                        </span>
                        <span>{option}</span>
                      </div>
                    );
                  })}
                </div>

                {/* 채점 및 해설 박스 */}
                {isRevealed && (
                  <div className={`p-5 rounded-2xl border transition-all duration-300 ${
                    selectedOption === currentQuestion.answer
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50/80 border-rose-200 text-rose-900'
                  }`}>
                    <div className="flex gap-2 items-start">
                      {selectedOption === currentQuestion.answer ? (
                        <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className="font-extrabold text-sm block">
                          {selectedOption === currentQuestion.answer ? '정답입니다!' : '오답입니다!'}
                        </span>
                        <p className="text-xs text-slate-600 mt-2 font-serif leading-relaxed">
                          <strong>오답 피드백 & 해설:</strong> {currentQuestion.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 문제 제어 버튼 영역 */}
                <div className="pt-4 border-t border-slate-200/50 flex flex-col sm:flex-row gap-2 justify-between">
                  <div className="flex items-center gap-2">
                    {!isRevealed ? (
                      <button
                        onClick={() => handleCheckCheckSafe(currentQuestion)}
                        disabled={!selectedOption}
                        className={`py-2 px-4 rounded-xl font-bold text-xs transition-all ${
                          selectedOption 
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer active:scale-95' 
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                        }`}
                      >
                        정답 확인 (즉시 채점)
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 italic">피드백 완료</span>
                    )}
                  </div>

                  <button
                    onClick={handleNextQuestion}
                    className="py-2.5 px-5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>
                      {currentQuestionIndex < selectedRound.questions.length - 1 
                        ? "다음 문항 풀기" 
                        : "최종 답안 제출 및 성적표 산출"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* 하단 점수 진행 상황 */}
          <div className="mt-8 pt-4 border-t border-slate-200/50 flex justify-between items-center text-xs text-slate-400">
            <span>제시된 엄선 문항을 차례대로 다 맞혀 보시기 바랍니다.</span>
            <span className="font-mono text-slate-500">
              풀이 상태: {currentQuestionIndex + 1} / {selectedRound.questions.length}
            </span>
          </div>
        </div>
      ) : (
        // 3. 최종 시험 성적 정산 및 합격증 수여 화면
        <div className="bg-white border-2 border-double border-indigo-200 rounded-3xl shadow-xl p-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/10 to-transparent pointer-events-none"></div>

          <Sparkles className="w-12 h-12 text-indigo-500 mx-auto mb-3 animate-spin-slow" />
          <h2 className="text-2xl md:text-3xl font-serif font-black text-slate-800 tracking-tight">
            성적 연출 보드
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-serif">
            {selectedRound.title} 모의평가를 무사히 끝마치셨습니다.
          </p>

          {/* 점수 및 합격증 */}
          <div className="my-8 max-w-md mx-auto bg-[#FAF9F5] border-2 border-amber-100 rounded-2xl p-6 shadow-inner text-center">
            <span className="text-xs font-semibold text-amber-800/80 tracking-wider uppercase block mb-2 font-serif">
              대한민국 국사편찬위원회 모의 판정
            </span>
            <div className="flex justify-center items-baseline gap-1">
              <span className="text-5xl font-black font-serif text-slate-800">{examScore}</span>
              <span className="text-slate-400 font-semibold">/</span>
              <span className="text-xl font-bold text-slate-500">100</span>
              <span className="text-slate-500 ml-1 font-semibold text-sm">점</span>
            </div>

            <div className={`mt-5 text-sm font-bold border rounded-xl py-2.5 px-4 inline-block ${getPassGrade(examScore).color}`}>
              {getPassGrade(examScore).label}
            </div>
          </div>

          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed mb-8">
            * 한능검 심화 등급 체계에 맞춘 가상 모의 판정입니다. 80점 이상을 달성하시면 명예로운 '심화 1급' 전당에 이름이 오릅니다!
          </p>

          {/* 제어 버튼 */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => {
                setSelectedAnswers({});
                setRevealedAnswers({});
                setExamFinished(false);
                setCurrentQuestionIndex(0);
              }}
              className="py-3 px-5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all duration-300 text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-slate-500" />
              <span>시험지 다시 풀기</span>
            </button>
            <button
              onClick={handleBackToSelection}
              className="py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl shadow-md transition-all duration-300 text-sm cursor-pointer"
            >
              기출목록으로
            </button>
          </div>
        </div>
      )}
    </div>
  );

  function handleCheckCheckSafe(q: ExamQuestion) {
    handleCheckCheck(q);
  }

  function handleCheckCheck(q: ExamQuestion) {
    handleCheckSingleAnswer(q);
  }
}
