CREATE TABLE IF NOT EXISTS `package_equipment_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`package_id` int NOT NULL,
	`name` varchar(120) NOT NULL,
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `package_equipment_items_id` PRIMARY KEY(`id`),
	CONSTRAINT `package_equipment_items_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE cascade ON UPDATE no action
);
--> statement-breakpoint
CREATE INDEX `equipment_item_package_idx` ON `package_equipment_items` (`package_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `jamaah_equipment_handovers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jamaah_data_id` int NOT NULL,
	`item_id` int NOT NULL,
	`handed_by` int,
	`handed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `jamaah_equipment_handovers_id` PRIMARY KEY(`id`),
	CONSTRAINT `equipment_handover_jamaah_item_idx` UNIQUE(`jamaah_data_id`,`item_id`),
	CONSTRAINT `jamaah_equipment_handovers_jamaah_data_id_fk` FOREIGN KEY (`jamaah_data_id`) REFERENCES `jamaah_data`(`id`) ON DELETE cascade ON UPDATE no action,
	CONSTRAINT `jamaah_equipment_handovers_item_id_fk` FOREIGN KEY (`item_id`) REFERENCES `package_equipment_items`(`id`) ON DELETE cascade ON UPDATE no action,
	CONSTRAINT `jamaah_equipment_handovers_handed_by_users_id_fk` FOREIGN KEY (`handed_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `jamaah_luggage` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jamaah_data_id` int NOT NULL,
	`code` varchar(32) NOT NULL,
	`created_by` int,
	`created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `jamaah_luggage_id` PRIMARY KEY(`id`),
	CONSTRAINT `jamaah_luggage_code_unique` UNIQUE(`code`),
	CONSTRAINT `jamaah_luggage_jamaah_data_id_fk` FOREIGN KEY (`jamaah_data_id`) REFERENCES `jamaah_data`(`id`) ON DELETE cascade ON UPDATE no action,
	CONSTRAINT `jamaah_luggage_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action
);
--> statement-breakpoint
CREATE INDEX `luggage_jamaah_idx` ON `jamaah_luggage` (`jamaah_data_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `luggage_checkpoints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`package_id` int NOT NULL,
	`location` varchar(160) NOT NULL,
	`checkpoint_at` datetime NOT NULL,
	`notes` text,
	`created_by` int,
	`created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `luggage_checkpoints_id` PRIMARY KEY(`id`),
	CONSTRAINT `luggage_checkpoints_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE cascade ON UPDATE no action,
	CONSTRAINT `luggage_checkpoints_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action
);
--> statement-breakpoint
CREATE INDEX `luggage_checkpoint_package_idx` ON `luggage_checkpoints` (`package_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `luggage_scans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`checkpoint_id` int NOT NULL,
	`luggage_id` int NOT NULL,
	`scanned_by` int,
	`scanned_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `luggage_scans_id` PRIMARY KEY(`id`),
	CONSTRAINT `luggage_scan_checkpoint_luggage_idx` UNIQUE(`checkpoint_id`,`luggage_id`),
	CONSTRAINT `luggage_scans_checkpoint_id_fk` FOREIGN KEY (`checkpoint_id`) REFERENCES `luggage_checkpoints`(`id`) ON DELETE cascade ON UPDATE no action,
	CONSTRAINT `luggage_scans_luggage_id_fk` FOREIGN KEY (`luggage_id`) REFERENCES `jamaah_luggage`(`id`) ON DELETE cascade ON UPDATE no action,
	CONSTRAINT `luggage_scans_scanned_by_users_id_fk` FOREIGN KEY (`scanned_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action
);
