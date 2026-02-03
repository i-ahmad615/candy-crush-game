// Candy Class

export class Candy {
    constructor(type, row, col) {
        this.type = type;
        this.row = row;
        this.col = col;
        this.matched = false;
        this.falling = false;
        this.y = row; // For animation
        this.special = null; // null, 'striped', 'bomb', 'rainbow'
    }

    equals(other) {
        if (!other) return false;
        return this.type === other.type;
    }

    clone() {
        const candy = new Candy(this.type, this.row, this.col);
        candy.special = this.special;
        return candy;
    }

    isSpecial() {
        return this.special !== null;
    }

    setSpecial(specialType) {
        this.special = specialType;
    }

    toString() {
        return this.type;
    }
}