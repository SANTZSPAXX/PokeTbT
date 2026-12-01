CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS characters (id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), name TEXT NOT NULL, level INTEGER NOT NULL DEFAULT 1, xp INTEGER NOT NULL DEFAULT 0, coins INTEGER NOT NULL DEFAULT 100, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS creatures (id TEXT PRIMARY KEY, character_id TEXT NOT NULL REFERENCES characters(id), species_id TEXT NOT NULL, level INTEGER NOT NULL DEFAULT 1, hp INTEGER NOT NULL, max_hp INTEGER NOT NULL, rarity TEXT NOT NULL DEFAULT 'common', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS inventory (id TEXT PRIMARY KEY, character_id TEXT NOT NULL REFERENCES characters(id), item_id TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS market_listings (id TEXT PRIMARY KEY, seller_character_id TEXT NOT NULL REFERENCES characters(id), asset_type TEXT NOT NULL, asset_id TEXT NOT NULL, price INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'gold', status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_characters_account ON characters(account_id);
CREATE INDEX IF NOT EXISTS idx_creatures_owner ON creatures(character_id);
CREATE INDEX IF NOT EXISTS idx_inventory_owner ON inventory(character_id);
CREATE INDEX IF NOT EXISTS idx_market_status_currency ON market_listings(status,currency);