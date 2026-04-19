const { Pool } = require('pg');
const fs       = require('fs');
const path     = require('path');
require('dotenv').config();

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME     || 'portfolio_db',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

// ── Helper: insert row only if table is empty ────────────────────────────────
async function insertIfEmpty(table, checkCol, checkVal, insertSQL, values) {
  const check = await pool.query(
    `SELECT 1 FROM ${table} WHERE ${checkCol}=$1 LIMIT 1`, [checkVal]
  );
  if (check.rows.length === 0) {
    await pool.query(insertSQL, values);
  }
}

// ── Seed default data safely ──────────────────────────────────────────────────
async function seedDefaults() {
  // ── Site settings
  const settingPairs = [
    ['hero_title',    "Hi, I'm Mohamed"],
    ['hero_subtitle', 'Agricultural Landscape Engineer'],
    ['hero_bio',      'I am an Agricultural Engineer and Irrigation Systems & Landscape Design Specialist with a strong passion for sustainable water management. With over one year of hands-on experience across Cairo, I deliver smart irrigation automation, landscape planning, and eco-friendly solutions.'],
  ];
  for (const [k, v] of settingPairs) {
    await insertIfEmpty('site_settings', 'key', k,
      'INSERT INTO site_settings (key, value) VALUES ($1, $2)', [k, v]);
  }

  // ── CV sections
  const cvRows = [
    ['profile',       'Dedicated professional with over one year of experience in designing, installing, and maintaining efficient irrigation systems. Strong foundation in sustainable agriculture, smart irrigation, and landscape planning. Skilled in traditional and programmable control systems, with expertise in irrigation automation. Proficient in AutoCAD and RainCAD. Promoted to Site Supervisor within 12 months due to technical skills and leadership. Passionate about eco-friendly water solutions that improve plant health, conserve water, and boost performance.', 1],
    ['experience_1',  '{"role":"Sector Manager & Technical Office Engineer","company":"Lotus Landscape","city":"Cairo","period":"Sep 2025 – Present","start_date":"2025-09-01","bullets":["Leading site operations for landscape and irrigation projects","Coordinating teams and subcontractors to ensure timely and high-quality delivery","Ensuring sustainable practices and resolving on-site technical issues"]}', 2],
    ['experience_2',  '{"role":"Site Manager & Technical Office Engineer","company":"EMS Group","city":"Cairo","period":"Aug 2024 – Sep 2025","start_date":"2024-08-01","bullets":["Supervised site teams and daily operations","Designed irrigation systems and technical drawings (AutoCAD, RainCAD)","Prepared BOQs and ensured coordination between site and office planning","Promoted to Site Supervisor within a year for leadership and technical performance"]}', 3],
    ['education_1',   '{"degree":"Bachelor\'s Degree in Agricultural Cooperation & Guidance","institution":"Faculty of Agriculture, Assiut University","detail":"Dept. of Agricultural Project Management","year":""}', 4],
    ['education_2',   '{"degree":"High School Diploma in Agricultural Sciences","institution":"Ras Al-Souda Military Agricultural Secondary School","detail":"","year":""}', 5],
    ['skills',        '["Smart irrigation system design and automation","Soil and plant nutrition assessment","Field supervision and team leadership","Landscape coordination and project planning","Technical documentation and BOQ preparation","Site–office project coordination"]', 6],
    ['languages',     '["Arabic: Native","English: Advanced","French: Beginner"]', 7],
    ['software',      '["AutoCAD","RainCAD","Microsoft Office Suite"]', 8],
    ['interests',     '["Irrigation system design and innovation","Sustainable agriculture","Landscape planning for water efficiency"]', 9],
  ];
  for (const [section, content, sort_order] of cvRows) {
    await insertIfEmpty('cv_sections', 'section', section,
      'INSERT INTO cv_sections (section, content, sort_order) VALUES ($1, $2, $3)',
      [section, content, sort_order]);
  }

  // ── Default skills (only if table is completely empty)
  const skillCount = await pool.query('SELECT COUNT(*) FROM skills');
  if (parseInt(skillCount.rows[0].count) === 0) {
    const defaultSkills = [
      ['Smart Irrigation',  'Automated drip & sprinkler systems with PLC control. Experience with smart controllers, soil sensors, and water-saving technologies that reduce consumption by up to 40%.', '💧', '#4BBAB5', 1],
      ['Landscape Design',  'Sustainable planning for gardens, parks & corporate campuses. Full project lifecycle from concept to completion, including plant selection, layout, and irrigation integration.', '🌿', '#4A7C59', 2],
      ['AutoCAD & RainCAD', 'Technical drawings and hydraulic calculations. Proficient in producing professional irrigation layouts, pipe sizing, and pressure zone calculations.', '📐', '#2E6B8A', 3],
      ['Site Management',   'Leading multidisciplinary site teams and coordinating subcontractors. Experienced in daily operations, quality control, and promoting to Site Supervisor within 12 months.', '👷', '#B97A2A', 4],
      ['BOQ Preparation',   'Technical documentation, bill of quantities, and project cost planning. Ensuring accurate scope definition and budget management throughout the project lifecycle.', '📋', '#6B3FA0', 5],
      ['Sustainable Agri.', 'Eco-friendly solutions conserving water resources. Rainwater harvesting, native plant selection, soil health management, and environmental impact reduction strategies.', '🌱', '#2A8A4A', 6],
    ];
    for (const [title, description, icon, color, sort_order] of defaultSkills) {
      await pool.query(
        'INSERT INTO skills (title, description, icon, color, sort_order) VALUES ($1,$2,$3,$4,$5)',
        [title, description, icon, color, sort_order]
      );
    }
    console.log('✅ Default skills seeded');
  }

  // ── Default admin
  const adminCount = await pool.query('SELECT COUNT(*) FROM admin');
  if (parseInt(adminCount.rows[0].count) === 0) {
    const bcrypt = require('bcryptjs');
    const hash   = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@1234', 10);
    await pool.query(
      'INSERT INTO admin (name, email, password) VALUES ($1, $2, $3)',
      ['Mohamed Gemaay', process.env.ADMIN_EMAIL || 'gemaaymohamed@gmail.com', hash]
    );
    console.log('✅ Default admin created');
    console.log('   Email:   ', process.env.ADMIN_EMAIL    || 'gemaaymohamed@gmail.com');
    console.log('   Password:', process.env.ADMIN_PASSWORD || 'Admin@1234');
  }
}

// ── Main init ─────────────────────────────────────────────────────────────────
async function initDB() {
  try {
    await pool.query('SELECT NOW()');
    console.log('✅ PostgreSQL connected');

    // Apply schema (CREATE IF NOT EXISTS — safe to re-run)
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(schema);
    console.log('✅ Schema applied');

    // Seed defaults
    await seedDefaults();
    console.log('✅ Database ready');

  } catch (err) {
    console.error('❌ DB init error:', err.message);
    process.exit(1);
  }
}

module.exports = { pool, initDB };
