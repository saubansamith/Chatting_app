/*
  # Create chat database schema

  1. New Tables
    - `chat_rooms`
      - `id` (uuid, primary key)
      - `name` (text, unique, not null) - Room name like 'General', 'Tech', etc
      - `created_at` (timestamp)
      - `description` (text) - Optional room description
    
    - `chat_messages`
      - `id` (uuid, primary key)
      - `room_id` (uuid, foreign key to chat_rooms)
      - `username` (text, not null)
      - `message` (text, not null)
      - `created_at` (timestamp)
    
    - `message_reads`
      - `id` (uuid, primary key)
      - `message_id` (uuid, foreign key to chat_messages)
      - `username` (text, not null)
      - `read_at` (timestamp)

  2. Indexes
    - Index on chat_messages(room_id, created_at) for efficient message retrieval
    - Index on message_reads(message_id) for read receipt tracking

  3. Security
    - Enable RLS on all tables
    - Allow public read access to chat data (messages are public)
    - Allow authenticated/public message insertion
*/

CREATE TABLE IF NOT EXISTS chat_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
  username text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS message_reads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
  username text NOT NULL,
  read_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_room_created 
  ON chat_messages(room_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_message_reads_message 
  ON message_reads(message_id);

ALTER TABLE chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Chat rooms are publicly readable"
  ON chat_rooms FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Chat messages are publicly readable"
  ON chat_messages FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert messages"
  ON chat_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Message reads are publicly readable"
  ON message_reads FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert read receipts"
  ON message_reads FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
