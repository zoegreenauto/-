import React, { useState } from 'react';
import { Chapter, QuizQuestion } from '../types';
import { 
  ArrowLeft, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  Trophy, 
  Coins, 
  HelpCircle as HintIcon,
  Check,
  AlertCircle
} from 'lucide-react';

interface QuizSessionProps {
  chapter: Chapter;
  onBackToDashboard: () => void;
  onFinishChapter: (score: number) => void;
  completionCount: number; // 이전 완료 횟수
}

export default function QuizSession({
  chapter,
  onBackToDashboard,
  onFinishChapter,
  completionCount
}: QuizSessionProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [isCorrect, setIsAnswerCorrect] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  
  // 전체 문항의 정오답 이력 보관
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [userInputs, setUserInputs] = useState<{ [qId: number]: { input: string; isCorrect: boolean } }>({});
  const [sessionFinished, setSessionFinished] = useState<boolean>(false);

  const currentQuestion: QuizQuestion = chapter.questions[currentIndex];

  // 한글 자소 및 단어 판정 유틸리티
  const cleanString = (str: string) => {
    return str.replace(/\s+/g, '').toLowerCase().trim();
  };

  const handleCheckAnswer = () => {
    if (!userAnswer.trim()) return;

    const cleanedUser = cleanString(userAnswer);
    const cleanedAnswer = cleanString(currentQuestion.answer);
    
    // 부답(alternatives) 매칭 체크
    const alternativeMatches = currentQuestion.alternatives 
      ? currentQuestion.alternatives.some(alt => cleanString(alt) === cleanedUser)
      : false;

    const isMatch = (cleanedUser === cleanedAnswer) || alternativeMatches;

    setIsAnswerCorrect(isMatch);
    setIsAnswered(true);
    
    // 이력 보관
    setUserInputs(prev => ({
      ...prev,
      [currentQuestion.id]: { input: userAnswer, isCorrect: isMatch }
    }));

    if (isMatch) {
      setCorrectAnswersCount(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setShowHint(false);
    setUserAnswer('');
    setIsAnswered(false);

    if (currentIndex < chapter.questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // 모든 질문 풀이 완료
      setSessionFinished(true);
    }
  };

  const handleFinish = () => {
    onFinishChapter(correctAnswersCount);
  };

  const getKoreanJosa = (num: number) => {
    // 엽전 뒤에 어울리는 조사
    return num === 2 ? "을" : "을";
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 font-sans">
      {/* 뒤로가기 헤더 */}
      <div className="flex justify-between items-center mb-8">
        <button
          onClick={onBackToDashboard}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>목록으로</span>
        </button>
        <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
          Chapter {chapter.number} &middot; 개념 다지기
        </span>
      </div>

      {!sessionFinished ? (
        // 진행 중인 퀴즈 카드 인터페이스
        <div className="bg-white rounded-3xl shadow-xl border border-amber-100 p-6 md:p-8 relative overflow-hidden">
          {/* 장식 배경 */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-100/30 to-transparent rounded-tr-3xl pointer-events-none"></div>

          {/* 상단 프로그레스 바 */}
          <div className="flex justify-between items-center text-xs mb-6">
            <span className="font-bold text-amber-800">
              {currentIndex + 1} / {chapter.questions.length} 문항 풀이중
            </span>
            <span className="text-slate-400 font-mono">
              완료도 {Math.round(((currentIndex) / chapter.questions.length) * 100)}%
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-1.5 mb-6 overflow-hidden">
            <div 
              className="bg-amber-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / chapter.questions.length) * 100}%` }}
            ></div>
          </div>

          {/* 퀴즈 발문 (가로 채우기) */}
          <div className="min-h-[140px] flex flex-col justify-center py-4">
            <h2 className="text-lg md:text-xl font-bold text-slate-800 leading-relaxed text-center">
              {/* 빈칸 뚫린 텍스트 렌더링 */}
              {currentQuestion.text.split('[□□]').map((part, i, arr) => (
                <React.Fragment key={i}>
                  {part}
                  {i < arr.length - 1 && (
                    <span className="inline-block px-3 py-1 mx-1.5 bg-amber-50 text-amber-800 font-extrabold rounded-lg border-2 border-dashed border-amber-300 shadow-sm">
                      ?
                    </span>
                  )}
                </React.Fragment>
              ))}
              {/* [□□□□□] 형태로 빈 칸이 명시된 경우도 안전히 처리 */}
              {currentQuestion.text.includes('[□□]') ? null : (
                currentQuestion.text.split(/\[.*?\]/).map((part, i, arr) => (
                  <React.Fragment key={i}>
                    {part}
                    {i < arr.length - 1 && (
                      <span className="inline-block px-3 py-1 mx-1.5 bg-amber-50 text-amber-800 font-extrabold rounded-lg border-2 border-dashed border-amber-300 shadow-sm">
                        ?
                      </span>
                    )}
                  </React.Fragment>
                ))
              )}
            </h2>
          </div>

          {/* 인풋 영역 */}
          <div className="mt-8 space-y-4">
            {!isAnswered ? (
              <div className="flex gap-2">
                <input
                  id="quiz-input-field"
                  type="text"
                  placeholder="정답 단어를 적어주세요."
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckAnswer();
                  }}
                  className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-base font-medium transition-all"
                  autoFocus
                />
                <button
                  id="quiz-submit-btn"
                  onClick={handleCheckAnswer}
                  disabled={!userAnswer.trim()}
                  className={`px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-all duration-300 ${
                    userAnswer.trim()
                      ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer active:scale-95'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                  }`}
                >
                  제출
                </button>
              </div>
            ) : (
              /* 채점 결과 메시지 카드 */
              <div className={`p-5 rounded-2xl border transition-all duration-300 ${
                isCorrect 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                  : 'bg-rose-50 border-red-200 text-rose-800'
              }`}>
                <div className="flex items-center gap-3">
                  {isCorrect ? (
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 fill-emerald-100 shrink-0" />
                  ) : (
                    <XCircle className="w-8 h-8 text-red-600 fill-red-100 shrink-0" />
                  )}
                  <div>
                    <h3 className="font-extrabold text-base">
                      {isCorrect ? '참 잘하셨습니다! (정답)' : '아쉽습니다! (오답)'}
                    </h3>
                    <p className="text-sm mt-1">
                      실제 정답: <span className="font-bold underline text-base">{currentQuestion.answer}</span>
                      {currentQuestion.alternatives && ` (또는 ${currentQuestion.alternatives.join(', ')})`}
                    </p>
                  </div>
                </div>

                {/* 피드백 한 단어 더 */}
                <div className="mt-3 pt-3 border-t border-slate-200/40 text-xs text-slate-500 leading-relaxed">
                  <strong>개념 정리:</strong> {currentQuestion.hint}
                </div>
              </div>
            )}

            {/* 힌트 버튼 및 패널 */}
            {!isAnswered && (
              <div className="pt-2">
                {!showHint ? (
                  <button
                    onClick={() => setShowHint(true)}
                    className="text-xs text-slate-400 hover:text-amber-700 transition-colors flex items-center gap-1 mx-auto py-1 px-3 bg-slate-50 hover:bg-amber-50 rounded-full border border-slate-200"
                  >
                    <HintIcon className="w-3.5 h-3.5" />
                    <span>개념 힌트 보기</span>
                  </button>
                ) : (
                  <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 text-xs text-slate-600 leading-relaxed flex gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <span className="font-bold text-amber-800">힌트: </span>
                      {currentQuestion.hint}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 다음으로 버튼 */}
            {isAnswered && (
              <button
                id="btn-next-question"
                onClick={handleNextQuestion}
                className="w-full mt-4 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-5 rounded-xl transition-all duration-300 flex items-center justify-center gap-1"
              >
                <span>{currentIndex < chapter.questions.length - 1 ? '다음 문제로' : '학습 완료 및 점수 산정'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        // 한 강 완료 시 정산 연출 스크린
        <div className="bg-white rounded-3xl shadow-xl border border-amber-100 p-8 text-center relative overflow-hidden">
          {/* 꽃종이 흩날리기 등 럭셔리 연출 */}
          <div className="absolute inset-0 bg-gradient-to-b from-amber-50/20 to-transparent pointer-events-none"></div>

          <Trophy className="w-16 h-16 text-amber-500 mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            {chapter.title} 완독!
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            기본적인 역사 개념을 하나 더 정립하셨습니다.
          </p>

          {/* 최종 스코어 및 맞춤 개수 보드 */}
          <div className="my-8 max-w-sm mx-auto bg-slate-50 border border-slate-100 rounded-2xl p-6 shadow-inner">
            <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase block mb-1">
              이번 학기 점수
            </span>
            <div className="flex justify-center items-baseline gap-1">
              <span className="text-4xl font-extrabold text-slate-800">{correctAnswersCount}</span>
              <span className="text-slate-400 font-medium">/</span>
              <span className="text-lg font-bold text-slate-500">{chapter.questions.length}</span>
            </div>
            <div className="text-xs font-bold text-amber-700 bg-amber-100/50 border border-amber-200/50 rounded-lg px-3 py-1 mt-3 inline-block">
              달성도: {Math.round((correctAnswersCount / chapter.questions.length) * 100)}%
            </div>
          </div>

          {/* 포인트 지급 판정 문구 연출 */}
          <div className="mb-8 p-5 bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-100/50 max-w-md mx-auto flex flex-col items-center">
            <div className="bg-amber-100 border border-amber-200 p-3 rounded-full mb-2">
              <Coins className="w-6 h-6 text-amber-700 animate-spin" />
            </div>
            <span className="text-xs font-semibold text-amber-800">서재 보상 엽전 획득</span>
            <span className="text-lg font-extrabold text-slate-800 mt-1">
              {completionCount === 0 ? (
                <>최초 학습 완료 보너스 <span className="text-amber-600">+2 엽전</span></>
              ) : (
                <>개념 무한반복 보상 <span className="text-amber-600">+1 엽전</span></>
              )}
            </span>
            <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
              * 포인트를 계속 쌓아 명예 훈장을 수집하고 한능검 기출문제를 향한 90% 완성도에 도전하세요!
            </p>
          </div>

          {/* 하단 제어 버튼 */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => {
                // 세션 초기화 후 재학습
                setCurrentIndex(0);
                setUserAnswer('');
                setIsAnswered(false);
                setShowHint(false);
                setCorrectAnswersCount(0);
                setSessionFinished(false);
                setUserInputs({});
              }}
              className="py-3 px-5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all duration-300 text-sm active:scale-95"
            >
              다시 훈련하기 (개념 복습)
            </button>
            <button
              id="quiz-finish-and-go-dashboard"
              onClick={handleFinish}
              className="py-3 px-6 bg-amber-600 hover:bg-amber-700 text-white font-extrabold rounded-xl shadow-md transition-all duration-300 text-sm flex items-center justify-center gap-1 active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>포인트 적립 및 대시보드로</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
