// Input Handler

export class InputHandler {
    constructor(canvas, game, ui) {
        this.canvas = canvas;
        this.game = game;
        this.ui = ui;
        
        this.isDragging = false;
        this.startCell = null;
        
        // Bind methods to preserve 'this' context and enable removal
        this.boundHandleClick = (e) => this.handleClick(e);
        this.boundHandleMouseDown = (e) => this.handleMouseDown(e);
        this.boundHandleMouseMove = (e) => this.handleMouseMove(e);
        this.boundHandleMouseUp = (e) => this.handleMouseUp(e);
        this.boundHandleTouchStart = (e) => this.handleTouchStart(e);
        this.boundHandleTouchMove = (e) => this.handleTouchMove(e);
        this.boundHandleTouchEnd = (e) => this.handleTouchEnd(e);
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('click', this.boundHandleClick);
        this.canvas.addEventListener('mousedown', this.boundHandleMouseDown);
        this.canvas.addEventListener('mousemove', this.boundHandleMouseMove);
        this.canvas.addEventListener('mouseup', this.boundHandleMouseUp);
        
        // Touch events
        this.canvas.addEventListener('touchstart', this.boundHandleTouchStart, { passive: false });
        this.canvas.addEventListener('touchmove', this.boundHandleTouchMove, { passive: false });
        this.canvas.addEventListener('touchend', this.boundHandleTouchEnd, { passive: false });
    }

    handleClick(event) {
        if (this.game.isPaused || this.game.gameOver || this.game.isProcessing) return;

        const cell = this.ui.getCellFromCoordinates(event.clientX, event.clientY);
        
        if (cell && cell.row !== undefined && cell.col !== undefined) {
            this.game.selectCell(cell.row, cell.col);
            this.ui.draw();
        }
    }

    handleMouseDown(event) {
        if (this.game.isPaused || this.game.gameOver || this.game.isProcessing) return;

        const cell = this.ui.getCellFromCoordinates(event.clientX, event.clientY);
        
        if (cell) {
            this.isDragging = true;
            this.startCell = cell;
        }
    }

    handleMouseMove(event) {
        if (!this.isDragging || !this.startCell) return;
        if (this.game.isPaused || this.game.gameOver || this.game.isProcessing) return;

        const cell = this.ui.getCellFromCoordinates(event.clientX, event.clientY);
        
        if (cell && this.isAdjacentCell(this.startCell, cell)) {
            this.game.selectCell(this.startCell.row, this.startCell.col);
            this.game.selectCell(cell.row, cell.col);
            this.ui.draw();
            
            this.isDragging = false;
            this.startCell = null;
        }
    }

    handleMouseUp(event) {
        this.isDragging = false;
        this.startCell = null;
    }

    handleTouchStart(event) {
        event.preventDefault();
        
        if (this.game.isPaused || this.game.gameOver || this.game.isProcessing) return;

        const touch = event.touches[0];
        const cell = this.ui.getCellFromCoordinates(touch.clientX, touch.clientY);
        
        if (cell) {
            this.isDragging = true;
            this.startCell = cell;
            this.game.selectCell(cell.row, cell.col);
            this.ui.draw();
        }
    }

    handleTouchMove(event) {
        event.preventDefault();
        
        if (!this.isDragging || !this.startCell) return;
        if (this.game.isPaused || this.game.gameOver || this.game.isProcessing) return;

        const touch = event.touches[0];
        const cell = this.ui.getCellFromCoordinates(touch.clientX, touch.clientY);
        
        if (cell && this.isAdjacentCell(this.startCell, cell)) {
            this.game.selectCell(cell.row, cell.col);
            this.ui.draw();
            
            this.isDragging = false;
            this.startCell = null;
        }
    }

    handleTouchEnd(event) {
        event.preventDefault();
        this.isDragging = false;
        this.startCell = null;
    }

    isAdjacentCell(cell1, cell2) {
        if (!cell1 || !cell2) return false;
        
        const rowDiff = Math.abs(cell1.row - cell2.row);
        const colDiff = Math.abs(cell1.col - cell2.col);
        
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }

    destroy() {
        // Clean up event listeners properly using bound methods
        this.canvas.removeEventListener('click', this.boundHandleClick);
        this.canvas.removeEventListener('mousedown', this.boundHandleMouseDown);
        this.canvas.removeEventListener('mousemove', this.boundHandleMouseMove);
        this.canvas.removeEventListener('mouseup', this.boundHandleMouseUp);
        this.canvas.removeEventListener('touchstart', this.boundHandleTouchStart);
        this.canvas.removeEventListener('touchmove', this.boundHandleTouchMove);
        this.canvas.removeEventListener('touchend', this.boundHandleTouchEnd);
    }
}