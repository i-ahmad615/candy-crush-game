import { Candy } from './candy.js';
import { CANDIES } from './constants.js';

export class Board {
    constructor(size, candyTypes) {
        this.size = size;
        this.candyTypes = candyTypes;
        this.grid = [];
        this.initialize();
    }

    initialize() {
        // Create grid
        for (let row = 0; row < this.size; row++) {
            this.grid[row] = [];
            for (let col = 0; col < this.size; col++) {
                this.grid[row][col] = this.createRandomCandy(row, col);
            }
        }

        // Ensure no initial matches
        this.removeInitialMatches();
    }

    createRandomCandy(row, col) {
        const availableCandies = CANDIES.slice(0, this.candyTypes);
        const randomType = availableCandies[Math.floor(Math.random() * availableCandies.length)];
        return new Candy(randomType, row, col);
    }

    removeInitialMatches() {
        let hasMatches = true;
        while (hasMatches) {
            hasMatches = false;
            for (let row = 0; row < this.size; row++) {
                for (let col = 0; col < this.size; col++) {
                    if (this.wouldCreateMatch(row, col, this.grid[row][col].type)) {
                        this.grid[row][col] = this.createRandomCandy(row, col);
                        hasMatches = true;
                    }
                }
            }
        }
    }

    wouldCreateMatch(row, col, type) {
        // Check horizontal
        let count = 1;
        // Left
        for (let c = col - 1; c >= 0 && this.grid[row][c].type === type; c--) {
            count++;
        }
        // Right
        for (let c = col + 1; c < this.size && this.grid[row][c].type === type; c++) {
            count++;
        }
        if (count >= 3) return true;

        // Check vertical
        count = 1;
        // Up
        for (let r = row - 1; r >= 0 && this.grid[r][col].type === type; r--) {
            count++;
        }
        // Down
        for (let r = row + 1; r < this.size && this.grid[r][col].type === type; r++) {
            count++;
        }
        if (count >= 3) return true;

        return false;
    }

    isValidPosition(row, col) {
        return row >= 0 && row < this.size && col >= 0 && col < this.size;
    }

    swap(row1, col1, row2, col2) {
        const temp = this.grid[row1][col1];
        this.grid[row1][col1] = this.grid[row2][col2];
        this.grid[row2][col2] = temp;

        // Update positions
        this.grid[row1][col1].row = row1;
        this.grid[row1][col1].col = col1;
        this.grid[row2][col2].row = row2;
        this.grid[row2][col2].col = col2;
    }

    canSwap(row1, col1, row2, col2) {
        // Validate positions first
        if (!this.isValidPosition(row1, col1) || !this.isValidPosition(row2, col2)) {
            return false;
        }
        
        // Check if adjacent
        const rowDiff = Math.abs(row1 - row2);
        const colDiff = Math.abs(col1 - col2);
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }

    findMatches() {
        const matches = [];

        // Find horizontal matches
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size - 2; col++) {
                const candy = this.grid[row][col];
                let matchLength = 1;

                for (let c = col + 1; c < this.size && this.grid[row][c].equals(candy); c++) {
                    matchLength++;
                }

                if (matchLength >= 3) {
                    const match = [];
                    for (let c = col; c < col + matchLength; c++) {
                        match.push({ row, col: c });
                    }
                    matches.push({ cells: match, length: matchLength, type: 'horizontal' });
                    col += matchLength - 1;
                }
            }
        }

        // Find vertical matches
        for (let col = 0; col < this.size; col++) {
            for (let row = 0; row < this.size - 2; row++) {
                const candy = this.grid[row][col];
                let matchLength = 1;

                for (let r = row + 1; r < this.size && this.grid[r][col].equals(candy); r++) {
                    matchLength++;
                }

                if (matchLength >= 3) {
                    const match = [];
                    for (let r = row; r < row + matchLength; r++) {
                        match.push({ row: r, col });
                    }
                    matches.push({ cells: match, length: matchLength, type: 'vertical' });
                    row += matchLength - 1;
                }
            }
        }

        return matches;
    }

    removeMatches(matches) {
        const removedCells = new Set();
        
        matches.forEach(match => {
            match.cells.forEach(cell => {
                const key = `${cell.row},${cell.col}`;
                removedCells.add(key);
                this.grid[cell.row][cell.col] = null;
            });
        });

        return removedCells.size;
    }

    applyGravity() {
        let moved = false;

        for (let col = 0; col < this.size; col++) {
            let emptyRow = this.size - 1;

            for (let row = this.size - 1; row >= 0; row--) {
                if (this.grid[row][col] !== null) {
                    if (row !== emptyRow) {
                        this.grid[emptyRow][col] = this.grid[row][col];
                        this.grid[emptyRow][col].row = emptyRow;
                        this.grid[row][col] = null;
                        moved = true;
                    }
                    emptyRow--;
                }
            }
        }

        return moved;
    }

    fillEmpty() {
        let filled = false;

        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.grid[row][col] === null) {
                    this.grid[row][col] = this.createRandomCandy(row, col);
                    filled = true;
                }
            }
        }

        return filled;
    }

    hasValidMoves() {
        // Check if any swap would create a match
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                // Try swapping right
                if (col < this.size - 1) {
                    this.swap(row, col, row, col + 1);
                    if (this.findMatches().length > 0) {
                        this.swap(row, col, row, col + 1); // Swap back
                        return true;
                    }
                    this.swap(row, col, row, col + 1); // Swap back
                }

                // Try swapping down
                if (row < this.size - 1) {
                    this.swap(row, col, row + 1, col);
                    if (this.findMatches().length > 0) {
                        this.swap(row, col, row + 1, col); // Swap back
                        return true;
                    }
                    this.swap(row, col, row + 1, col); // Swap back
                }
            }
        }

        return false;
    }

    shuffle() {
        const candies = [];
        
        // Collect all candies
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                candies.push(this.grid[row][col].type);
            }
        }

        // Shuffle array
        for (let i = candies.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [candies[i], candies[j]] = [candies[j], candies[i]];
        }

        // Place back
        let index = 0;
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                this.grid[row][col].type = candies[index++];
            }
        }

        this.removeInitialMatches();
    }

    findHint() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                // Try swapping right
                if (col < this.size - 1) {
                    this.swap(row, col, row, col + 1);
                    if (this.findMatches().length > 0) {
                        this.swap(row, col, row, col + 1);
                        return [{ row, col }, { row, col: col + 1 }];
                    }
                    this.swap(row, col, row, col + 1);
                }

                // Try swapping down
                if (row < this.size - 1) {
                    this.swap(row, col, row + 1, col);
                    if (this.findMatches().length > 0) {
                        this.swap(row, col, row + 1, col);
                        return [{ row, col }, { row: row + 1, col }];
                    }
                    this.swap(row, col, row + 1, col);
                }
            }
        }

        return null;
    }

    getCandy(row, col) {
        if (!this.isValidPosition(row, col)) return null;
        return this.grid[row][col];
    }

    toJSON() {
        return {
            size: this.size,
            candyTypes: this.candyTypes,
            grid: this.grid.map(row => 
                row.map(candy => ({
                    type: candy.type,
                    row: candy.row,
                    col: candy.col,
                    special: candy.special
                }))
            )
        };
    }

    static fromJSON(data) {
        // Add validation for data integrity
        if (!data || !data.size || !data.candyTypes || !data.grid) {
            throw new Error('Invalid board data');
        }
        
        const board = new Board(data.size, data.candyTypes);
        board.grid = data.grid.map(row =>
            row.map(candyData => {
                if (!candyData || !candyData.type) {
                    throw new Error('Invalid candy data');
                }
                const candy = new Candy(candyData.type, candyData.row, candyData.col);
                candy.special = candyData.special || null;
                return candy;
            })
        );
        return board;
    }
}