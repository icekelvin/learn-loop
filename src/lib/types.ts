export interface Subject {
  id: string;
  name: string;
  color: string;
}

export interface MistakeBase {
  id: string;
  content: string;
  images: string;
  answer: string;
  analysis: string;
  difficulty: string;
  errorType: string;
  knowledgePoint: string;
  source: string;
  createdAt: string;
  subject: Subject;
}

export interface MistakeListItem extends MistakeBase {
  fsrCard: { due: string; state: number } | null;
}

export interface MistakeDetail extends MistakeBase {
  subjectId: string;
  fsrCard: {
    due: string;
    state: number;
    stability: number;
    difficulty: number;
    reps: number;
    lapses: number;
  } | null;
}

export interface ReviewCardItem {
  id: string;
  due: string;
  state: number;
  reps: number;
  mistake: MistakeBase;
}
