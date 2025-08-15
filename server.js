const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 3081;
const JWT_SECRET = 'your-secret-key'; 

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Connect to MongoDB
mongoose.connect('mongodb+srv://harsatta121:l1eJpNIOUPNLM8Ft@cluster097.sar7mjw.mongodb.net/?retryWrites=true&w=majority&appName=Cluster097', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000, // Add timeout setting
    socketTimeoutMS: 45000, // Add socket timeout
    family: 4 // Use IPv4, skip trying IPv6
}).then(() => {
    console.log('Connected to MongoDB');
}).catch(err => {
    console.error('MongoDB connection error:', err);
});

// Game Schema
const gameSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    imageUrl: { type: String, required: true },
    category: { type: String, required: true },
    minCoins: { type: Number, default: 0 }
});

const Game = mongoose.model('Game', gameSchema);

// Routes
// Get all games
app.get('/api/games', async (req, res) => {
    try {
        const games = await Game.find();
        res.json(games);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Add a new game (admin only for now, you can add authentication later)
app.post('/api/games', async (req, res) => {
    try {
        const { name, description, imageUrl, category, minCoins } = req.body;
        
        const newGame = new Game({
            name,
            description,
            imageUrl,
            category,
            minCoins: minCoins || 0
        });
        
        await newGame.save();
        
        res.status(201).json({ 
            message: 'Game added successfully',
            game: newGame
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Initialize default games if none exist
const initGames = async () => {
    const count = await Game.countDocuments();
    if (count === 0) {
        const defaultGames = [
            {
                name: 'Snake',
                description: 'Classic arcade game where you control a snake to eat food and grow longer.',
                imageUrl: 'https://via.placeholder.com/300x200?text=Snake+Game',
                category: 'Arcade',
                minCoins: 0
            },
            {
                name: 'Tetris',
                description: 'Arrange falling blocks to create complete lines and score points.',
                imageUrl: 'https://via.placeholder.com/300x200?text=Tetris',
                category: 'Puzzle',
                minCoins: 0
            },
            {
                name: 'Memory',
                description: 'Test your memory by matching pairs of cards.',
                imageUrl: 'https://via.placeholder.com/300x200?text=Memory+Game',
                category: 'Puzzle',
                minCoins: 0
            },
            {
                name: 'Puzzle',
                description: 'Solve challenging puzzles and train your brain.',
                imageUrl: 'https://via.placeholder.com/300x200?text=Puzzle',
                category: 'Puzzle',
                minCoins: 0
            }
        ];
        
        await Game.insertMany(defaultGames);
        console.log('Default games initialized');
    }
};

initGames();

// User Schema
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    coins: { type: Number, default: 1000 },
    games: [{ 
        name: String, 
        highScore: Number,
        played: Number
    }]
});

const User = mongoose.model('User', userSchema);

// Routes
// Register
app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Check if user exists
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ message: 'Username already exists' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create new user
        const newUser = new User({
            username,
            password: hashedPassword,
            coins: 1000
        });
        
        await newUser.save();
        
        // Generate token
        const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: '1d' });
        
        res.status(201).json({ 
            message: 'User registered successfully',
            token,
            user: {
                id: newUser._id,
                username: newUser.username,
                coins: newUser.coins
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Find user
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        
        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        
        // Generate token
        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1d' });
        
        res.json({ 
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                coins: user.coins
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Auth middleware
const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization').replace('Bearer ', '');
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findOne({ _id: decoded.id });
        
        if (!user) {
            throw new Error();
        }
        
        req.token = token;
        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Please authenticate' });
    }
};

// Get user profile
app.get('/api/profile', auth, async (req, res) => {
    res.json({
        user: {
            id: req.user._id,
            username: req.user.username,
            coins: req.user.coins,
            games: req.user.games
        }
    });
});

// Update coins
app.post('/api/update-coins', auth, async (req, res) => {
    try {
        const { coins, gameName, score } = req.body;
        
        // Update user coins
        req.user.coins += coins;
        
        // Update game stats if provided
        if (gameName) {
            const gameIndex = req.user.games.findIndex(game => game.name === gameName);
            
            if (gameIndex > -1) {
                // Game exists, update stats
                if (score > req.user.games[gameIndex].highScore) {
                    req.user.games[gameIndex].highScore = score;
                }
                req.user.games[gameIndex].played += 1;
            } else {
                // New game, add to array
                req.user.games.push({
                    name: gameName,
                    highScore: score || 0,
                    played: 1
                });
            }
        }
        
        await req.user.save();
        
        res.json({
            message: 'Coins updated successfully',
            coins: req.user.coins
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});