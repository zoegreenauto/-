import React from 'react';
import { Chapter, UserProgress } from '../types';
import { 
  Award, 
  Lock, 
  Unlock, 
  BookOpen, 
  Compass, 
  CheckCircle2, 
  RotateCcw, 
  Coins, 
  Sparkles,
  ChevronRight,
  Info
} from 'lucide-react';

interface DashboardProps {
  chapters: Chapter[];
  progress: UserProgress;
  onSelectChapter: (chapterId: string) => void;
  onEnterExamZone: () => void;
  onResetProgress: () => void;
  onCheatCode: () => void;
}

export default function Dashboard({
  chapters,
  progress,
  onSelectChapter,
  onEnterExamZone,
  onResetProgress,
  onCheatCode
}: DashboardProps) {

  // 각 챕터별 달성 여부 (완성도 90% 이상) 계산
  const getChapterCompletionRate = (chapter: Chapter) => {
    const chapProgress = progress.chapterProgress[chapter.id];
    if (!chapProgress) return 0;
    return Math.round((chapProgress.highestScore / chapProgress.totalQuestions) * 100);
  };

  const completedCount = chapters.filter(chap => {
    const rate = getChapterCompletionRate(chap);
    return rate >= 90;
  }).length;

  const isExamUnlocked = completedCount === chapters.length;
  const examProgressPercent = Math.min(100, Math.round((completedCount / chapters.length) * 100));

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 font-sans">
      {/* 상단 포인트 및 학습 현황판 */}
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-xl border border-amber-100 mb-8 relative overflow-hidden">
        {/* 디버그/치트 버튼 */}
        <div className="absolute top-4 right-4 flex gap-2">
          <button 
            onClick={onCheatCode} 
            className="text-[10px] font-mono text-amber-600/30 hover:text-amber-700/80 transition-all border border-amber-200/10 hover:border-amber-300 rounded px-2 py-1"
            title="테스트용: 모든 챕터 100% 완성"
          >
            ⚡ 마스터 모드 활성화
          </button>
          <button 
            onClick={onResetProgress}
            className="text-[10px] font-mono text-red-400/40 hover:text-red-600 transition-all border border-red-200/10 hover:border-red-300 rounded px-2 py-1"
            title="학습 데이터 초기화"
          >
            초기화
          </button>
        </div>

        {/* 전통 문양 장식 백그라운드 */}
        <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none select-none">
          <Compass className="w-64 h-64 text-amber-900" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* 유저 닉네임 및 환영인사 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-1 rounded-full border border-amber-200">
                한능검 개념 정복관
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> 기본 완성 90% 도전
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              한국사 능력시험 <br className="hidden sm:inline" />
              <span className="text-amber-700">기본 개념 초고속 학습방</span>
            </h1>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              기본적인 역사 개념을 단답형 빈칸 채우기로 완벽 마스터해 보세요. 
              <strong>전 영역 완성도 90% 달성 시</strong>, 비로소 실제 한능검 기출문제방의 빗장이 풀립니다!
            </p>
          </div>

          {/* 누적 포인트 계기판 */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-2xl p-5 flex flex-col justify-center items-center shadow-inner relative overflow-hidden">
            <div className="absolute -top-6 -right-6 text-amber-100">
              <Coins className="w-20 h-20 rotate-12" />
            </div>
            <Coins className="w-10 h-10 text-amber-600 mb-1 animate-bounce" />
            <span className="text-xs font-semibold text-amber-800 tracking-wide">누적 서재 포인트</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-800">{progress.points}</span>
              <span className="text-sm font-semibold text-slate-600">점</span>
            </div>
            <div className="text-[11px] text-amber-700/80 mt-2 text-center bg-white/60 px-3 py-1 rounded-lg border border-amber-200/50">
              최초 통과: <span className="font-bold text-amber-900">+2점</span> | 반복 통과: <span className="font-bold text-amber-900">+1점</span>
            </div>
          </div>

          {/* 기출문제 잠금 해제 프로그레스 */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col justify-center">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold text-slate-600">기출문제방 잠금 해제 현황</span>
              <span className="text-xs font-bold text-slate-800 bg-slate-200/60 px-2 py-0.5 rounded-md">
                {completedCount} / {chapters.length} 챕터 완료
              </span>
            </div>
            
            {/* 프로그레스 바 */}
            <div className="w-full bg-slate-200 rounded-full h-3.5 mb-3 overflow-hidden p-0.5 border border-slate-300/40">
              <div 
                className={`h-full rounded-full transition-all duration-700 ease-out ${
                  isExamUnlocked 
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500' 
                    : 'bg-gradient-to-r from-amber-500 to-orange-500'
                }`}
                style={{ width: `${examProgressPercent}%` }}
              ></div>
            </div>

            {/* 기출문제 Zone 바로가기 버튼 */}
            <button
              id="exam-zone-entry-button"
              onClick={onEnterExamZone}
              className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 shadow-sm ${
                isExamUnlocked
                  ? 'bg-gradient-to-r from-slate-800 to-indigo-900 hover:from-slate-900 hover:to-indigo-950 text-white cursor-pointer active:scale-[0.98]'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300/50'
              }`}
            >
              {isExamUnlocked ? (
                <>
                  <Unlock className="w-4.5 h-4.5 text-emerald-400 animate-pulse" />
                  <span>실전 기출문제방 열기</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              ) : (
                <>
                  <Lock className="w-4.5 h-4.5 text-slate-400" />
                  <span>기출문제방 (진행률 {examProgressPercent}%)</span>
                </>
              )}
            </button>

            {!isExamUnlocked && (
              <p className="text-[10px] text-slate-400 mt-2 text-center flex items-center justify-center gap-1">
                <Info className="w-3 h-3 text-slate-400" /> 모든 영역을 90% 이상 완성하면 기출문제가 열립니다!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 학습 영역 카테고리 안내 */}
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-700" />
          <span>영역별 핵심 개념 반복방</span>
        </h2>
        <span className="text-xs text-slate-500">
          * 원하시는 강을 무제한으로 반복 학습해 점수를 높일 수 있습니다.
        </span>
      </div>

      {/* 챕터 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {chapters.map((chapter) => {
          const chapProgress = progress.chapterProgress[chapter.id];
          const bestScore = chapProgress ? chapProgress.highestScore : 0;
          const totalQ = chapter.questions.length;
          const rate = totalQ > 0 ? Math.round((bestScore / totalQ) * 100) : 0;
          const isDone90 = rate >= 90;
          const completionCount = chapProgress ? chapProgress.completionCount : 0;

          return (
            <div 
              key={chapter.id}
              id={`chapter-card-${chapter.id}`}
              className={`bg-white rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden group shadow-sm hover:shadow-lg ${
                isDone90 
                  ? 'border-emerald-200/80 bg-gradient-to-b from-white to-emerald-50/10' 
                  : 'border-slate-200'
              }`}
            >
              {/* 상단 장식바 */}
              <div className={`h-1.5 w-full ${isDone90 ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>

              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <span className="font-mono text-xs font-bold text-amber-800 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded">
                    Chapter {chapter.number}
                  </span>
                  
                  {isDone90 ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100/70 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100" /> 90% 달성 완료
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                      미완성 (목표: 90% 이상)
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-slate-800 leading-snug group-hover:text-amber-800 transition-colors">
                  {chapter.title}
                </h3>
                
                <p className="text-xs text-slate-500 mt-2 mb-4 leading-relaxed line-clamp-2">
                  {chapter.description}
                </p>

                {/* 학습 정보 */}
                <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">최고 학습도</span>
                    <span className="font-semibold text-slate-700">
                      {rate}% <span className="text-slate-400">({bestScore}/{totalQ}문항)</span>
                    </span>
                  </div>
                  
                  {/* 작은 성취 게이지 */}
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isDone90 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${rate}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1 border-t border-slate-200/50">
                    <span>반복 완료 횟수</span>
                    <span className="font-bold text-amber-700">{completionCount}회</span>
                  </div>
                </div>
              </div>

              {/* 카드 푸터 학습 버튼 */}
              <div className="p-4 bg-slate-50 border-t border-slate-100">
                <button
                  id={`btn-study-${chapter.id}`}
                  onClick={() => onSelectChapter(chapter.id)}
                  className={`w-full py-2 px-4 rounded-xl font-medium text-xs transition-all duration-300 flex items-center justify-center gap-1.5 ${
                    isDone90
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200/80'
                      : 'bg-amber-600 text-white hover:bg-amber-700 hover:shadow shadow-sm active:scale-[0.98]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{completionCount > 0 ? '개념 무한반복 학습하기' : '기본 개념 학습시작'}</span>
                  {completionCount > 0 && <RotateCcw className="w-3 h-3 text-slate-500 animate-spin-slow" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
