import { Board } from './board.js';
import { GAME_CONFIG, COMBO_MULTIPLIER } from './constants.js';

export class Game {
    constructor(difficulty = 'EASY') {
        this.difficulty = difficulty;
        this.config = GAME_CONFIG[difficulty];
        
        this.board = new Board(this.config.gridSize, this.config.candyTypes);
        this.score = 0;
        this.moves = this.config.initialMoves;
        this.targetScore = this.config.targetScore;
        
        this.selectedCell = null;
        this.isProcessing = false;
        this.gameOver = false;
        this.gameWon = false;
        
        this.combo = 0;
        this.totalMatches = 0;
        this.hintsRemaining = 3; // New: Track remaining hints
        
        this.startTime = Date.now();
        this.elapsedTime = 0;
        this.isPaused = false;
    }

    selectCell(row, col) {
        if (this.isProcessing || this.gameOver) return;
        
        // Validate coordinates
        if (!this.board.isValidPosition(row, col)) return;

        if (!this.selectedCell) {
            this.selectedCell = { row, col };
            return true;
        }

        // Same cell clicked - deselect
        if (this.selectedCell.row === row && this.selectedCell.col === col) {
            this.selectedCell = null;
            return true;
        }

        // Try to swap
        if (this.board.canSwap(this.selectedCell.row, this.selectedCell.col, row, col)) {
            this.attemptSwap(this.selectedCell.row, this.selectedCell.col, row, col);
            this.selectedCell = null;
            return true;
        }

        // Select new cell
        this.selectedCell = { row, col };
        return true;
    }

    async attemptSwap(row1, col1, row2, col2) {
        this.isProcessing = true;

        // Perform swap
        this.board.swap(row1, col1, row2, col2);

        // Check for matches
        const matches = this.board.findMatches();

        if (matches.length > 0) {
            // Valid move
            this.moves--;
            await this.processMatches();
        } else {
            // Invalid move - swap back
            this.board.swap(row1, col1, row2, col2);
        }

        this.isProcessing = false;
        this.checkGameState();
    }

    async processMatches() {
        this.combo = 0;

        while (true) {
            const matches = this.board.findMatches();
            
            if (matches.length === 0) break;

            this.combo++;
            const removedCount = this.board.removeMatches(matches);
            this.addScore(removedCount, this.combo);
            this.totalMatches += removedCount;

            await this.sleep(300);

            // Apply gravity
            while (this.board.applyGravity()) {
                await this.sleep(200);
            }

            // Fill empty spaces
            this.board.fillEmpty();
            await this.sleep(200);
        }

        // Check if board is still playable
        if (!this.board.hasValidMoves() && this.moves > 0) {
            this.board.shuffle();
        }
    }

    addScore(candiesRemoved, combo) {
        const basePoints = candiesRemoved * 10;
        const multiplier = COMBO_MULTIPLIER[Math.min(combo, 5)] || 1;
        const points = Math.floor(basePoints * multiplier);
        this.score += points;
    }

    checkGameState() {
        if (this.score >= this.targetScore) {
            this.gameWon = true;
            this.gameOver = true;
        } else if (this.moves <= 0) {
            this.gameWon = false;
            this.gameOver = true;
        }
    }

    useHint() {
        // Check if hints are available
        if (this.hintsRemaining <= 0) {
            return null;
        }
        
        // Decrement hints
        this.hintsRemaining--;
        
        const hint = this.board.findHint();
        return hint;
    }

    updateTime() {
        if (!this.isPaused && !this.gameOver) {
            this.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
        }
    }

    getFormattedTime() {
        const minutes = Math.floor(this.elapsedTime / 60);
        const seconds = this.elapsedTime % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
        this.startTime = Date.now() - (this.elapsedTime * 1000);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    toJSON() {
        return {
            difficulty: this.difficulty,
            board: this.board.toJSON(),
            score: this.score,
            moves: this.moves,
            elapsedTime: this.elapsedTime,
            totalMatches: this.totalMatches,
            hintsRemaining: this.hintsRemaining
        };
    }

    static fromJSON(data) {
        // Validate data structure
        if (!data || !data.difficulty || !data.board) {
            throw new Error('Invalid game save data');
        }
        
        const game = new Game(data.difficulty);
        game.board = Board.fromJSON(data.board);
        game.score = data.score || 0;
        game.moves = data.moves || 0;
        game.elapsedTime = data.elapsedTime || 0;
        game.totalMatches = data.totalMatches || 0;
        game.hintsRemaining = data.hintsRemaining !== undefined ? data.hintsRemaining : 3;
        game.startTime = Date.now() - (game.elapsedTime * 1000);
        return game;
    }
}