// const express = require("express");
// const { saveGame, getRecentGames, getReplay, getLeaderboard } = require("../controllers/gameController");
// const { isAuthenticated } = require("../middleware/authMiddleware");

// const router = express.Router();

// router.post("/api/games", isAuthenticated, saveGame);
// router.get("/api/games", getRecentGames);
// router.get("/api/games/:id", isAuthenticated, getReplay);
// router.get("/api/leaderboard", getLeaderboard);

// module.exports = router;


const express = require("express");
const {
  saveGame,
  getRecentGames,
  getReplay,
  getLeaderboard,
} = require("../controllers/gameController");
const { isAuthenticated } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/api/games", isAuthenticated, saveGame);
router.get("/api/games", getRecentGames);
router.get("/api/games/:id", isAuthenticated, getReplay);

// Public leaderboard — top N + current user's rank (if logged in)
router.get("/api/leaderboard", getLeaderboard);

module.exports = router;