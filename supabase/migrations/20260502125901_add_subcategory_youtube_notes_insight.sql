/*
  # Add subcategory, youtube_url, notes_url, insight columns

  1. Modified Tables
    - `problems`
      - Add `subcategory` (text) - 'Easy' | 'Medium' | 'Hard' | 'Expert'
      - Add `youtube_url` (text, nullable) - YouTube resource link
      - Add `notes_url` (text, nullable) - Notes/article resource link
      - Rename `resource_url` to `insight` (text, nullable) - insight/pattern description
      - Remove `practice_url` (replaced by youtube_url + notes_url)

  2. Notes
    - subcategory defaults to the problem's difficulty for existing rows
    - resource_url is repurposed as insight (text description, not URL)
    - practice_url is dropped and replaced by youtube_url and notes_url
*/

-- Add new columns
ALTER TABLE problems ADD COLUMN IF NOT EXISTS subcategory text DEFAULT 'Medium' CHECK (subcategory IN ('Easy', 'Medium', 'Hard', 'Expert'));
ALTER TABLE problems ADD COLUMN IF NOT EXISTS youtube_url text;
ALTER TABLE problems ADD COLUMN IF NOT EXISTS notes_url text;
ALTER TABLE problems ADD COLUMN IF NOT EXISTS insight text;

-- Migrate existing data: set subcategory = difficulty, insight = resource_url
UPDATE problems SET subcategory = difficulty WHERE subcategory = 'Medium' AND difficulty != 'Medium';
UPDATE problems SET insight = resource_url WHERE insight IS NULL AND resource_url IS NOT NULL;

-- Drop old columns
ALTER TABLE problems DROP COLUMN IF EXISTS resource_url;
ALTER TABLE problems DROP COLUMN IF EXISTS practice_url;
