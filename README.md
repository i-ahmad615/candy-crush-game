# 🍬 Candy Crush Game

A web-based Candy Crush clone built with vanilla JavaScript, HTML5 Canvas, and CSS.

## 🎮 Features

- **Two Difficulty Modes:**
  - Easy Mode (8x8 grid, 6 candy types)
  - Hard Mode (10x10 grid, 8 candy types)

- **Core Gameplay:**
  - Match 3+ candies to score points
  - Combo system with multipliers
  - Gravity and refill mechanics
  - Move counter and timer
  - Target score to win

- **Game Features:**
  - Save/Load game functionality
  - High scores leaderboard
  - Hint system
  - Pause/Resume
  - Responsive design

- **Candies:** 🍭 🍬 🍫 🍩 🍪 🧁 🍦 🍰

## 🚀 How to Play

1. Open `index.html` in your browser
2. Select difficulty mode
3. Click on a candy, then click on an adjacent candy to swap
4. Match 3 or more candies of the same type
5. Reach the target score before running out of moves!

## 🎯 Game Mechanics

- **Matching:** Line up 3+ identical candies horizontally or vertically
- **Combos:** Create chain reactions for bonus points
- **Scoring:**
  - Base: 10 points per candy
  - Combo multipliers: x1.5, x2, x2.5, x3
- **Hint:** Shows a possible move (limited uses)
- **Shuffle:** Automatic when no valid moves remain

## 🛠️ Technical Stack

- **Vanilla JavaScript** (ES6 modules)
- **HTML5 Canvas** for rendering
- **CSS3** for styling and animations
- **LocalStorage** for saves and high scores

## 📁 Project Structure

```
candy-crush-game/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Styles and animations
├── js/
│   ├── constants.js    # Game configuration
│   ├── candy.js        # Candy class
│   ├── board.js        # Board logic and matching
│   ├── game.js         # Game state management
│   ├── ui.js           # Canvas rendering
│   ├── input.js        # Input handling
│   ├── storage.js      # Save/load functionality
│   └── main.js         # Main game controller
└── README.md
```

## 🎨 Customization

Edit `js/constants.js` to customize:
- Candy emojis
- Grid sizes
- Scoring system
- Color scheme
- Animation speeds

## 📱 Deployment

### GitHub Pages (Free Hosting)

1. Create a GitHub repository
2. Push all files
3. Go to Settings → Pages
4. Select `main` branch
5. Your game will be live at `https://username.github.io/repo-name`

## 🎓 Future Enhancements

- Special candies (striped, bomb, rainbow)
- Power-ups system
- Sound effects and music
- Level progression
- Achievements
- Animations and particle effects
- Mobile touch controls improvements

## 🤝 Contributing

Feel free to fork and improve! Suggestions and pull requests are welcome.

---

**Enjoy the game! 🍬✨**