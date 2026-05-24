-- Per-user seed: default categories + ~30 Indian merchant rules.
-- Run after a user has signed up. Replace :user_id with the actual auth.users.id.
-- Or call from a Postgres function triggered on auth.users insert.

-- Usage in SQL editor:
--   set local "request.jwt.claims" = '{"sub": "<USER_UUID>"}';
--   \set user_id '\'<USER_UUID>\''
--   \i seed.sql

with cats as (
  insert into categories (user_id, name, color, is_system) values
    (:user_id, 'Food & Dining',     '#ef4444', true),
    (:user_id, 'Groceries',         '#22c55e', true),
    (:user_id, 'Transport',         '#3b82f6', true),
    (:user_id, 'Shopping',          '#a855f7', true),
    (:user_id, 'Bills & Utilities', '#f59e0b', true),
    (:user_id, 'Entertainment',     '#ec4899', true),
    (:user_id, 'Health',            '#14b8a6', true),
    (:user_id, 'Salary',            '#10b981', true),
    (:user_id, 'Investments',       '#0ea5e9', true),
    (:user_id, 'Transfers',         '#6b7280', true),
    (:user_id, 'Cash & ATM',        '#737373', true),
    (:user_id, 'Other',             '#9ca3af', true)
  returning id, name
)
insert into rules (user_id, priority, match_type, match_value, target_category_id)
select :user_id, p, 'contains', m, (select id from cats where name = c)
from (values
  -- Food & Dining
  (10, 'swiggy',       'Food & Dining'),
  (10, 'zomato',       'Food & Dining'),
  (10, 'eatfit',       'Food & Dining'),
  (15, 'starbucks',    'Food & Dining'),
  -- Groceries
  (20, 'bigbasket',    'Groceries'),
  (20, 'blinkit',      'Groceries'),
  (20, 'zepto',        'Groceries'),
  (20, 'dmart',        'Groceries'),
  (20, 'instamart',    'Groceries'),
  -- Transport
  (30, 'uber',         'Transport'),
  (30, 'olacabs',      'Transport'),
  (30, 'rapido',       'Transport'),
  (30, 'irctc',        'Transport'),
  (30, 'indigo',       'Transport'),
  (30, 'fastag',       'Transport'),
  -- Shopping
  (40, 'amazon',       'Shopping'),
  (40, 'flipkart',     'Shopping'),
  (40, 'myntra',       'Shopping'),
  (40, 'ajio',         'Shopping'),
  -- Bills
  (50, 'electricity',  'Bills & Utilities'),
  (50, 'airtel',       'Bills & Utilities'),
  (50, 'jio',          'Bills & Utilities'),
  (50, 'vi postpaid',  'Bills & Utilities'),
  (50, 'tatapower',    'Bills & Utilities'),
  -- Entertainment
  (60, 'netflix',      'Entertainment'),
  (60, 'hotstar',      'Entertainment'),
  (60, 'spotify',      'Entertainment'),
  (60, 'bookmyshow',   'Entertainment'),
  -- Health
  (70, 'pharmeasy',    'Health'),
  (70, 'apollo',       'Health'),
  (70, '1mg',          'Health'),
  -- Salary / Investments / Transfers
  (5,  'salary',       'Salary'),
  (5,  'neft cr-accenture', 'Salary'),
  (8,  'zerodha',      'Investments'),
  (8,  'groww',        'Investments'),
  (8,  'upstox',       'Investments'),
  (90, 'imps',         'Transfers'),
  (90, 'neft',         'Transfers'),
  (90, 'upi',          'Transfers'),
  (95, 'atm wdl',      'Cash & ATM'),
  (95, 'cash wdl',     'Cash & ATM')
) as r(p, m, c);
