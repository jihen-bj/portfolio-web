-- ============================================================
--  Portfolio Database Schema v3 — Mohamed Gemaay
--  Compatible with existing DB (safe to re-run)
-- ============================================================

-- Admin table
CREATE TABLE IF NOT EXISTS admin (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(255) DEFAULT 'Admin',
  email      VARCHAR(255) NOT NULL,
  password   VARCHAR(255) NOT NULL,
  role       VARCHAR(50)  DEFAULT 'admin',
  created_at TIMESTAMP    DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_admin_email ON admin(email);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id           SERIAL PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  short_desc   TEXT,
  description  TEXT,
  image_url    VARCHAR(500),
  link         VARCHAR(500),
  tags         TEXT[],
  company      VARCHAR(255),
  date_project VARCHAR(100),
  start_date   DATE,
  created_at   TIMESTAMP DEFAULT NOW(),
  updated_at   TIMESTAMP DEFAULT NOW()
);

-- Skills table
CREATE TABLE IF NOT EXISTS skills (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  description TEXT,
  icon        VARCHAR(10)  DEFAULT '⚙️',
  image_url   VARCHAR(500),
  file_url    VARCHAR(500),
  color       VARCHAR(20)  DEFAULT '#4BBAB5',
  sort_order  INTEGER      DEFAULT 0,
  updated_at  TIMESTAMP    DEFAULT NOW(),
  created_at  TIMESTAMP    DEFAULT NOW()
);

-- Certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(255) NOT NULL,
  description   TEXT,
  image_url     VARCHAR(500),
  date_obtained VARCHAR(100),
  issuer        VARCHAR(255),
  created_at    TIMESTAMP DEFAULT NOW()
);

-- CV sections table
CREATE TABLE IF NOT EXISTS cv_sections (
  id         SERIAL PRIMARY KEY,
  section    VARCHAR(100) NOT NULL,
  content    TEXT         NOT NULL,
  sort_order INTEGER      DEFAULT 0,
  updated_at TIMESTAMP    DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_cv_section ON cv_sections(section);

-- Site settings table
CREATE TABLE IF NOT EXISTS site_settings (
  id         SERIAL PRIMARY KEY,
  key        VARCHAR(100) NOT NULL,
  value      TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_settings_key ON site_settings(key);

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id            SERIAL PRIMARY KEY,
  visitor_name  VARCHAR(255) NOT NULL,
  visitor_email VARCHAR(255) NOT NULL,
  status        VARCHAR(50)  DEFAULT 'open',
  is_blocked    BOOLEAN      DEFAULT FALSE,
  is_reported   BOOLEAN      DEFAULT FALSE,
  created_at    TIMESTAMP    DEFAULT NOW(),
  updated_at    TIMESTAMP    DEFAULT NOW()
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id              SERIAL  PRIMARY KEY,
  conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
  sender          VARCHAR(20) NOT NULL,
  content         TEXT        NOT NULL,
  created_at      TIMESTAMP   DEFAULT NOW()
);

-- Likes table
CREATE TABLE IF NOT EXISTS likes (
  id         SERIAL  PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  visitor_ip VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_like ON likes(project_id, visitor_ip);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
  id           SERIAL  PRIMARY KEY,
  project_id   INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  author_name  VARCHAR(255) NOT NULL,
  author_email VARCHAR(255),
  content      TEXT         NOT NULL,
  is_approved  BOOLEAN      DEFAULT TRUE,
  created_at   TIMESTAMP    DEFAULT NOW()
);

-- Visitor log table
CREATE TABLE IF NOT EXISTS visitor_log (
  id         SERIAL PRIMARY KEY,
  ip         VARCHAR(100),
  page       VARCHAR(255),
  user_agent TEXT,
  visited_at TIMESTAMP DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id         SERIAL PRIMARY KEY,
  type       VARCHAR(50) NOT NULL,
  title      VARCHAR(255),
  body       TEXT,
  is_read    BOOLEAN   DEFAULT FALSE,
  ref_id     INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_messages_conv    ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_likes_project    ON likes(project_id);
CREATE INDEX IF NOT EXISTS idx_comments_project ON comments(project_id);
CREATE INDEX IF NOT EXISTS idx_notif_read       ON notifications(is_read);

