const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const app = express();

app.use(cors());
app.use(express.json());

const SECRET = "supersecretkey";

// DB Connection
const db = mysql.createConnection({
	host: 'localhost',
	user: 'root',
	password: 'Aeiou@123',
	database: 'leads'
});

// Middleware for token verification
function authenticateToken(req, res, next) {
	const authHeader = req.headers['authorization'];
	const token = authHeader && authHeader.split(' ')[1];

	if (!token) return res.sendStatus(401);
		jwt.verify(token, SECRET, (err, user) => {
			if (err) return res.sendStatus(403);
				req.user = user;
				next();
		});
}

// User Registration (One-time to create admin)
app.post('/register', async (req, res) => {
	const { username, password } = req.body;
	const hashed = await bcrypt.hash(password, 10);
	db.query("INSERT INTO users (user_name, password) VALUES (?, ?)",[username, hashed], (err) => {
		if (err) return res.status(500).json(err);
		res.json({ message: 'User registered' });
	});
});

// Login
app.post('/login', (req, res) => {
	const { username, password } = req.body;
	db.query("SELECT * FROM users WHERE user_name = ?", [username], async (err,results) => {
	
	if (err || results.length === 0) return res.status(401).json({ message:'Invalid credentials' });
		const user = results[0];
		if (await bcrypt.compare(password, user.password)) {
			const token = jwt.sign({ username }, SECRET, { expiresIn: '1h' });
			res.json({ token });
		} else {
			res.status(401).json({ message: 'Invalid credentials' });
		}
	});
});

// Add Lead
app.post('/leads', authenticateToken, (req, res) => {
	const data = req.body;
	db.query("INSERT INTO leads_data SET ?", data, (err, result) => {
		if (err) return res.status(500).json(err);
		res.json({ id: result.insertId, ...data });
	});
});

// Get Leads
app.get('/leads', authenticateToken, (req, res) => {
	db.query("SELECT * FROM leads_data", (err, results) => {
		if (err) return res.status(500).json(err);
			res.json(results);
		});
});

// Export Leads
app.get('/leads/export', authenticateToken, (req, res) => {
	db.query("SELECT * FROM leads_data", (err, results) => {
		if (err) return res.status(500).json(err);
		res.setHeader('Content-disposition', 'attachment; filename=leads.json');
		res.setHeader('Content-type', 'application/json');
		res.write(JSON.stringify(results, null, 2));
		res.end();
	});
});



app.get('/test', async(req, res) => {
	res.send('Route Work!');
});


app.listen(5001, () => console.log('Server running on http://localhost:5001'));
