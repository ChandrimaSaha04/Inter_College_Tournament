require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db/connection');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error('JWT_SECRET is missing');
  process.exit(1);
}

const allowedOrigins = [
  'https://inter-college-tournament.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/inter-college-tournament.*\.vercel\.app$/.test(origin)
      ) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api', (req, res, next) => { next(); });
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err); else resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err); else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err); else resolve(rows);
    });
  });
}

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.sendStatus(403);
  next();
};

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, mobile, role, college_name, password } = req.body;
    if (!name || !email || !role || !password) return res.status(400).json({ error: 'Missing required fields' });
    const existing = await get('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    const result = await run(
      'INSERT INTO users (name, email, mobile, role, college_name, password, is_verified) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [name, email, mobile || null, role, college_name || null, hash]
    );
    res.status(201).json({ message: 'Account created successfully', userId: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name, college_name: user.college_name }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, college_name: user.college_name, is_verified: user.is_verified } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const user = await get('SELECT id, name, email, mobile, role, college_name, is_verified, photo, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/auth/profile', authenticateToken, upload.single('photo'), async (req, res) => {
  try {
    const { name, mobile, college_name, password } = req.body;
    const updates = [];
    const params = [];
    if (name) { updates.push('name = ?'); params.push(name); }
    if (mobile) { updates.push('mobile = ?'); params.push(mobile); }
    if (college_name) { updates.push('college_name = ?'); params.push(college_name); }
    if (req.file) { updates.push('photo = ?'); params.push('/uploads/' + req.file.filename); }
    if (password) { updates.push('password = ?'); params.push(await bcrypt.hash(password, 10)); }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.user.id);
    await run('UPDATE users SET ' + updates.join(', ') + ' WHERE id = ?', params);
    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/colleges', authenticateToken, async (req, res) => {
  try {
    const colleges = await all('SELECT c.*, u.name as coordinator_name FROM colleges c LEFT JOIN users u ON c.coordinator_id = u.id');
    res.json({ colleges });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/colleges/register', authenticateToken, requireRole('college_coordinator'), upload.single('authorization_document'), async (req, res) => {
  try {
    const { name, code, address, official_email, contact_number } = req.body;
    if (!name || !code) return res.status(400).json({ error: 'College name and code are required' });
    const existing = await get('SELECT id FROM colleges WHERE code = ? OR name = ?', [code, name]);
    if (existing) return res.status(400).json({ error: 'College name or code already exists' });
    const result = await run(
      'INSERT INTO colleges (name, code, address, official_email, contact_number, authorization_document, status, coordinator_id) VALUES (?, ?, ?, ?, ?, ?, "Pending Verification", ?)',
      [name, code, address || null, official_email || null, contact_number || null, req.file ? '/uploads/' + req.file.filename : null, req.user.id]
    );
    res.status(201).json({ message: 'College registered as Pending Verification', collegeId: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/colleges/:id/verify', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { status, rejection_reason } = req.body;
    if (!status || !['Verified', 'Rejected'].includes(status)) return res.status(400).json({ error: 'Valid status required' });
    const college = await get('SELECT id, status FROM colleges WHERE id = ?', [req.params.id]);
    if (!college) return res.status(404).json({ error: 'College not found' });
    if (college.status !== 'Pending Verification') return res.status(400).json({ error: 'College already processed' });
    if (status === 'Rejected' && !rejection_reason) return res.status(400).json({ error: 'Rejection reason required' });
    await run('UPDATE colleges SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'College ' + status.toLowerCase() + ' successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tournaments', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { name, sport, format, start_date, end_date, registration_deadline, venue, max_teams } = req.body;
    if (!name || !sport || !start_date || !end_date) return res.status(400).json({ error: 'Missing required fields' });
    if (new Date(end_date) < new Date(start_date)) return res.status(400).json({ error: 'End date must be after start date' });
    const result = await run(
      'INSERT INTO tournaments (name, sport, format, start_date, end_date, registration_deadline, venue, max_teams, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, sport, format || null, start_date, end_date, registration_deadline || null, venue || null, max_teams || null, req.user.id]
    );
    res.status(201).json({ message: 'Tournament created successfully', tournamentId: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/tournaments', authenticateToken, async (req, res) => {
  try {
    const tournaments = await all('SELECT t.*, u.name as creator_name FROM tournaments t LEFT JOIN users u ON t.created_by = u.id ORDER BY t.created_at DESC');
    res.json({ tournaments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/tournaments/:id', authenticateToken, async (req, res) => {
  try {
    const tournament = await get('SELECT t.*, u.name as creator_name FROM tournaments t LEFT JOIN users u ON t.created_by = u.id WHERE t.id = ?', [req.params.id]);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    res.json({ tournament });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/tournaments/:id', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { name, sport, format, start_date, end_date, registration_deadline, venue, max_teams, status } = req.body;
    const updates = [];
    const params = [];
    if (name) { updates.push('name = ?'); params.push(name); }
    if (sport) { updates.push('sport = ?'); params.push(sport); }
    if (format) { updates.push('format = ?'); params.push(format); }
    if (start_date) { updates.push('start_date = ?'); params.push(start_date); }
    if (end_date) { updates.push('end_date = ?'); params.push(end_date); }
    if (registration_deadline) { updates.push('registration_deadline = ?'); params.push(registration_deadline); }
    if (venue) { updates.push('venue = ?'); params.push(venue); }
    if (max_teams) { updates.push('max_teams = ?'); params.push(max_teams); }
    if (status) { updates.push('status = ?'); params.push(status); }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.params.id);
    await run('UPDATE tournaments SET ' + updates.join(', ') + ' WHERE id = ?', params);
    res.json({ message: 'Tournament updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tournaments/:id/rules', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { min_team_size, max_team_size, eligibility_conditions, match_duration, points_win, points_draw, points_loss, tie_break_rules } = req.body;
    const exists = await get('SELECT id FROM tournament_rules WHERE tournament_id = ?', [req.params.id]);
    if (exists) {
      await run('UPDATE tournament_rules SET min_team_size = ?, max_team_size = ?, eligibility_conditions = ?, match_duration = ?, points_win = ?, points_draw = ?, points_loss = ?, tie_break_rules = ? WHERE tournament_id = ?',
        [min_team_size, max_team_size, eligibility_conditions, match_duration, points_win, points_draw, points_loss, tie_break_rules, req.params.id]);
    } else {
      await run('INSERT INTO tournament_rules (tournament_id, min_team_size, max_team_size, eligibility_conditions, match_duration, points_win, points_draw, points_loss, tie_break_rules) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [req.params.id, min_team_size, max_team_size, eligibility_conditions, match_duration, points_win, points_draw, points_loss, tie_break_rules]);
    }
    res.json({ message: 'Tournament rules saved successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/tournaments/:id/rules', authenticateToken, async (req, res) => {
  try {
    const rules = await get('SELECT * FROM tournament_rules WHERE tournament_id = ?', [req.params.id]);
    res.json({ rules });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tournaments/:id/register', authenticateToken, requireRole('college_coordinator', 'team_manager'), async (req, res) => {
  try {
    const { team_id } = req.body;
    if (!team_id) return res.status(400).json({ error: 'Team ID is required' });
    const tournament = await get('SELECT * FROM tournaments WHERE id = ?', [req.params.id]);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    if (tournament.status === 'Completed') return res.status(400).json({ error: 'Tournament already completed' });
    const regDeadline = tournament.registration_deadline;
    if (regDeadline && new Date() > new Date(regDeadline)) return res.status(400).json({ error: 'Registration deadline passed' });
    const team = await get('SELECT * FROM teams WHERE id = ?', [team_id]);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    const college = await get('SELECT status FROM colleges WHERE id = ?', [team.college_id]);
    if (!college || college.status !== 'Verified') return res.status(400).json({ error: 'College not verified' });
    const existing = await get('SELECT id FROM tournament_registrations WHERE tournament_id = ? AND team_id = ?', [req.params.id, team_id]);
    if (existing) return res.status(400).json({ error: 'Team already registered for this tournament' });
    const count = await get('SELECT COUNT(*) as cnt FROM tournament_registrations WHERE tournament_id = ? AND status = "Approved"', [req.params.id]);
    if (tournament.max_teams && count.cnt >= tournament.max_teams) return res.status(400).json({ error: 'Tournament is full' });
    const regNumber = 'REG-' + Date.now();
    await run('INSERT INTO tournament_registrations (tournament_id, team_id, status, registration_number) VALUES (?, ?, "Pending", ?)',
      [req.params.id, team_id, regNumber]);
    res.status(201).json({ message: 'Registration submitted as Pending', registrationNumber: regNumber });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/tournaments/:id/registrations', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const registrations = await all(
      `SELECT tr.*, t.name as team_name, c.name as college_name FROM tournament_registrations tr
       JOIN teams t ON tr.team_id = t.id
       JOIN colleges c ON t.college_id = c.id
       WHERE tr.tournament_id = ? ORDER BY tr.registered_at DESC`,
      [req.params.id]
    );
    res.json({ registrations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/tournaments/registrations/:id/verify', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!status || !['Approved', 'Rejected'].includes(status)) return res.status(400).json({ error: 'Valid status required' });
    const reg = await get('SELECT * FROM tournament_registrations WHERE id = ?', [req.params.id]);
    if (!reg) return res.status(404).json({ error: 'Registration not found' });
    if (reg.status !== 'Pending') return res.status(400).json({ error: 'Registration already processed' });
    await run('UPDATE tournament_registrations SET status = ?, remarks = ? WHERE id = ?', [status, remarks || null, req.params.id]);
    res.json({ message: 'Registration ' + status.toLowerCase() + ' successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/teams', authenticateToken, requireRole('college_coordinator', 'team_manager'), async (req, res) => {
  try {
    const { name, college_id, sport, captain_id, manager_id, contact_details } = req.body;
    if (!name || !college_id) return res.status(400).json({ error: 'Team name and college are required' });
    const college = await get('SELECT status FROM colleges WHERE id = ?', [college_id]);
    if (!college || college.status !== 'Verified') return res.status(400).json({ error: 'College must be verified first' });
    const existing = await get('SELECT id FROM teams WHERE name = ? AND college_id = ?', [name, college_id]);
    if (existing) return res.status(400).json({ error: 'Team name already exists for this college' });
    const result = await run(
      'INSERT INTO teams (name, college_id, sport, captain_id, manager_id, contact_details, status) VALUES (?, ?, ?, ?, ?, ?, "Pending")',
      [name, college_id, sport || null, captain_id || null, manager_id || null, contact_details || null]
    );
    res.status(201).json({ message: 'Team created successfully', teamId: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/teams', authenticateToken, async (req, res) => {
  try {
    const teams = await all(
      `SELECT t.*, c.name as college_name FROM teams t LEFT JOIN colleges c ON t.college_id = c.id`
    );
    res.json({ teams });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/teams/:id', authenticateToken, async (req, res) => {
  try {
    const team = await get(
      `SELECT t.*, c.name as college_name FROM teams t LEFT JOIN colleges c ON t.college_id = c.id WHERE t.id = ?`,
      [req.params.id]
    );
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json({ team });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/teams/:id', authenticateToken, requireRole('college_coordinator', 'team_manager'), async (req, res) => {
  try {
    const { name, sport, captain_id, manager_id, contact_details } = req.body;
    const updates = [];
    const params = [];
    if (name) { updates.push('name = ?'); params.push(name); }
    if (sport) { updates.push('sport = ?'); params.push(sport); }
    if (captain_id) { updates.push('captain_id = ?'); params.push(captain_id); }
    if (manager_id) { updates.push('manager_id = ?'); params.push(manager_id); }
    if (contact_details) { updates.push('contact_details = ?'); params.push(contact_details); }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.params.id);
    await run('UPDATE teams SET ' + updates.join(', ') + ' WHERE id = ?', params);
    res.json({ message: 'Team updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/players', authenticateToken, requireRole('college_coordinator', 'team_manager'), async (req, res) => {
  try {
    const { team_id, name, college_id, date_of_birth, course, jersey_number, id_proof } = req.body;
    if (!team_id || !name) return res.status(400).json({ error: 'Team ID and player name are required' });
    const team = await get('SELECT * FROM teams WHERE id = ?', [team_id]);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    const existing = await get('SELECT id FROM players WHERE team_id = ? AND jersey_number = ?', [team_id, jersey_number]);
    if (existing) return res.status(400).json({ error: 'Jersey number already in use' });
    const result = await run(
      'INSERT INTO players (team_id, name, college_id, date_of_birth, course, jersey_number, id_proof, status) VALUES (?, ?, ?, ?, ?, ?, ?, "Pending Verification")',
      [team_id, name, college_id || null, date_of_birth || null, course || null, jersey_number || null, id_proof || null]
    );
    res.status(201).json({ message: 'Player added as Pending Verification', playerId: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/players/:teamId', authenticateToken, async (req, res) => {
  try {
    const { teamId } = req.params;
    const players = teamId === 'all'
      ? await all('SELECT * FROM players ORDER BY created_at DESC')
      : await all('SELECT * FROM players WHERE team_id = ? ORDER BY created_at DESC', [teamId]);
    res.json({ players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/players/:id', authenticateToken, requireRole('college_coordinator', 'team_manager'), async (req, res) => {
  try {
    const { name, college_id, date_of_birth, course, jersey_number, position, photo } = req.body;
    const updates = [];
    const params = [];
    if (name) { updates.push('name = ?'); params.push(name); }
    if (college_id) { updates.push('college_id = ?'); params.push(college_id); }
    if (date_of_birth) { updates.push('date_of_birth = ?'); params.push(date_of_birth); }
    if (course) { updates.push('course = ?'); params.push(course); }
    if (jersey_number) { updates.push('jersey_number = ?'); params.push(jersey_number); }
    if (photo) { updates.push('photo = ?'); params.push(photo); }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.params.id);
    await run('UPDATE players SET ' + updates.join(', ') + ' WHERE id = ?', params);
    res.json({ message: 'Player updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/players/:id', authenticateToken, requireRole('college_coordinator', 'team_manager'), async (req, res) => {
  try {
    await run('DELETE FROM players WHERE id = ?', [req.params.id]);
    res.json({ message: 'Player removed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/players/:id/verify', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!status || !['Approved', 'Rejected'].includes(status)) return res.status(400).json({ error: 'Valid status required' });
    const player = await get('SELECT * FROM players WHERE id = ?', [req.params.id]);
    if (!player) return res.status(404).json({ error: 'Player not found' });
    if (player.status !== 'Pending Verification') return res.status(400).json({ error: 'Player already processed' });
    await run('UPDATE players SET status = ?, verification_remarks = ? WHERE id = ?', [status, remarks || null, req.params.id]);
    res.json({ message: 'Player ' + status.toLowerCase() + ' successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/matches', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { match_number, round_stage, match_type } = req.body;
    if (!match_number) return res.status(400).json({ error: 'Match number is required' });
    const tournament = await get('SELECT * FROM tournaments WHERE id = ?', [req.body.tournament_id]);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    const existing = await get('SELECT id FROM matches WHERE tournament_id = ? AND match_number = ?', [req.body.tournament_id, match_number]);
    if (existing) return res.status(400).json({ error: 'Duplicate match number' });
    const result = await run(
      'INSERT INTO matches (tournament_id, match_number, round_stage, match_type, status) VALUES (?, ?, ?, ?, "Scheduled")',
      [req.body.tournament_id, match_number, round_stage || null, match_type || null]
    );
    res.status(201).json({ message: 'Match created successfully', matchId: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/matches', authenticateToken, async (req, res) => {
  try {
    const { tournament_id } = req.query;
    let sql = `SELECT m.*, t1.name as team_a_name, t2.name as team_b_name FROM matches m
               LEFT JOIN teams t1 ON m.team_a_id = t1.id
               LEFT JOIN teams t2 ON m.team_b_id = t2.id`;
    let params = [];
    if (tournament_id) { sql += ' WHERE m.tournament_id = ?'; params.push(tournament_id); }
    sql += ' ORDER BY m.created_at DESC';
    const matches = await all(sql, params);
    res.json({ matches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/matches/:id', authenticateToken, async (req, res) => {
  try {
    const match = await get(
      `SELECT m.*, t1.name as team_a_name, t2.name as team_b_name FROM matches m
       LEFT JOIN teams t1 ON m.team_a_id = t1.id
       LEFT JOIN teams t2 ON m.team_b_id = t2.id
       WHERE m.id = ?`,
      [req.params.id]
    );
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json({ match });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/matches/:id/teams', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { team_a_id, team_b_id } = req.body;
    if (!team_a_id || !team_b_id) return res.status(400).json({ error: 'Both teams required' });
    if (team_a_id == team_b_id) return res.status(400).json({ error: 'Same team selected twice' });
    const match = await get('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    const teamA = await get('SELECT status FROM teams WHERE id = ?', [team_a_id]);
    const teamB = await get('SELECT status FROM teams WHERE id = ?', [team_b_id]);
    if (!teamA || !teamB) return res.status(400).json({ error: 'Team not found' });
    if (teamA.status !== 'Approved' || teamB.status !== 'Approved') return res.status(400).json({ error: 'Both teams must be approved' });
    const clash = await get(
      'SELECT id FROM matches WHERE (team_a_id = ? OR team_b_id = ? OR team_a_id = ? OR team_b_id = ?) AND id != ? AND status = "Scheduled"',
      [team_a_id, team_a_id, team_b_id, team_b_id, req.params.id]
    );
    if (clash) return res.status(400).json({ error: 'Team has a clashing match' });
    await run('UPDATE matches SET team_a_id = ?, team_b_id = ? WHERE id = ?', [team_a_id, team_b_id, req.params.id]);
    res.json({ message: 'Teams assigned successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/matches/:id/status', authenticateToken, requireRole('tournament_administrator', 'referee'), async (req, res) => {
  try {
    const { status, reason } = req.body;
    if (!status || !['Scheduled', 'In Progress', 'Completed', 'Postponed', 'Cancelled'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const match = await get('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    if (!match.team_a_id || !match.team_b_id) return res.status(400).json({ error: 'Teams not assigned' });
    await run('UPDATE matches SET status = ?, reason = ? WHERE id = ?', [status, reason || null, req.params.id]);
    res.json({ message: 'Match status updated to ' + status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/matches/:id/schedule', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { match_date, match_time, venue, reason } = req.body;
    if (!match_date || !match_time) return res.status(400).json({ error: 'Date and time required' });
    if (!reason) return res.status(400).json({ error: 'Reason required for schedule change' });
    const match = await get('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    if (['In Progress', 'Completed'].includes(match.status)) return res.status(400).json({ error: 'Cannot update schedule for ongoing/completed match' });
    const tournament = await get('SELECT start_date, end_date FROM tournaments WHERE id = ?', [match.tournament_id]);
    if (new Date(match_date) < new Date(tournament.start_date) || new Date(match_date) > new Date(tournament.end_date)) return res.status(400).json({ error: 'Date outside tournament period' });
    const clash = await get('SELECT id FROM matches WHERE match_date = ? AND match_time = ? AND id != ? AND status != "Cancelled"', [match_date, match_time, req.params.id]);
    if (clash) return res.status(400).json({ error: 'Schedule or venue clash' });
    await run('UPDATE matches SET match_date = ?, match_time = ?, venue = ?, reason = ? WHERE id = ?', [match_date, match_time, venue || null, reason, req.params.id]);
    res.json({ message: 'Match schedule updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/matches/:id/venue', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { venue } = req.body;
    if (!venue) return res.status(400).json({ error: 'Venue required' });
    const match = await get('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    if (!match.match_date || !match.match_time) return res.status(400).json({ error: 'Date and time must be assigned first' });
    await run('UPDATE matches SET venue = ? WHERE id = ?', [venue, req.params.id]);
    res.json({ message: 'Venue assigned successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/matches/:id/score', authenticateToken, requireRole('referee', 'tournament_administrator'), async (req, res) => {
  try {
    const { score_team_a, score_team_b, scorer_details, completion_time } = req.body;
    if (score_team_a == null || score_team_b == null) return res.status(400).json({ error: 'Scores required' });
    if (score_team_a < 0 || score_team_b < 0) return res.status(400).json({ error: 'Score cannot be negative' });
    const match = await get('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    if (match.status !== 'In Progress' && match.status !== 'Scheduled') return res.status(400).json({ error: 'Match not started' });
    if (match.score_team_a != null) return res.status(400).json({ error: 'Score already entered' });
    await run('UPDATE matches SET score_team_a = ?, score_team_b = ?, scorer_details = ?, completion_time = ?, status = "Completed" WHERE id = ?',
      [score_team_a, score_team_b, scorer_details || null, completion_time || null, req.params.id]);
    await run('UPDATE matches SET points_team_a = ?, points_team_b = ? WHERE id = ?',
      [score_team_a > score_team_b ? 3 : score_team_a === score_team_b ? 1 : 0,
       score_team_b > score_team_a ? 3 : score_team_a === score_team_b ? 1 : 0, req.params.id]);
    res.json({ message: 'Score entered and match marked Completed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/matches/:id/score', authenticateToken, requireRole('referee', 'tournament_administrator'), async (req, res) => {
  try {
    const { score_team_a, score_team_b, reason } = req.body;
    if (!reason) return res.status(400).json({ error: 'Correction reason required' });
    const match = await get('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    if (match.score_team_a == null) return res.status(400).json({ error: 'No score record found' });
    await run('UPDATE matches SET score_team_a = ?, score_team_b = ?, reason = ? WHERE id = ?', [score_team_a, score_team_b, reason, req.params.id]);
    await run('UPDATE matches SET points_team_a = ?, points_team_b = ? WHERE id = ?',
      [score_team_a > score_team_b ? 3 : score_team_a === score_team_b ? 1 : 0,
       score_team_b > score_team_a ? 3 : score_team_a === score_team_b ? 1 : 0, req.params.id]);
    res.json({ message: 'Score corrected and points recalculated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/tournaments/:id/results', authenticateToken, async (req, res) => {
  try {
    const matches = await all(
      'SELECT m.*, t1.name as team_a_name, t2.name as team_b_name FROM matches m ' +
      'LEFT JOIN teams t1 ON m.team_a_id = t1.id ' +
      'LEFT JOIN teams t2 ON m.team_b_id = t2.id ' +
      'WHERE m.tournament_id = ? AND m.status = "Completed"',
      [req.params.id]
    );
    res.json({ results: matches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/tournaments/:id/points-table', authenticateToken, async (req, res) => {
  try {
    const teams = await all(
      'SELECT t.id, t.name, c.name as college_name, ' +
      'COUNT(CASE WHEN m.status = \'Completed\' THEN 1 END) as matches_played, ' +
      'COUNT(CASE WHEN m.result = t.name THEN 1 END) as wins, ' +
      'COUNT(CASE WHEN m.result = \'Draw\' THEN 1 END) as draws, ' +
      'COUNT(CASE WHEN m.result != t.name AND m.result != \'Draw\' AND m.status = \'Completed\' THEN 1 END) as losses, ' +
      'SUM(CASE WHEN m.team_a_id = t.id THEN m.points_team_a ELSE m.points_team_b END) as points ' +
      'FROM teams t ' +
      'LEFT JOIN colleges c ON t.college_id = c.id ' +
      'LEFT JOIN matches m ON (m.team_a_id = t.id OR m.team_b_id = t.id) AND m.tournament_id = ? ' +
      'WHERE t.id IN (SELECT team_id FROM tournament_registrations WHERE tournament_id = ? AND status = \'Approved\') ' +
      'GROUP BY t.id ORDER BY points DESC, wins DESC',
      [req.params.id, req.params.id]
    );
    res.json({ points_table: teams });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/matches/:id/publish', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const match = await get('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    if (match.status !== 'Completed') return res.status(400).json({ error: 'Match not completed' });
    if (match.score_team_a == null) return res.status(400).json({ error: 'Result not calculated' });
    if (match.published) return res.status(400).json({ error: 'Result already published' });
    const winner = match.score_team_a > match.score_team_b ? 'Team A' : match.score_team_b > match.score_team_a ? 'Team B' : 'Draw';
    await run('UPDATE matches SET result = ?, published = 1 WHERE id = ?', [winner, req.params.id]);
    res.json({ message: 'Match result published', result: winner });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/matches/:id/report', authenticateToken, requireRole('referee', 'tournament_administrator'), async (req, res) => {
  try {
    const { summary, events, disciplinary_remarks } = req.body;
    const match = await get('SELECT * FROM matches WHERE id = ? AND status = "Completed"', [req.params.id]);
    if (!match) return res.status(400).json({ error: 'Match not found or not completed' });
    const existing = await get('SELECT id FROM match_reports WHERE match_id = ?', [req.params.id]);
    if (existing) return res.status(400).json({ error: 'Report already generated' });
    await run('INSERT INTO match_reports (match_id, summary, events, disciplinary_remarks, generated_by) VALUES (?, ?, ?, ?, ?)',
      [req.params.id, summary || null, events || null, disciplinary_remarks || null, req.user.id]);
    res.status(201).json({ message: 'Match report generated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/matches/:id/report', authenticateToken, async (req, res) => {
  try {
    const report = await get(
      `SELECT mr.*, u.name as generated_by_name FROM match_reports mr
       LEFT JOIN users u ON mr.generated_by = u.id
       WHERE mr.match_id = ?`,
      [req.params.id]
    );
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json({ report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tournaments/:id/report', authenticateToken, requireRole('tournament_administrator'), async (req, res) => {
  try {
    const { report_type, content } = req.body;
    if (!report_type) return res.status(400).json({ error: 'Report type required' });
    const tournament = await get('SELECT * FROM tournaments WHERE id = ?', [req.params.id]);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    await run('INSERT INTO tournament_reports (tournament_id, report_type, content, generated_by) VALUES (?, ?, ?, ?)',
      [req.params.id, report_type, content || null, req.user.id]);
    res.status(201).json({ message: 'Tournament report generated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/tournaments/:id/report', authenticateToken, async (req, res) => {
  try {
    const reports = await all(
      `SELECT tr.*, u.name as generated_by_name FROM tournament_reports tr
       LEFT JOIN users u ON tr.generated_by = u.id
       WHERE tr.tournament_id = ? ORDER BY tr.generated_at DESC`,
      [req.params.id]
    );
    res.json({ reports });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const totalUsers = await get('SELECT COUNT(*) as cnt FROM users');
    const totalColleges = await get('SELECT COUNT(*) as cnt FROM colleges');
    const totalTournaments = await get('SELECT COUNT(*) as cnt FROM tournaments');
    const totalTeams = await get('SELECT COUNT(*) as cnt FROM teams');
    const totalMatches = await get('SELECT COUNT(*) as cnt FROM matches');
    res.json({ stats: { totalUsers: totalUsers.cnt, totalColleges: totalColleges.cnt, totalTournaments: totalTournaments.cnt, totalTeams: totalTeams.cnt, totalMatches: totalMatches.cnt } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/public/dashboard', async (req, res) => {
  try {
    const results = await all(
      `SELECT m.id, m.match_number, m.status, m.score_team_a, m.score_team_b, m.result, m.published, m.match_date, m.match_time, m.completion_time,
              t1.name as team_a_name, t2.name as team_b_name,
              tn.name as tournament_name, tn.sport
       FROM matches m
       LEFT JOIN teams t1 ON m.team_a_id = t1.id
       LEFT JOIN teams t2 ON m.team_b_id = t2.id
       LEFT JOIN tournaments tn ON m.tournament_id = tn.id
       WHERE m.status = 'Completed' AND m.published = 1
       ORDER BY m.completion_time DESC, m.created_at DESC`
    );

    const upcoming = await all(
      `SELECT m.id, m.match_number, m.status, m.match_date, m.match_time, m.venue,
              t1.name as team_a_name, t2.name as team_b_name,
              tn.name as tournament_name, tn.sport
       FROM matches m
       LEFT JOIN teams t1 ON m.team_a_id = t1.id
       LEFT JOIN teams t2 ON m.team_b_id = t2.id
       LEFT JOIN tournaments tn ON m.tournament_id = tn.id
       WHERE m.status IN ('Scheduled', 'In Progress')
       ORDER BY m.match_date ASC, m.match_time ASC`
    );

    const tournaments = await all('SELECT id, name, sport FROM tournaments ORDER BY created_at DESC');
    const points_table = [];
    for (const tournament of tournaments) {
      const standings = await all(
        `SELECT t.id, t.name, c.name as college_name,
          COUNT(CASE WHEN m.status = 'Completed' THEN 1 END) as matches_played,
          SUM(CASE WHEN m.status = 'Completed' AND 
            ((m.team_a_id = t.id AND m.score_team_a > m.score_team_b) OR (m.team_b_id = t.id AND m.score_team_b > m.score_team_a)) THEN 1 ELSE 0 END) as wins,
          SUM(CASE WHEN m.status = 'Completed' AND m.score_team_a = m.score_team_b THEN 1 ELSE 0 END) as draws,
          SUM(CASE WHEN m.status = 'Completed' AND m.score_team_a != m.score_team_b AND
            ((m.team_a_id = t.id AND m.score_team_a < m.score_team_b) OR (m.team_b_id = t.id AND m.score_team_b < m.score_team_a)) THEN 1 ELSE 0 END) as losses,
          SUM(CASE WHEN m.team_a_id = t.id THEN COALESCE(m.points_team_a, 0) ELSE COALESCE(m.points_team_b, 0) END) as points
          FROM teams t
          LEFT JOIN colleges c ON t.college_id = c.id
          LEFT JOIN matches m ON (m.team_a_id = t.id OR m.team_b_id = t.id) AND m.tournament_id = ?
          WHERE t.id IN (SELECT team_id FROM tournament_registrations WHERE tournament_id = ? AND status = 'Approved')
          GROUP BY t.id
          ORDER BY points DESC, wins DESC`,
        [tournament.id, tournament.id]
      );
      points_table.push({ tournament: { id: tournament.id, name: tournament.name, sport: tournament.sport }, standings });
    }

    res.json({ published_results: results, upcoming_matches: upcoming, points_table });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`ICTMS Backend running on port ${PORT}`);
});
