export interface QuizQuestion {
  id: number;
  text: string;      // 빈칸이 포함된 본문 (예: "태조는 민생 안정을 위해 구휼 기관으로 [흑창]을 설치하였다.")
  answer: string;    // 정답 (예: "흑창")
  alternatives?: string[]; // 복수 인정 정답이 있을 경우 (예: ["의창"] 등 또는 유사어)
  hint: string;      // 힌트 내용
}

export interface Chapter {
  id: string;        // 예: "ch10", "ch11" 등
  number: number;    // 강 번호 (예: 10, 11)
  title: string;     // 강의 제목
  description: string; // 주요 내용 요약
  questions: QuizQuestion[];
}

export interface ChapterProgress {
  highestScore: number;     // 해당 강의 최고 맞춘 개수
  totalQuestions: number;   // 전체 문제 수
  completionCount: number;  // 완료 횟수 (1회 이상일 때 추가 포인트 계산용)
  perfectCount: number;     // 만점 횟수
}

export interface ExamQuestion {
  id: number;
  round: number;          // 회차 (70, 71, 72 등)
  questionNum: number;    // 문제 번호 (1번, 2번 등)
  question: string;       // 문제 발문
  material?: string;      // 제시 사료/지문
  options: string[];      // 4지선다 또는 5지선다 보기 리스트
  answer: number;         // 정답 번호 (1-indexed, 즉 1~5)
  explanation: string;    // 해설
  score: number;          // 배점 (1, 2, 3)
}

export interface ExamRound {
  round: number;
  title: string;
  questions: ExamQuestion[];
}

export interface UserProgress {
  points: number;
  chapterProgress: { [chapterId: string]: ChapterProgress };
  solvedExams: { [round: number]: { score: number; selectedAnswers: { [questionId: number]: number } } };
}
