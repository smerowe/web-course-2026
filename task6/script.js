class GameModel {
    constructor(gridSize = 20) {
        this.GRID_SIZE = gridSize;
        this.MAX_WALL_BOUNCES = 3;

        this.DIRECTION = {
            UP:    { x:  0, y: -1 },
            DOWN:  { x:  0, y:  1 },
            LEFT:  { x: -1, y:  0 },
            RIGHT: { x:  1, y:  0 }
        };

        this.reset();
    }

    reset() {
        this.direction = this.DIRECTION.RIGHT;
        this.nextDirection = this.DIRECTION.RIGHT;
        this.score = 0;
        this.wallBounces = 0;
        this.ignoreBodyTicks = 0;
        this.gameOver = false;
        this.paused = false;

        const cx = Math.floor(this.GRID_SIZE / 2);
        const cy = Math.floor(this.GRID_SIZE / 2);
        this.snake = [
            { x: cx,     y: cy },
            { x: cx - 1, y: cy },
            { x: cx - 2, y: cy }
        ];

        this.spawnApple();
    }

    spawnApple() {
        let pos;
        do {
            pos = {
                x: Math.floor(Math.random() * this.GRID_SIZE),
                y: Math.floor(Math.random() * this.GRID_SIZE)
            };
        } while (this.snake.some(s => s.x === pos.x && s.y === pos.y));
        this.apple = pos;
    }

    setDirection(dir) {
        if (dir.x === -this.direction.x && dir.y === -this.direction.y) return;
        this.nextDirection = dir;
    }

    togglePause() {
        if (this.gameOver) return;
        this.paused = !this.paused;
    }

    tick() {
        if (this.gameOver || this.paused) return;

        this.direction = this.nextDirection;

        const newHead = {
            x: this.snake[0].x + this.direction.x,
            y: this.snake[0].y + this.direction.y
        };

        let bounced = false;

        if (newHead.x < 0 || newHead.x >= this.GRID_SIZE ||
            newHead.y < 0 || newHead.y >= this.GRID_SIZE) {

            if (this.wallBounces < this.MAX_WALL_BOUNCES) {
                if (newHead.x < 0)                    newHead.x = -newHead.x - 1;
                else if (newHead.x >= this.GRID_SIZE) newHead.x = 2 * this.GRID_SIZE - newHead.x - 1;
                if (newHead.y < 0)                    newHead.y = -newHead.y - 1;
                else if (newHead.y >= this.GRID_SIZE) newHead.y = 2 * this.GRID_SIZE - newHead.y - 1;

                this.direction = { x: -this.direction.x, y: -this.direction.y };
                this.nextDirection = this.direction;

                this.wallBounces++;
                this.ignoreBodyTicks = this.snake.length;
                bounced = true;
            } else {
                this.gameOver = true;
                return;
            }
        }

        if (this.ignoreBodyTicks > 0) {
            this.ignoreBodyTicks--;
        } else {
            for (let i = 0; i < this.snake.length; i++) {
                if (this.snake[i].x === newHead.x && this.snake[i].y === newHead.y) {
                    this.gameOver = true;
                    return;
                }
            }
        }

        this.snake.unshift(newHead);

        if (newHead.x === this.apple.x && newHead.y === this.apple.y) {
            this.score++;
            this.spawnApple();
        } else {
            this.snake.pop();
        }
    }
}


class GameView {
    constructor(canvasId, uiIds) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        this.scoreDisplay = document.getElementById(uiIds.score);
        this.bestDisplay  = document.getElementById(uiIds.best);
        this.overlay      = document.getElementById(uiIds.overlay);
        this.overlayTitle = document.getElementById(uiIds.overlayTitle);
        this.overlayScore = document.getElementById(uiIds.overlayScore);
    }

    render(model) {
        this.drawGrid(model);
        this.drawApple(model);
        this.drawSnake(model);

        if (model.paused && !model.gameOver) this.drawPause();
    }

    drawGrid(model) {
        const { ctx, canvas } = this;
        const cell = canvas.width / model.GRID_SIZE;

        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= model.GRID_SIZE; i++) {
            ctx.beginPath();
            ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * cell); ctx.lineTo(canvas.width, i * cell);
            ctx.stroke();
        }
    }

    drawSnake(model) {
        const { ctx } = this;
        const cell = this.canvas.width / model.GRID_SIZE;
        const padding = 1, radius = 4;

        for (let i = 0; i < model.snake.length; i++) {
            const seg = model.snake[i];
            const x = seg.x * cell + padding;
            const y = seg.y * cell + padding;
            const size = cell - padding * 2;

            if (i === 0) {
                ctx.fillStyle = '#00e676';
                ctx.shadowColor = 'rgba(0, 230, 118, 0.5)';
                ctx.shadowBlur = 8;
            } else {
                const b = 1 - (i / model.snake.length) * 0.5;
                ctx.fillStyle = `rgba(0, ${Math.floor(200 * b)}, ${Math.floor(100 * b)}, 1)`;
                ctx.shadowBlur = 0;
            }

            this.roundRect(x, y, size, size, radius);
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        const head = model.snake[0];
        const hx = head.x * cell + cell / 2;
        const hy = head.y * cell + cell / 2;
        ctx.fillStyle = '#1a1a2e';
        const eyeOffset = 4, eyeSize = 3;

        if (model.direction === model.DIRECTION.RIGHT || model.direction === model.DIRECTION.LEFT) {
            const dx = model.direction === model.DIRECTION.RIGHT ? 3 : -3;
            ctx.beginPath(); ctx.arc(hx + dx, hy - eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(hx + dx, hy + eyeOffset, eyeSize, 0, Math.PI * 2); ctx.fill();
        } else {
            const dy = model.direction === model.DIRECTION.DOWN ? 3 : -3;
            ctx.beginPath(); ctx.arc(hx - eyeOffset, hy + dy, eyeSize, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(hx + eyeOffset, hy + dy, eyeSize, 0, Math.PI * 2); ctx.fill();
        }
    }

    drawApple(model) {
        if (!model.apple) return;
        const { ctx } = this;
        const cell = this.canvas.width / model.GRID_SIZE;
        const x = model.apple.x * cell + cell / 2;
        const y = model.apple.y * cell + cell / 2;
        const r = cell / 2 - 3;

        ctx.shadowColor = 'rgba(233, 69, 96, 0.6)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#e94560';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#4caf50';
        ctx.beginPath();
        ctx.ellipse(x + 2, y - r + 2, 4, 2, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
    }

    drawPause() {
        const { ctx, canvas } = this;
        ctx.fillStyle = 'rgba(10, 10, 30, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 28px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ПАУЗА', canvas.width / 2, canvas.height / 2);
    }

    roundRect(x, y, w, h, r) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    updateHud(score, best) {
        this.scoreDisplay.textContent = score;
        this.bestDisplay.textContent = best;
    }

    showGameOver(score) {
        this.overlayTitle.textContent = 'Игра окончена';
        this.overlayScore.textContent = 'Счёт: ' + score;
        this.overlay.classList.remove('hidden');
    }

    hideOverlay() {
        this.overlay.classList.add('hidden');
    }
}


class GameController {
    constructor(model, view, moveInterval = 130) {
        this.model = model;
        this.view = view;
        this.MOVE_INTERVAL = moveInterval;

        this.bestScore = 0;
        this.lastMoveTime = 0;
        this.animationId = null;
    }

    start() {
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.getElementById('restartBtn').addEventListener('click', () => this.reset());
        this.reset();
    }

    reset() {
        if (this.animationId) cancelAnimationFrame(this.animationId);
        this.model.reset();
        this.lastMoveTime = 0;
        this.view.hideOverlay();
        this.view.updateHud(this.model.score, this.bestScore);
        this.animationId = requestAnimationFrame((t) => this.loop(t));
    }

    handleKeyDown(e) {
        const D = this.model.DIRECTION;
        switch (e.key) {
            case 'ArrowUp':    e.preventDefault(); this.model.setDirection(D.UP);    break;
            case 'ArrowDown':  e.preventDefault(); this.model.setDirection(D.DOWN);  break;
            case 'ArrowLeft':  e.preventDefault(); this.model.setDirection(D.LEFT);  break;
            case 'ArrowRight': e.preventDefault(); this.model.setDirection(D.RIGHT); break;
            case ' ':          e.preventDefault(); this.model.togglePause();         break;
        }
    }

    loop(currentTime) {
        if (currentTime - this.lastMoveTime >= this.MOVE_INTERVAL) {
            this.lastMoveTime = currentTime;
            this.model.tick();

            if (this.model.gameOver) {
                this.endGame();
            } else {
                this.view.updateHud(this.model.score, this.bestScore);
            }
        }

        this.view.render(this.model);
        this.animationId = requestAnimationFrame((t) => this.loop(t));
    }

    endGame() {
        if (this.model.score > this.bestScore) this.bestScore = this.model.score;
        this.view.updateHud(this.model.score, this.bestScore);
        this.view.showGameOver(this.model.score);
    }
}


const model = new GameModel(20);
const view  = new GameView('gameCanvas', {
    score:        'scoreDisplay',
    best:         'bestDisplay',
    overlay:      'overlay',
    overlayTitle: 'overlayTitle',
    overlayScore: 'overlayScore'
});
const controller = new GameController(model, view, 130);
controller.start();
