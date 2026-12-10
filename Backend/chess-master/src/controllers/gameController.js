const Game = require("../models/Game");
const GameMove = require("../models/GameMove");
const User = require("../models/User");
const Rating = require("../models/Rating");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { updateRatings } = require("../utils/rating");

async function saveGame(req, res) {
    try {
        const {
            gameId,
            playerColor,
            timeMode,
            timeControl,
            increment,
            totalMoves,
            moves
        } = req.body;

        let { whiteUser, blackUser, whitePlayer, blackPlayer, winner } = req.body;

        if (req.session.user && !whiteUser && !blackUser) {
            if (playerColor === "w") whiteUser = req.session.user.id;
            else if (playerColor === "b") blackUser = req.session.user.id;
        }

        if (gameId) {
            const existing = await Game.findOne({ gameId });

            if (existing) {
                return res.status(200).json({
                    success: true,
                    game: existing
                });
            }
        }

        const game = await Game.create({
            gameId: gameId || null,
            whiteUser: whiteUser || undefined,
            blackUser: blackUser || undefined,
            whitePlayer,
            blackPlayer,
            winner,
            timeMode,
            timeControl,
            increment,
            totalMoves
        });

        await GameMove.create({
            game: game._id,
            moves: Array.isArray(moves) ? moves : []
        });

        if (whiteUser && blackUser && String(whiteUser) !== String(blackUser)) {
            try {
                await updateRatings(whiteUser, blackUser, winner, timeMode);

                if (req.session.user) {
                    const currentRating = await Rating.findOne({
                        user: req.session.user.id
                    });

                    if (currentRating) {
                        req.session.user.rapidRating = currentRating.rapidRating;
                        req.session.user.blitzRating = currentRating.blitzRating;
                        req.session.user.bulletRating = currentRating.bulletRating;
                    }
                }
            } catch (ratingErr) {
                console.error("Error updating ratings:", ratingErr);
            }
        }

        res.status(201).json({
            success: true,
            game
        });

    } catch (error) {
        console.error("Error saving game:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
}

async function getRecentGames(req, res) {
    try {
        const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
        const games = await Game.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        res.json({ success: true, games });
    } catch (error) {
        console.error("Error loading games:", error);
        res.status(500).json({ success: false, message: "Failed to load games" });
    }
}

async function getReplay(req, res) {
    try {
        const game = await Game.findById(req.params.id).lean();

        if (!game) {
            return res.status(404).json({ success: false, message: "Game not found" });
        }

        const gameMoves = await GameMove.findOne({
            game: game._id
        }).lean();

        game.moves = gameMoves ? gameMoves.moves : [];

        res.json({ success: true, game });

    } catch (error) {
        console.error("Error loading replay:", error);
        res.status(404).json({ success: false, message: "Game not found" });
    }
}

// ── LEADERBOARD (top N + current user's position) ──────────────
async function getLeaderboard(req, res) {
    try {
        const allowed = ["rapid", "blitz", "bullet"];
        const mode = allowed.includes(req.query.mode) ? req.query.mode : "rapid";
        const limit = Math.min(parseInt(req.query.limit, 10) || 10, 100);

        const ratingField = `${mode}Rating`;
        const peakField   = `${mode}Peak`;
        const gamesField  = `${mode}Games`;
        const winsField   = `${mode}Wins`;
        const lossesField = `${mode}Losses`;
        const drawsField  = `${mode}Draws`;

        const basePipeline = [
            {
                $lookup: {
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "userData",
                },
            },
            { $unwind: "$userData" },
            {
                $lookup: {
                    from: "statistics",
                    localField: "user",
                    foreignField: "user",
                    as: "stats",
                },
            },
            { $unwind: { path: "$stats", preserveNullAndEmptyArrays: true } },
            // Only include players who have actually played this mode
            { $match: { [`stats.${gamesField}`]: { $gt: 0 } } },
        ];

        const projectShape = {
            _id: 0,
            userId:       "$user",
            username:     "$userData.username",
            country:      "$userData.country",
            profileImage: "$userData.profileImage",
            rating:       `$${ratingField}`,
            peak:         `$${peakField}`,
            games:        `$stats.${gamesField}`,
            wins:         `$stats.${winsField}`,
            losses:       `$stats.${lossesField}`,
            draws:        `$stats.${drawsField}`,
        };

        // Top N
        const rows = await Rating.aggregate([
            ...basePipeline,
            { $sort: { [ratingField]: -1 } },
            { $limit: limit },
            { $project: projectShape },
        ]);

        const leaderboard = rows.map((r, i) => ({
            ...r,
            rank: i + 1,
            winRate: r.games ? Math.round((r.wins / r.games) * 100) : 0,
        }));

        // ── Current user's position ──
        let me = null;
        
        // Check session first, then JWT token
        let sessionId = req.session && req.session.user && req.session.user.id;
        
        if (!sessionId) {
            const authHeader = req.headers.authorization;
            if (authHeader && authHeader.startsWith("Bearer ")) {
                try {
                    const decoded = jwt.verify(
                        authHeader.slice(7), 
                        process.env.JWT_SECRET || "chessmasterjwtsecret"
                    );
                    sessionId = decoded.id;
                } catch (err) {
                    // Invalid token, ignore
                }
            }
        }

        if (sessionId && mongoose.isValidObjectId(sessionId)) {
            const userId = new mongoose.Types.ObjectId(String(sessionId));

            const mineArr = await Rating.aggregate([
                ...basePipeline,
                { $match: { user: userId } },
                { $project: projectShape },
                { $limit: 1 },
            ]);

            if (mineArr.length > 0) {
                const u = mineArr[0];
                const higher = await Rating.aggregate([
                    ...basePipeline,
                    { $match: { [ratingField]: { $gt: u.rating } } },
                    { $count: "c" },
                ]);

                me = {
                    ...u,
                    rank: (higher[0] && higher[0].c ? higher[0].c : 0) + 1,
                    winRate: u.games ? Math.round((u.wins / u.games) * 100) : 0,
                };
            }
        }

        res.json({ success: true, mode, leaderboard, me });
    } catch (err) {
        console.error("Leaderboard error:", err);
        res.status(500).json({ success: false, message: "Failed to load leaderboard." });
    }
}

module.exports = {
    saveGame,
    getRecentGames,
    getReplay,
    getLeaderboard,
};