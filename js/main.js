import { Game } from './game.js';
import { UI } from './ui.js';
import { InputHandler } from './input.js';
import { Storage } from './storage.js';

class GameController {
    constructor() {
        this.game = null;
        this.ui = null;
        this.input = null;
        this.gameLoop = null;
        this.lastCombo = 0; // Track last combo shown
        
        this.canvas = document.getElementById('gameCanvas');
        
        this.setupMenuListeners();
        this.showScreen('menu');
    }

    setupMenuListeners() {
        // Main menu buttons
        document.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                this.handleMenuAction(action);
            });
        });

        // Game control buttons
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseGame());
        document.getElementById('saveBtn').addEventListener('click', () => this.saveGame());
        document.getElementById('hintBtn').addEventListener('click', () => this.showHint());
        document.getElementById('menuBtn').addEventListener('click', () => this.quitToMenu());

        // Pause screen buttons
        document.getElementById('resumeBtn').addEventListener('click', () => this.resumeGame());
        document.getElementById('quitBtn').addEventListener('click', () => this.quitToMenu());

        // Game over buttons
        document.getElementById('playAgain').addEventListener('click', () => this.playAgain());
        document.getElementById('backToMenu').addEventListener('click', () => this.backToMenu());

        // High scores button
        document.getElementById('backFromScores').addEventListener('click', () => {
            this.showScreen('menu');
        });
    }

    handleMenuAction(action) {
        switch (action) {
            case 'easy':
                this.startGame('EASY');
                break;
            case 'hard':
                this.startGame('HARD');
                break;
            case 'load':
                this.loadGame();
                break;
            case 'scores':
                this.showHighScores();
                break;
            case 'exit':
                this.exitGame();
                break;
        }
    }

    startGame(difficulty) {
        this.game = new Game(difficulty);
        this.ui = new UI(this.canvas, this.game);
        this.input = new InputHandler(this.canvas, this.game, this.ui);
        this.lastCombo = 0; // Reset combo tracker
        
        this.showScreen('gameScreen');
        this.startGameLoop();
    }

    startGameLoop() {
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
        }

        const loop = () => {
            if (!this.game.isPaused) {
                this.game.updateTime();
                this.ui.updateStats();
                this.ui.draw();

                // Only show combo when it changes (not every frame)
                if (this.game.combo > 1 && this.game.combo !== this.lastCombo) {
                    this.ui.showCombo(this.game.combo);
                    this.lastCombo = this.game.combo;
                }

                // Reset combo tracker when combo ends
                if (this.game.combo === 0) {
                    this.lastCombo = 0;
                }

                if (this.game.gameOver) {
                    this.endGame();
                    return;
                }
            }

            this.gameLoop = requestAnimationFrame(loop);
        };

        loop();
    }

    pauseGame() {
        this.game.pause();
        this.showScreen('pauseScreen');
    }

    resumeGame() {
        this.game.resume();
        this.showScreen('gameScreen');
    }

    saveGame() {
        if (Storage.saveGame(this.game)) {
            alert('✅ Game saved successfully!');
        } else {
            alert('❌ Failed to save game!');
        }
    }

    loadGame() {
        const saveData = Storage.loadGame();
        
        if (!saveData) {
            alert('❌ No saved game found!');
            return;
        }

        if (confirm('📂 Load saved game?')) {
            try {
                this.game = Game.fromJSON(saveData);
                this.ui = new UI(this.canvas, this.game);
                this.input = new InputHandler(this.canvas, this.game, this.ui);
                this.lastCombo = 0; // Reset combo tracker
                
                this.showScreen('gameScreen');
                this.startGameLoop();
            } catch (error) {
                console.error('Failed to load game:', error);
                alert('❌ Failed to load saved game! The save file may be corrupted.');
                Storage.deleteSave();
            }
        }
    }

    showHint() {
        if (this.game.moves > 0) {
            this.ui.showHint();
            this.ui.draw();
        }
    }

    quitToMenu() {
        if (confirm('🏠 Return to main menu? (unsaved progress will be lost)')) {
            this.stopGameLoop();
            this.cleanupGame();
            this.showScreen('menu');
        }
    }

    endGame() {
        this.stopGameLoop();
        
        const gameOverTitle = document.getElementById('gameOverTitle');
        const gameOverMessage = document.getElementById('gameOverMessage');
        const finalScore = document.getElementById('finalScore');

        if (this.game.gameWon) {
            gameOverTitle.textContent = '🎉 YOU WIN! 🎉';
            gameOverMessage.innerHTML = `Congratulations! You reached the target score!<br>Your Score: <span id="finalScore">${this.game.score}</span>`;
        } else {
            gameOverTitle.textContent = '😢 GAME OVER';
            gameOverMessage.innerHTML = `You ran out of moves!<br>Your Score: <span id="finalScore">${this.game.score}</span>`;
        }

        finalScore.textContent = this.game.score;

        // Save score
        Storage.saveScore(this.game.score, this.game.difficulty, this.game.getFormattedTime());

        this.cleanupGame();
        this.showScreen('gameOverScreen');
    }

    playAgain() {
        this.startGame(this.game.difficulty);
    }

    backToMenu() {
        this.cleanupGame();
        this.showScreen('menu');
    }

    showHighScores() {
        const scoresList = document.getElementById('scoresList');
        const scores = Storage.getScores();

        if (scores.length === 0) {
            scoresList.innerHTML = '<p style="color: #666; text-align: center; padding: 20px;">No high scores yet. Play a game to set a record!</p>';
        } else {
            scoresList.innerHTML = scores.map((score, index) => `
                <div class="score-item">
                    <span class="score-rank">#${index + 1}</span>
                    <span>${score.difficulty}</span>
                    <span class="score-value">${score.score} pts</span>
                </div>
            `).join('');
        }

        this.showScreen('scoresScreen');
    }

    exitGame() {
        if (confirm('👋 Are you sure you want to exit?')) {
            alert('Thanks for playing! 🍬');
        }
    }

    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.menu, .game-screen, .scores-screen, .game-over-screen, .pause-screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show requested screen
        if (screenId === 'menu') {
            document.getElementById('menu').classList.add('active');
        } else if (screenId === 'gameScreen') {
            document.querySelector('.game-screen').classList.add('active');
        } else if (screenId === 'scoresScreen') {
            document.getElementById('scoresScreen').classList.add('active');
        } else if (screenId === 'gameOverScreen') {
            document.getElementById('gameOverScreen').classList.add('active');
        } else if (screenId === 'pauseScreen') {
            document.getElementById('pauseScreen').classList.add('active');
        }
    }

    stopGameLoop() {
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
            this.gameLoop = null;
        }
    }

    cleanupGame() {
        // Clean up UI resources
        if (this.ui) {
            this.ui.cleanup();
        }
        
        // Clean up input handler
        if (this.input) {
            this.input.destroy();
        }
        
        // Reset combo tracker
        this.lastCombo = 0;
        
        // Hide combo display if visible
        const comboDisplay = document.getElementById('comboDisplay');
        if (comboDisplay) {
            comboDisplay.classList.remove('show');
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new GameController();
});