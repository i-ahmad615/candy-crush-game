import { CELL_SIZE, CELL_PADDING, COLORS } from './constants.js';

export class UI {
    constructor(canvas, game) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.game = game;
        
        this.setupCanvas();
        this.hintCells = null;
        this.hintTimeout = null;
        this.comboTimeout = null; // Add this to track combo timeout
    }

    setupCanvas() {
        const size = this.game.board.size;
        const canvasSize = size * CELL_SIZE;
        
        this.canvas.width = canvasSize;
        this.canvas.height = canvasSize;
        
        // Set canvas style for retina displays
        this.canvas.style.width = canvasSize + 'px';
        this.canvas.style.height = canvasSize + 'px';
    }

    draw() {
        this.clear();
        this.drawGrid();
        this.drawCandies();
        this.drawSelected();
        this.drawHint();
    }

    clear() {
        this.ctx.fillStyle = COLORS.BACKGROUND;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGrid() {
        this.ctx.strokeStyle = COLORS.GRID_LINE;
        this.ctx.lineWidth = 1;

        const size = this.game.board.size;

        for (let i = 0; i <= size; i++) {
            // Vertical lines
            this.ctx.beginPath();
            this.ctx.moveTo(i * CELL_SIZE, 0);
            this.ctx.lineTo(i * CELL_SIZE, size * CELL_SIZE);
            this.ctx.stroke();

            // Horizontal lines
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * CELL_SIZE);
            this.ctx.lineTo(size * CELL_SIZE, i * CELL_SIZE);
            this.ctx.stroke();
        }
    }

    drawCandies() {
        const size = this.game.board.size;

        for (let row = 0; row < size; row++) {
            for (let col = 0; col < size; col++) {
                const candy = this.game.board.getCandy(row, col);
                if (candy && candy.type) {
                    this.drawCandy(candy, row, col);
                }
            }
        }
    }

    drawCandy(candy, row, col) {
        const x = col * CELL_SIZE + CELL_SIZE / 2;
        const y = row * CELL_SIZE + CELL_SIZE / 2;

        this.ctx.font = `${CELL_SIZE - CELL_PADDING * 2}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        // Draw special candy background if applicable
        if (candy.isSpecial()) {
            this.ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(x, y, CELL_SIZE / 2 - CELL_PADDING, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Draw candy emoji
        this.ctx.fillText(candy.type, x, y);
    }

    drawSelected() {
        if (!this.game.selectedCell) return;

        const { row, col } = this.game.selectedCell;
        const x = col * CELL_SIZE;
        const y = row * CELL_SIZE;

        this.ctx.strokeStyle = COLORS.SELECTED;
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);

        // Add glow effect
        this.ctx.shadowColor = COLORS.SELECTED;
        this.ctx.shadowBlur = 10;
        this.ctx.strokeRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
        this.ctx.shadowBlur = 0;
    }

    drawHint() {
        if (!this.hintCells) return;

        this.hintCells.forEach(cell => {
            const x = cell.col * CELL_SIZE;
            const y = cell.row * CELL_SIZE;

            this.ctx.strokeStyle = COLORS.HIGHLIGHT;
            this.ctx.lineWidth = 3;
            this.ctx.setLineDash([5, 5]);
            this.ctx.strokeRect(x + 3, y + 3, CELL_SIZE - 6, CELL_SIZE - 6);
            this.ctx.setLineDash([]);
        });
    }

    showHint() {
        this.hintCells = this.game.useHint();
        
        if (!this.hintCells) {
            alert('❌ No hints available!');
            return;
        }
        
        if (this.hintTimeout) {
            clearTimeout(this.hintTimeout);
        }

        this.hintTimeout = setTimeout(() => {
            this.hintCells = null;
            this.draw();
        }, 3000);
    }

    showCombo(combo) {
        const comboDisplay = document.getElementById('comboDisplay');
        
        if (combo > 1) {
            // Clear any existing timeout to prevent overlapping
            if (this.comboTimeout) {
                clearTimeout(this.comboTimeout);
            }

            // Remove the class first to reset animation
            comboDisplay.classList.remove('show');
            
            // Force reflow to restart CSS animation
            void comboDisplay.offsetWidth;
            
            // Update text
            comboDisplay.textContent = `COMBO x${combo}! 🔥`;
            
            // Add class to trigger animation
            comboDisplay.classList.add('show');

            // Auto-hide after 1.5 seconds
            this.comboTimeout = setTimeout(() => {
                comboDisplay.classList.remove('show');
            }, 1500);
        }
    }

    getCellFromCoordinates(x, y) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        const canvasX = (x - rect.left) * scaleX;
        const canvasY = (y - rect.top) * scaleY;

        const col = Math.floor(canvasX / CELL_SIZE);
        const row = Math.floor(canvasY / CELL_SIZE);

        const size = this.game.board.size;
        
        if (row >= 0 && row < size && col >= 0 && col < size) {
            return { row, col };
        }

        return null;
    }

    updateStats() {
        document.getElementById('score').textContent = this.game.score;
        document.getElementById('moves').textContent = this.game.moves;
        document.getElementById('hints').textContent = this.game.hintsRemaining;
        document.getElementById('time').textContent = this.game.getFormattedTime();
    }

    cleanup() {
        // Clean up any active timeouts
        if (this.hintTimeout) {
            clearTimeout(this.hintTimeout);
            this.hintTimeout = null;
        }
        
        if (this.comboTimeout) {
            clearTimeout(this.comboTimeout);
            this.comboTimeout = null;
        }
    }
}