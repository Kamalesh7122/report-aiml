-- ============================================================
-- AIML Reports — Seed Data
-- Run this in Supabase SQL Editor AFTER running schema.sql
-- Creates: 1 Staff, 2 Team Leaders, 2 Team Members
-- Default password for all accounts: Password@123
-- ============================================================

-- Step 1: Insert users into auth.users
-- (The on_auth_user_created trigger will auto-create profiles)

INSERT INTO auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change
) VALUES
-- ── Staff ──────────────────────────────────────────────────
(
  'aaaaaaaa-0001-0001-0001-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'staff.admin@aiml.edu',
  crypt('Password@123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Alice Admin","role":"staff"}',
  NOW(), NOW(), '', '', '', ''
),
-- ── Team Leader 1 ──────────────────────────────────────────
(
  'bbbbbbbb-0002-0002-0002-000000000002',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'leader.raj@aiml.edu',
  crypt('Password@123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Raj Kumar","role":"team_leader"}',
  NOW(), NOW(), '', '', '', ''
),
-- ── Team Leader 2 ──────────────────────────────────────────
(
  'cccccccc-0003-0003-0003-000000000003',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'leader.priya@aiml.edu',
  crypt('Password@123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Priya Sharma","role":"team_leader"}',
  NOW(), NOW(), '', '', '', ''
),
-- ── Team Member 1 ──────────────────────────────────────────
(
  'dddddddd-0004-0004-0004-000000000004',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'member.arun@aiml.edu',
  crypt('Password@123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Arun Venkat","role":"team_member"}',
  NOW(), NOW(), '', '', '', ''
),
-- ── Team Member 2 ──────────────────────────────────────────
(
  'eeeeeeee-0005-0005-0005-000000000005',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'member.divya@aiml.edu',
  crypt('Password@123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Divya Nair","role":"team_member"}',
  NOW(), NOW(), '', '', '', ''
);

-- Step 2: Update roles in profiles
-- (trigger sets role from raw_user_meta_data, but we enforce it here too)

UPDATE profiles SET role = 'staff'       WHERE id = 'aaaaaaaa-0001-0001-0001-000000000001';
UPDATE profiles SET role = 'team_leader' WHERE id = 'bbbbbbbb-0002-0002-0002-000000000002';
UPDATE profiles SET role = 'team_leader' WHERE id = 'cccccccc-0003-0003-0003-000000000003';
UPDATE profiles SET role = 'team_member' WHERE id = 'dddddddd-0004-0004-0004-000000000004';
UPDATE profiles SET role = 'team_member' WHERE id = 'eeeeeeee-0005-0005-0005-000000000005';

-- Step 3: Create two teams, one per leader

INSERT INTO teams (id, name, description, leader_id) VALUES
(
  'f1111111-aaaa-aaaa-aaaa-111111111111',
  'Alpha Team',
  'Focused on Machine Learning models and research',
  'bbbbbbbb-0002-0002-0002-000000000002'
),
(
  'f2222222-bbbb-bbbb-bbbb-222222222222',
  'Beta Team',
  'Focused on Deep Learning and Neural Networks',
  'cccccccc-0003-0003-0003-000000000003'
);

-- Step 4: Assign members to teams
-- Leader 1 (Raj) → Alpha Team; Member 1 (Arun) → Alpha Team
-- Leader 2 (Priya) → Beta Team; Member 2 (Divya) → Beta Team

INSERT INTO team_members (team_id, user_id) VALUES
('f1111111-aaaa-aaaa-aaaa-111111111111', 'bbbbbbbb-0002-0002-0002-000000000002'), -- Raj in Alpha
('f1111111-aaaa-aaaa-aaaa-111111111111', 'dddddddd-0004-0004-0004-000000000004'), -- Arun in Alpha
('f2222222-bbbb-bbbb-bbbb-222222222222', 'cccccccc-0003-0003-0003-000000000003'), -- Priya in Beta
('f2222222-bbbb-bbbb-bbbb-222222222222', 'eeeeeeee-0005-0005-0005-000000000005'); -- Divya in Beta

-- Step 5: Insert sample daily reports for today and yesterday

INSERT INTO daily_reports (user_id, team_id, report_date, what_studied, project_done, notes) VALUES
-- Raj (Leader, Alpha) — today
(
  'bbbbbbbb-0002-0002-0002-000000000002',
  'f1111111-aaaa-aaaa-aaaa-111111111111',
  CURRENT_DATE,
  'Reviewed transformer architecture papers — Attention Is All You Need & BERT fundamentals.',
  'Set up training pipeline for the sentiment analysis module. Integrated tokenizer with HuggingFace.',
  'Need GPU quota increase for next sprint.'
),
-- Arun (Member, Alpha) — today
(
  'dddddddd-0004-0004-0004-000000000004',
  'f1111111-aaaa-aaaa-aaaa-111111111111',
  CURRENT_DATE,
  'Studied Python data preprocessing with Pandas — handling missing values, normalization techniques.',
  'Cleaned and merged the dataset CSV files for the sentiment analysis project. 12k rows processed.',
  'Faced issues with encoding in some files, resolved using UTF-8-sig.'
),
-- Priya (Leader, Beta) — today
(
  'cccccccc-0003-0003-0003-000000000003',
  'f2222222-bbbb-bbbb-bbbb-222222222222',
  CURRENT_DATE,
  'Deep dive into Convolutional Neural Networks — filter visualization, pooling layers, batch normalization.',
  'Defined model architecture for image classification task. Implemented ResNet-18 baseline in PyTorch.',
  ''
),
-- Divya (Member, Beta) — today
(
  'eeeeeeee-0005-0005-0005-000000000005',
  'f2222222-bbbb-bbbb-bbbb-222222222222',
  CURRENT_DATE,
  'Studied OpenCV basics — image loading, resizing, grayscale conversion, edge detection with Canny.',
  'Wrote image preprocessing utility functions. Tested on 200 sample images from dataset.',
  'Plan to add data augmentation tomorrow.'
),
-- Raj (Leader, Alpha) — yesterday
(
  'bbbbbbbb-0002-0002-0002-000000000002',
  'f1111111-aaaa-aaaa-aaaa-111111111111',
  CURRENT_DATE - 1,
  'Studied fine-tuning strategies for pre-trained language models. Read about LoRA and PEFT techniques.',
  'Designed data labeling schema and documented annotation guidelines for the team.',
  ''
),
-- Divya (Member, Beta) — yesterday
(
  'eeeeeeee-0005-0005-0005-000000000005',
  'f2222222-bbbb-bbbb-bbbb-222222222222',
  CURRENT_DATE - 1,
  'Learned about train/validation/test splits and cross-validation techniques.',
  'Split the image dataset into 80/10/10 ratio. Verified class distribution with matplotlib.',
  'Class imbalance noticed in category 3 — flagged for leader review.'
);

-- ============================================================
-- Summary of created accounts
-- ============================================================
-- Role         | Name           | Email                    | Password
-- -------------|----------------|--------------------------|---------------
-- Staff        | Alice Admin    | staff.admin@aiml.edu     | Password@123
-- Team Leader  | Raj Kumar      | leader.raj@aiml.edu      | Password@123  (Alpha Team)
-- Team Leader  | Priya Sharma   | leader.priya@aiml.edu    | Password@123  (Beta Team)
-- Team Member  | Arun Venkat    | member.arun@aiml.edu     | Password@123  (Alpha Team)
-- Team Member  | Divya Nair     | member.divya@aiml.edu    | Password@123  (Beta Team)
-- ============================================================
