CREATE TABLE `vault_settings` (
  `id` text PRIMARY KEY NOT NULL,
  `salt` text NOT NULL,
  `key_hash` text NOT NULL,
  `created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `credentials` (
  `id` text PRIMARY KEY NOT NULL,
  `category` text NOT NULL DEFAULT 'Login',
  `name` text NOT NULL,
  `username` text NOT NULL DEFAULT '',
  `encrypted_data` text NOT NULL,
  `iv` text NOT NULL,
  `tag` text NOT NULL,
  `url` text NOT NULL DEFAULT '',
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
