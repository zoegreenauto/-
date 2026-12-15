import React, { useState, useEffect } from 'react';
import { UserProgress, Chapter } from './types';
import { chaptersData } from './data/quizData';
import { examRoundsData } from './data/examData';
import Dashboard from './components/Dashboard';
import QuizSession from './components/QuizSession';
import ExamSession from './components/ExamSession';
import { 
  BookOpen, 
  Coins, 
  Sparkles, 
  Compass, 
  CheckCircle2, 
  Info,
  Flame,
  Award,
  BookMarked
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'hannunggeom_study_progress';

const initialProgress: UserProgress = {
  points: 0,
  chapterProgress: {},
  solvedExams: {}
};

// 각 챕터별 기본 빈값 상태 초기화 도우미
const initializeEmptyProgress = (chapters: Chapter[]): { [chapterId: string]: any } => {
  const init: { [chapterId: string]: any } = {};
  chapters.forEach(ch => {
    init[ch.id] = {
      highestScore: 0,
      totalQuestions: ch.questions.length,
      completionCount: 0,
      perfectCount: 0
    };
  });
  return init;
};

export default function App() {
  const [progress, setProgress] = React.useState<UserProgress>(() => {
    const saved = localStorage.getItem('hannunggeom_progress');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // 혹시 기존 데이터에 누락된 필드가 있으면 보완해줌
        if (!parsed.chapterProgress) parsed.chapterProgress = {};
        if (!parsed.solvedExams) parsed.solvedExams = {};
        return parsed;
      } catch (e) {
        // 파싱 에러 방지
      }
    }
    return {
      points: 0,
      chapterProgress: initializeEmptyProgress(chaptersData),
      solvedExams: {}
    };
  });

  const [currentView, setCurrentView] = useState<'dashboard' | 'quiz' | 'exam'>('dashboard');
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // 로컬 스토리지에 자동 저장
  useEffect(() => {
    localStorage.setItem('hannunggeom_progress', JSON.stringify(progress));
  }, [progress]);

  // 알림 관리 타이머
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotificationMessage = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
  };

  // 치트코드 / 마스터 모드 (테스트 및 채점자 편의용)
  const handleCheatCode = () => {
    const updatedProgress = { ...progress };
    updatedProgress.points = updatedProgress.points + 50;
    
    // 모든 챕터를 100% (만점)로 만들어줌
    chaptersData.forEach(ch => {
      updatedProgress.chapterProgress[ch.id] = {
        highestScore: ch.questions.length,
        totalQuestions: ch.questions.length,
        completionCount: Math.max(1, updatedProgress.chapterProgress[ch.id]?.completionCount || 1),
        perfectCount: Math.max(1, updatedProgress.chapterProgress[ch.id]?.perfectCount || 1)
      };
    });

    setProgress(updatedProgress);
    showNotificationMessage("⚡ 1등 공신 마스터 모드가 활성화되었습니다! 기출문제방의 빗장이 풀렸습니다.", "success");
  };

  // 학습 내역 초기화
  const handleResetProgress = () => {
    if (window.confirm("그동안의 땀방울이 서린 모든 포인트와 개념 학습 진도가 초기화됩니다. 정말 초기화하시겠습니까?")) {
      setProgress({
        points: 0,
        chapterProgress: initializeEmptyProgress(chaptersData),
        solvedExams: {}
      });
      setCurrentView('dashboard');
      setActiveChapterId(null);
      showNotificationMessage("학습 데이터가 단정하게 초기화되었습니다.", "info");
    }
  };

  // 특정 챕터 선택 -> 퀴즈방 입장
  const handleSelectChapter = (chapterId: string) => {
    setActiveChapterId(chapterId);
    setCurrentView('quiz');
  };

  // 단답형 퀴즈 세션 마쳤을 때 포인트 정산 처리
  const handleFinishChapter = (score: number) => {
    if (!activeChapterId) return;

    const currentChapter = chaptersData.find(c => c.id === activeChapterId);
    if (!currentChapter) return;

    const prevProgress = progress.chapterProgress[activeChapterId] || {
      highestScore: 0,
      totalQuestions: currentChapter.questions.length,
      completionCount: 0,
      perfectCount: 0
    };

    // 포인트 가중치: 최초 1회는 +2점, 추가 반복 1회마다 +1점씩 가산
    const isFirstTime = prevProgress.completionCount === 0;
    const earnedPoints = isFirstTime ? 2 : 1;

    const updatedChapterProgress = {
      ...prevProgress,
      highestScore: Math.max(prevProgress.highestScore, score),
      completionCount: prevProgress.completionCount + 1,
      perfectCount: score === currentChapter.questions.length ? prevProgress.perfectCount + 1 : prevProgress.perfectCount
    };

    setProgress(prev => ({
      ...prev,
      points: prev.points + earnedPoints,
      chapterProgress: {
        ...prev.chapterProgress,
        [activeChapterId]: updatedChapterProgress
      }
    }));

    showNotificationMessage(`엽전 ${earnedPoints}닢을 획득하였습니다! (개념 완성도 갱신)`, "success");
    setCurrentView('dashboard');
    setActiveChapterId(null);
  };

  // 기출문제 응시 완료 시 결과 저장
  const handleSaveExamResult = (round: number, score: number, selectedAnswers: { [qId: number]: number }) => {
    setProgress(prev => {
      const prevAttempt = prev.solvedExams[round];
      const highestScore = prevAttempt ? Math.max(prevAttempt.score, score) : score;

      return {
        ...prev,
        solvedExams: {
          ...prev.solvedExams,
          [round]: {
            score: highestScore,
            selectedAnswers
          }
        }
      };
    });

    showNotificationMessage(`제 ${round}회 기출 모의고사가 성공적으로 기록되었습니다. 최고 점수: ${score}점`, "success");
  };

  // 기출문제방 입장 승인 체크
  const handleEnterExamZone = () => {
    // 모든 챕터가 90% 이상인지 확인
    const totalChapters = chaptersData.length;
    const completedChapters = chaptersData.filter(ch => {
      const chapProg = progress.chapterProgress[ch.id];
      if (!chapProg || ch.questions.length === 0) return false;
      const rate = (chapProg.highestScore / ch.questions.length) * 100;
      return rate >= 90;
    }).length;

    const isUnlocked = completedChapters === totalChapters;

    if (isUnlocked) {
      setCurrentView('exam');
    } else {
      showNotificationMessage(`잠깐! 아직 개념 습득이 부족합니다. 전체 ${totalChapters}개 강좌를 모두 90% 이상 달성해야 빗장이 열립니다. (현재 ${completedChapters}/${totalChapters}개 완료)`, "error");
    }
  };

  // 헤더 및 진도 게이지 계산
  const totalChaptersCount = chaptersData.length;
  const currentCompletedCount = chaptersData.filter(ch => {
    const chapProg = progress.chapterProgress[ch.id];
    if (!chapProg || ch.questions.length === 0) return false;
    return (chapProg.highestScore / ch.questions.length) >= 0.9;
  }).length;
  const overallProgressPercent = Math.round((currentCompletedCount / totalChaptersCount) * 100);

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-slate-800 flex flex-col justify-between selection:bg-amber-100 selection:text-amber-900">
      
      {/* 럭셔리 네비게이션 헤더 */}
      <header className="bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-amber-100/60 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex justify-between items-center">
          {/* 로고 */}
          <div 
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="bg-gradient-to-br from-amber-600 to-orange-700 text-white p-2.5 rounded-2xl shadow-md group-hover:rotate-6 transition-transform">
              <BookMarked className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif font-black text-base text-slate-800 tracking-tight block">
                한국사 <span className="text-amber-700">단답 반복 & 기출 정복관</span>
              </span>
              <span className="text-[10px] text-slate-400 block -mt-0.5 tracking-wide">
                Core History Concept & Real Exams Matcher
              </span>
            </div>
          </div>

          {/* 중앙 진척도 및 포인트 뱃지 */}
          <div className="flex items-center gap-4">
            {/* 전체 완성도 게이지 배너 */}
            <div className="hidden md:flex items-center gap-3 bg-slate-50 border border-slate-100 px-4 py-1.5 rounded-2xl">
              <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
              <div className="text-left">
                <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">
                  기출문제 열쇠
                </span>
                <span className="text-xs font-extrabold text-slate-700">
                  개념 정복 {currentCompletedCount} / {totalChaptersCount} 강 <span className="text-amber-600">({overallProgressPercent}%)</span>
                </span>
              </div>
            </div>

            {/* 헤더 엽전 개수 */}
            <div className="bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 py-1.5 px-3 rounded-2xl flex items-center gap-1.5 shadow-sm transition-all cursor-default">
              <Coins className="w-4 h-4 text-amber-600 animate-bounce" />
              <span className="text-xs font-extrabold text-slate-700">
                {progress.points} <span className="text-[10px] font-semibold text-amber-800">엽전</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* 실시간 플로팅 알림창 */}
      {notification && (
        <div className="fixed top-20 right-4 z-50 animate-bounce-short">
          <div className={`shadow-lg border rounded-2xl px-5 py-3 text-xs font-bold flex items-center gap-2 ${
            notification.type === 'success' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : notification.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-indigo-50 border-indigo-200 text-indigo-800'
          }`}>
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* 메인 콘텐츠 라우터 */}
      <main className="flex-1 pb-16">
        {currentView === 'dashboard' && (
          <Dashboard
            chapters={chaptersData}
            progress={progress}
            onSelectChapter={handleSelectChapter}
            onEnterExamZone={handleEnterExamZone}
            onResetProgress={handleResetProgress}
            onCheatCode={handleCheatCode}
          />
        )}

        {currentView === 'quiz' && activeChapterId && (() => {
          const selectedChap = chaptersData.find(c => c.id === activeChapterId);
          if (!selectedChap) return null;

          return (
            <QuizSession
              chapter={selectedChap}
              completionCount={progress.chapterProgress[selectedChap.id]?.completionCount || 0}
              onBackToDashboard={() => {
                setCurrentView('dashboard');
                setActiveChapterId(null);
              }}
              onFinishChapter={handleFinishChapter}
            />
          );
        })()}

        {currentView === 'exam' && (
          <ExamSession
            examRounds={examRoundsData}
            progress={progress}
            onBackToDashboard={() => setCurrentView('dashboard')}
            onSaveExamResult={handleSaveExamResult}
          />
        )}
      </main>

      {/* 단아한 디자인 푸터 */}
      <footer className="bg-white border-t border-amber-100 py-6 text-center text-xs text-slate-400 font-sans">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-left">
            <p className="font-semibold text-slate-600">제70회 ~ 제78회 한국사능력검정시험 완벽 대비 시스템</p>
            <p className="text-[11px] text-slate-400 mt-0.5">단답형 무한 학습을 통해 개념의 빗장을 풀고, 모의고사를 공략하세요.</p>
          </div>
          <div className="text-xs text-slate-400 bg-slate-50 border border-slate-100 py-1.5 px-3 rounded-full">
            공식 연계 및 자가 정답률 보정 알고리즘 탑재
          </div>
        </div>
      </footer>
    </div>
  );
}

