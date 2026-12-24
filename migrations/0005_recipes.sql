CREATE TABLE `recipe_products` (
	`id` text PRIMARY KEY NOT NULL,
	`recipe_id` text NOT NULL,
	`product_id` text NOT NULL,
	FOREIGN KEY (`recipe_id`) REFERENCES `recipes`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `recipe_products_uq` ON `recipe_products` (`recipe_id`,`product_id`);--> statement-breakpoint
CREATE INDEX `recipe_products_product_idx` ON `recipe_products` (`product_id`);--> statement-breakpoint
CREATE TABLE `recipes` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`minutes` integer NOT NULL,
	`servings` integer NOT NULL,
	`cover` text NOT NULL,
	`video` text DEFAULT '' NOT NULL,
	`steps` text NOT NULL,
	`groceries` text DEFAULT '[]' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `recipes_slug_uq` ON `recipes` (`slug`);--> statement-breakpoint
CREATE INDEX `recipes_list_idx` ON `recipes` (`deleted_at`,`status`,`position`);--> statement-breakpoint
CREATE INDEX `recipes_admin_idx` ON `recipes` (`deleted_at`,`position`);