export type WordItem = {
  id: string;
  word: string;
  definition?: string;
  sentence?: string;
  origin?: string;
  setName: string;
};

export type Attempt = {
  id: string;
  wordId: string;
  word: string;
  typed: string;
  isCorrect: boolean;
  at: number;
};
