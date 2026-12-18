import { Injectable } from '@angular/core';

export interface HistoryEntry {
  guess: string;
  bulls: number;
  cows: number;
}

@Injectable({ providedIn: 'root' })
export class GameService {
  private secretNumber: number[] = [];
  private attempts = 0;
  private history: HistoryEntry[] = [];
  private gameOver = false;

  constructor() { this.startNewGame(); }

  generateSecretNumber(): number[] {
    const digits: number[] = [];
    while (digits.length < 4) {
      const d = Math.floor(Math.random() * 10);
      if (!digits.includes(d)) digits.push(d);
    }
    return digits;
  }

  validateInput(value: string): string | null {
    if (!/^\d{4}$/.test(value)) return 'Введите ровно 4 цифры (без букв и символов).';
    if (new Set(value.split('')).size !== 4) return 'Все цифры должны быть разными.';
    return null;
  }

  countBullsAndCows(guess: number[], secret: number[]): { bulls: number; cows: number } {
    let bulls = 0, cows = 0;
    for (let i = 0; i < 4; i++) {
      if (guess[i] === secret[i]) bulls++;
      else if (secret.includes(guess[i])) cows++;
    }
    return { bulls, cows };
  }

  pluralize(n: number, one: string, few: string, many: string): string {
    const t = n % 100, o = n % 10;
    if (t >= 11 && t <= 19) return many;
    if (o === 1) return one;
    if (o >= 2 && o <= 4) return few;
    return many;
  }

  startNewGame(): void {
    this.secretNumber = this.generateSecretNumber();
    this.attempts = 0; this.history = []; this.gameOver = false;
    console.log('Secret:', this.secretNumber.join(''));
  }

  makeGuess(value: string): { error?: string; success?: boolean; message?: string } {
    if (this.gameOver) return { message: 'Игра окончена. Начните новую.' };
    const error = this.validateInput(value);
    if (error) return { error };

    const guess = value.split('').map(Number);
    const { bulls, cows } = this.countBullsAndCows(guess, this.secretNumber);
    this.attempts++;
    this.history.push({ guess: value, bulls, cows });

    if (bulls === 4) {
      this.gameOver = true;
      return { success: true, message: `🎉 Победа! Угадано за ${this.attempts} ${this.pluralize(this.attempts, 'попытку', 'попытки', 'попыток')}!` };
    }
    return { message: '' };
  }

  getAttempts() { return this.attempts; }
  getHistory() { return this.history; }
  isGameOver() { return this.gameOver; }
}
