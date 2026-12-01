const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname);
const dbPath = path.join(dbDir, 'database.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`PRAGMA foreign_keys = ON`);

  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    mobile TEXT,
    role TEXT NOT NULL DEFAULT 'participant',
    college_name TEXT,
    password TEXT NOT NULL,
    is_verified INTEGER DEFAULT 0,
    photo TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Colleges table
  db.run(`CREATE TABLE IF NOT EXISTS colleges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    address TEXT,
    official_email TEXT,
    contact_number TEXT,
    authorization_document TEXT,
    status TEXT DEFAULT 'Pending Verification',
    coordinator_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (coordinator_id) REFERENCES users(id)
  )`);

  // Tournaments table
  db.run(`CREATE TABLE IF NOT EXISTS tournaments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sport TEXT NOT NULL,
    format TEXT,
    start_date TEXT,
    end_date TEXT,
    registration_deadline TEXT,
    venue TEXT,
    max_teams INTEGER,
    status TEXT DEFAULT 'Draft',
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
  )`);

  // Tournament rules table
  db.run(`CREATE TABLE IF NOT EXISTS tournament_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tournament_id INTEGER NOT NULL,
    min_team_size INTEGER DEFAULT 1,
    max_team_size INTEGER DEFAULT 11,
    eligibility_conditions TEXT,
    match_duration INTEGER DEFAULT 90,
    points_win INTEGER DEFAULT 3,
    points_draw INTEGER DEFAULT 1,
    points_loss INTEGER DEFAULT 0,
    tie_break_rules TEXT,
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE
  )`);

  // Teams table
  db.run(`CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    college_id INTEGER NOT NULL,
    sport TEXT,
    captain_id INTEGER,
    manager_id INTEGER,
    contact_details TEXT,
    status TEXT DEFAULT 'Pending',
    registration_number TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (college_id) REFERENCES colleges(id),
    FOREIGN KEY (captain_id) REFERENCES users(id),
    FOREIGN KEY (manager_id) REFERENCES users(id)
  )`);

  // Tournament registrations (college/team registering for tournament)
  db.run(`CREATE TABLE IF NOT EXISTS tournament_registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tournament_id INTEGER NOT NULL,
    team_id INTEGER NOT NULL,
    status TEXT DEFAULT 'Pending',
    registration_number TEXT,
    remarks TEXT,
    registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
  )`);

  // Players table
  db.run(`CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    team_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    college_id TEXT,
    date_of_birth TEXT,
    course TEXT,
    jersey_number INTEGER,
    id_proof TEXT,
    status TEXT DEFAULT 'Pending Verification',
    verification_remarks TEXT,
    photo TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
  )`);

  // Matches table
  db.run(`CREATE TABLE IF NOT EXISTS matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tournament_id INTEGER NOT NULL,
    match_number INTEGER,
    round_stage TEXT,
    match_type TEXT,
    team_a_id INTEGER,
    team_b_id INTEGER,
    status TEXT DEFAULT 'Scheduled',
    match_date TEXT,
    match_time TEXT,
    venue TEXT,
    score_team_a INTEGER,
    score_team_b INTEGER,
    scorer_details TEXT,
    completion_time TEXT,
    result TEXT,
    points_team_a INTEGER DEFAULT 0,
    points_team_b INTEGER DEFAULT 0,
    published INTEGER DEFAULT 0,
    referee_id INTEGER,
    reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (team_a_id) REFERENCES teams(id),
    FOREIGN KEY (team_b_id) REFERENCES teams(id),
    FOREIGN KEY (referee_id) REFERENCES users(id)
  )`);

  // Match reports table
  db.run(`CREATE TABLE IF NOT EXISTS match_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    match_id INTEGER NOT NULL,
    summary TEXT,
    events TEXT,
    disciplinary_remarks TEXT,
    generated_by INTEGER,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
    FOREIGN KEY (generated_by) REFERENCES users(id)
  )`);

  // Tournament reports table
  db.run(`CREATE TABLE IF NOT EXISTS tournament_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tournament_id INTEGER NOT NULL,
    report_type TEXT,
    content TEXT,
    generated_by INTEGER,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
    FOREIGN KEY (generated_by) REFERENCES users(id)
  )`);

  // Notifications table
  db.run(`CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT,
    message TEXT,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

  console.log('Database tables created successfully');
});

db.close((err) => {
  if (err) console.error(err.message);
  else console.log('Database connection closed.');
});
