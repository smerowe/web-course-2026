import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService, HistoryEntry } from './game.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  guessInput = '';
  error = '';
  message = '';
  win = false;

  constructor(private gameService: GameService) {}

  get attempts(): number { return this.gameService.getAttempts(); }
  get history(): HistoryEntry[] { return this.gameService.getHistory(); }
  get isGameOver(): boolean { return this.gameService.isGameOver(); }

  check(): void {
    const r = this.gameService.makeGuess(this.guessInput);
    if (r.error) { this.error = r.error; this.message = ''; this.win = false; return; }
    this.error = '';
    if (r.success) { this.message = r.message || ''; this.win = true; }
    else { this.message = ''; this.win = false; }
    this.guessInput = '';
  }

  newGame(): void {
    this.gameService.startNewGame();
    this.guessInput = ''; this.error = ''; this.message = ''; this.win = false;
  }

  bullsWord(n: number) { return this.gameService.pluralize(n, 'бык', 'быка', 'быков'); }
  cowsWord(n: number) { return this.gameService.pluralize(n, 'корова', 'коровы', 'коров'); }

  onEnter(e: KeyboardEvent) { if (e.key === 'Enter') this.check(); }
}
