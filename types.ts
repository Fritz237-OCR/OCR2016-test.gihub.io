export interface Player {
  id: string;
  name: string;
  photoUrl?: string;
}

export interface Test {
  id: string;
  name: string;
  // 'higher' signifie qu'un score plus élevé est meilleur (ex: nombre de jongles)
  // 'lower' signifie qu'un score plus bas est meilleur (ex: temps en secondes)
  scoreType: 'higher' | 'lower';
}

export interface TestCategory {
  id: string;
  name: string;
  tests: Test[];
}

export interface TestResult {
  [testId: string]: number | null;
}

export interface SessionResults {
  [playerId: string]: TestResult;
}

export interface TestSession {
  id: string;
  name: string;
  date: string; // Format de chaîne ISO
  results: SessionResults;
}
