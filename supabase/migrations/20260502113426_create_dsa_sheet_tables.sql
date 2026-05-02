/*
  # DSA Sheet Tracker - Initial Schema

  1. New Tables
    - `topics` - DSA topic categories (Arrays, Linked Lists, etc.)
      - `id` (uuid, primary key)
      - `name` (text)
      - `icon` (text) - icon identifier
      - `order_index` (int) - for ordering in sidebar
    - `problems` - Individual DSA problems
      - `id` (uuid, primary key)
      - `topic_id` (uuid, FK to topics)
      - `title` (text)
      - `difficulty` (text) - 'Easy' | 'Medium' | 'Hard'
      - `resource_url` (text, nullable) - article/video link
      - `practice_url` (text, nullable) - LeetCode/GFG link
      - `order_index` (int)
    - `user_progress` - Per-user problem progress
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK to auth.users)
      - `problem_id` (uuid, FK to problems)
      - `status` (text) - 'done' | 'revision' | null
      - `note` (text, nullable)
      - `starred` (boolean)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Public read access on topics and problems
    - User-scoped read/write on user_progress
*/

CREATE TABLE IF NOT EXISTS topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon text NOT NULL DEFAULT 'code',
  order_index int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS problems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id uuid NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  title text NOT NULL,
  difficulty text NOT NULL DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  resource_url text,
  practice_url text,
  order_index int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id uuid NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  status text CHECK (status IN ('done', 'revision')),
  note text DEFAULT '',
  starred boolean DEFAULT false,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, problem_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_problems_topic_id ON problems(topic_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_problem_id ON user_progress(problem_id);

-- RLS
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

-- Topics: public read
CREATE POLICY "Anyone can read topics"
  ON topics FOR SELECT
  TO anon, authenticated
  USING (true);

-- Problems: public read
CREATE POLICY "Anyone can read problems"
  ON problems FOR SELECT
  TO anon, authenticated
  USING (true);

-- User progress: owner only
CREATE POLICY "Users can read own progress"
  ON user_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress"
  ON user_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress"
  ON user_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own progress"
  ON user_progress FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
