const { Pool, types } = require('pg');

// COUNT/SUM come back as strings in Postgres; turn them into numbers
types.setTypeParser(20, (v) => parseInt(v, 10));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const schema = [
  `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    mobile TEXT,
    role TEXT NOT NULL,
    college_name TEXT,
    password TEXT NOT NULL,
    is_verified INTEGER DEFAULT 1,
    photo TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS colleges (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    address TEXT,
    official_email TEXT,
    contact_number TEXT,
    authorization_document TEXT,
    status TEXT DEFAULT 'Pending Verification',
    coordinator_id INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS tournaments (
    id SERIAL PRIMARY KEY,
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
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS tournament_rules (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER UNIQUE NOT NULL,
    min_team_size INTEGER,
    max_team_size INTEGER,
    eligibility_conditions TEXT,
    match_duration TEXT,
    points_win INTEGER DEFAULT 3,
    points_draw INTEGER DEFAULT 1,
    points_loss INTEGER DEFAULT 0,
    tie_break_rules TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS teams (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    college_id INTEGER NOT NULL,
    sport TEXT,
    captain_id INTEGER,
    manager_id INTEGER,
    contact_details TEXT,
    status TEXT DEFAULT 'Pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS tournament_registrations (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER NOT NULL,
    team_id INTEGER NOT NULL,
    status TEXT DEFAULT 'Pending',
    registration_number TEXT,
    remarks TEXT,
    registered_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS players (
    id SERIAL PRIMARY KEY,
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
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS matches (
    id SERIAL PRIMARY KEY,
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
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS match_reports (
    id SERIAL PRIMARY KEY,
    match_id INTEGER UNIQUE NOT NULL,
    summary TEXT,
    events TEXT,
    disciplinary_remarks TEXT,
    generated_by INTEGER,
    generated_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS tournament_reports (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER NOT NULL,
    report_type TEXT NOT NULL,
    content TEXT,
    generated_by INTEGER,
    generated_at TIMESTAMPTZ DEFAULT NOW()
  )`,
];

// Create the tables when the server starts
const ready = (async () => {
  for (const sql of schema) await pool.query(sql);
  console.log('Connected to PostgreSQL, tables ready');
})().catch((err) => {
  console.error('Database setup failed:', err.message);
  process.exit(1);
});

// Convert SQLite-style SQL to PostgreSQL: ? -> $1,$2...  and "text" -> 'text'
function convert(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`).replace(/"([^"]*)"/g, "'$1'");
}

async function run(sql, params = []) {
  await ready;
  let text = convert(sql);
  const isInsert = /^\s*INSERT/i.test(text);
  if (isInsert) text += ' RETURNING id';
  const result = await pool.query(text, params);
  return { lastID: isInsert ? result.rows[0].id : undefined, changes: result.rowCount };
}

async function get(sql, params = []) {
  await ready;
  const result = await pool.query(convert(sql), params);
  return result.rows[0];
}

async function all(sql, params = []) {
  await ready;
  const result = await pool.query(convert(sql), params);
  return result.rows;
}

module.exports = { run, get, all };