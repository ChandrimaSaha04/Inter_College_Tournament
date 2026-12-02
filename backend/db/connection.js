const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to SQLite database at', dbPath);
  }
});

db.serialize(() => {
  db.run(`PRAGMA foreign_keys = ON`);

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      mobile TEXT,
      role TEXT NOT NULL,
      college_name TEXT,
      password TEXT NOT NULL,
      is_verified INTEGER DEFAULT 1,
      photo TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS colleges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      address TEXT,
      official_email TEXT,
      contact_number TEXT,
      authorization_document TEXT,
      status TEXT DEFAULT 'Pending Verification',
      coordinator_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sport TEXT NOT NULL,
      format TEXT,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      registration_deadline TEXT,
      venue TEXT,
      max_teams INTEGER,
      status TEXT DEFAULT 'Upcoming',
      created_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tournament_rules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER UNIQUE NOT NULL,
      min_team_size INTEGER,
      max_team_size INTEGER,
      eligibility_conditions TEXT,
      match_duration TEXT,
      points_win INTEGER DEFAULT 3,
      points_draw INTEGER DEFAULT 1,
      points_loss INTEGER DEFAULT 0,
      tie_break_rules TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      college_id INTEGER NOT NULL,
      sport TEXT,
      captain_id INTEGER,
      manager_id INTEGER,
      contact_details TEXT,
      status TEXT DEFAULT 'Pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tournament_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER NOT NULL,
      team_id INTEGER NOT NULL,
      status TEXT DEFAULT 'Pending',
      registration_number TEXT,
      remarks TEXT,
      registered_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      college_id INTEGER,
      date_of_birth TEXT,
      course TEXT,
      jersey_number TEXT,
      id_proof TEXT,
      photo TEXT,
      status TEXT DEFAULT 'Pending Verification',
      verification_remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER NOT NULL,
      match_number TEXT NOT NULL,
      round_stage TEXT,
      match_type TEXT,
      team_a_id INTEGER,
      team_b_id INTEGER,
      match_date TEXT,
      match_time TEXT,
      venue TEXT,
      status TEXT DEFAULT 'Scheduled',
      reason TEXT,
      score_team_a INTEGER,
      score_team_b INTEGER,
      points_team_a INTEGER DEFAULT 0,
      points_team_b INTEGER DEFAULT 0,
      scorer_details TEXT,
      completion_time TEXT,
      result TEXT,
      published INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS match_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER UNIQUE NOT NULL,
      summary TEXT,
      events TEXT,
      disciplinary_remarks TEXT,
      generated_by INTEGER,
      generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tournament_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER NOT NULL,
      report_type TEXT NOT NULL,
      content TEXT,
      generated_by INTEGER,
      generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = db;