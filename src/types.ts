export interface CountdownConfig {
  to: string;
  from: string;
  subtitle: string;
  letter: string;
  year: number;
}

export interface TimeRemaining {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}
