export class Storage {
    static SAVE_KEY = 'candyCrushSave';
    static SCORES_KEY = 'candyCrushScores';

    static saveGame(game) {
        try {
            const saveData = game.toJSON();
            localStorage.setItem(this.SAVE_KEY, JSON.stringify(saveData));
            return true;
        } catch (error) {
            console.error('Failed to save game:', error);
            return false;
        }
    }

    static loadGame() {
        try {
            const saveData = localStorage.getItem(this.SAVE_KEY);
            if (saveData) {
                return JSON.parse(saveData);
            }
            return null;
        } catch (error) {
            console.error('Failed to load game:', error);
            return null;
        }
    }

    static deleteSave() {
        localStorage.removeItem(this.SAVE_KEY);
    }

    static hasSavedGame() {
        return localStorage.getItem(this.SAVE_KEY) !== null;
    }

    static saveScore(score, difficulty, time) {
        try {
            const scores = this.getScores();
            
            scores.push({
                score,
                difficulty,
                time,
                date: new Date().toISOString()
            });

            // Sort by score descending
            scores.sort((a, b) => b.score - a.score);

            // Keep only top 10
            const top10 = scores.slice(0, 10);

            localStorage.setItem(this.SCORES_KEY, JSON.stringify(top10));
            return true;
        } catch (error) {
            console.error('Failed to save score:', error);
            return false;
        }
    }

    static getScores() {
        try {
            const scores = localStorage.getItem(this.SCORES_KEY);
            return scores ? JSON.parse(scores) : [];
        } catch (error) {
            console.error('Failed to load scores:', error);
            return [];
        }
    }

    static clearScores() {
        localStorage.removeItem(this.SCORES_KEY);
    }
}