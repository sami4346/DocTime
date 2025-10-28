
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/doctime';
mongoose.connect(mongoUri, {
	useNewUrlParser: true,
	useUnifiedTopology: true
}).then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Models
const User = require('./models/User');

// Routes
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Get user profile by uid
app.get('/api/users/:uid', async (req, res) => {
	const { uid } = req.params;
	try {
		let user = await User.findOne({ uid });
		if (!user) {
			// return empty object if not found
			return res.status(200).json({});
		}
		res.json(user);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Server error' });
	}
});

// Create or update user profile
app.put('/api/users/:uid', async (req, res) => {
	const { uid } = req.params;
	const data = req.body;

	try {
		const updated = await User.findOneAndUpdate(
			{ uid },
			{ $set: data },
			{ new: true, upsert: true }
		);
		res.json(updated);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Server error' });
	}
});

app.listen(port, () => {
	console.log(`Server listening on port ${port}`);
});
