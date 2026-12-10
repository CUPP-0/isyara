-- ISYARA MySQL schema
-- Import with phpMyAdmin. Database: isyara
CREATE DATABASE IF NOT EXISTS `isyara` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `isyara`;
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS users (
 id INT AUTO_INCREMENT PRIMARY KEY, uid VARCHAR(191) NOT NULL UNIQUE, email VARCHAR(191) NOT NULL UNIQUE,
 username VARCHAR(1000) NOT NULL, password_hash VARCHAR(1000) NULL, role VARCHAR(1000) NOT NULL DEFAULT 'user',
 avatar_url VARCHAR(1000) NULL, daily_goal_xp INT NOT NULL DEFAULT 50,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY users_email_idx(email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
 id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(191) NOT NULL UNIQUE, name VARCHAR(1000) NOT NULL,
 description VARCHAR(1000) NOT NULL DEFAULT '', sort_order INT NOT NULL DEFAULT 0,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS units (
 id INT AUTO_INCREMENT PRIMARY KEY, category_id INT NULL, title VARCHAR(1000) NOT NULL,
 subtitle VARCHAR(1000) NOT NULL DEFAULT '', description VARCHAR(1000) NOT NULL DEFAULT '',
 cover_image VARCHAR(1000) NULL, accent_color VARCHAR(1000) NOT NULL DEFAULT 'blue',
 sort_order INT NOT NULL DEFAULT 1, is_published TINYINT(1) NOT NULL DEFAULT 1,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY units_sort_idx(sort_order),
 CONSTRAINT units_category_fk FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lessons (
 id INT AUTO_INCREMENT PRIMARY KEY, unit_id INT NOT NULL, title VARCHAR(1000) NOT NULL,
 description VARCHAR(1000) NOT NULL DEFAULT '', xp_reward INT NOT NULL DEFAULT 20,
 sort_order INT NOT NULL DEFAULT 1, estimated_minutes INT NOT NULL DEFAULT 4,
 is_published TINYINT(1) NOT NULL DEFAULT 1, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY lessons_unit_sort_idx(unit_id,sort_order),
 CONSTRAINT lessons_unit_fk FOREIGN KEY(unit_id) REFERENCES units(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS animations (
 id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(191) NOT NULL UNIQUE, title VARCHAR(1000) NOT NULL,
 asset_url VARCHAR(1000) NULL, video_url VARCHAR(1000) NULL, gesture_preset VARCHAR(1000) NOT NULL,
 duration_sec INT NOT NULL DEFAULT 3, is_validated TINYINT(1) NOT NULL DEFAULT 0,
 validator_name VARCHAR(1000) NULL, validation_notes VARCHAR(1000) NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY animations_code_idx(code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vocabularies (
 id INT AUTO_INCREMENT PRIMARY KEY, category_id INT NULL, animation_id INT NULL, word VARCHAR(191) NOT NULL,
 meaning VARCHAR(1000) NOT NULL, pronunciation_hint VARCHAR(1000) NOT NULL DEFAULT '',
 gesture_guide VARCHAR(1000) NOT NULL, handshape_notes VARCHAR(1000) NOT NULL DEFAULT '',
 example_sentence VARCHAR(1000) NOT NULL DEFAULT '', difficulty VARCHAR(1000) NOT NULL DEFAULT 'beginner',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY vocabularies_word_idx(word),
 KEY vocabularies_category_idx(category_id),
 CONSTRAINT vocab_category_fk FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE SET NULL,
 CONSTRAINT vocab_animation_fk FOREIGN KEY(animation_id) REFERENCES animations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS questions (
 id INT AUTO_INCREMENT PRIMARY KEY, lesson_id INT NOT NULL, vocabulary_id INT NULL,
 question_type VARCHAR(1000) NOT NULL, prompt_text VARCHAR(1000) NOT NULL,
 hint_text VARCHAR(1000) NOT NULL DEFAULT '', correct_answer VARCHAR(1000) NOT NULL,
 sort_order INT NOT NULL DEFAULT 1, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY questions_lesson_idx(lesson_id,sort_order),
 CONSTRAINT questions_lesson_fk FOREIGN KEY(lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
 CONSTRAINT questions_vocab_fk FOREIGN KEY(vocabulary_id) REFERENCES vocabularies(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS question_options (
 id INT AUTO_INCREMENT PRIMARY KEY, question_id INT NOT NULL, label VARCHAR(1000) NOT NULL,
 value VARCHAR(1000) NOT NULL, media_url VARCHAR(1000) NULL,
 is_correct TINYINT(1) NOT NULL DEFAULT 0, sort_order INT NOT NULL DEFAULT 1,
 KEY question_options_question_idx(question_id),
 CONSTRAINT options_question_fk FOREIGN KEY(question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lesson_progress (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, lesson_id INT NOT NULL,
 status VARCHAR(1000) NOT NULL DEFAULT 'completed', best_score INT NOT NULL DEFAULT 0,
 correct_count INT NOT NULL DEFAULT 0, wrong_count INT NOT NULL DEFAULT 0,
 xp_awarded TINYINT(1) NOT NULL DEFAULT 0, completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY lesson_progress_user_lesson_uidx(user_id,lesson_id),
 CONSTRAINT progress_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT progress_lesson_fk FOREIGN KEY(lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_answers (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, lesson_id INT NOT NULL, question_id INT NOT NULL,
 submitted_answer VARCHAR(1000) NOT NULL, is_correct TINYINT(1) NOT NULL,
 answered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY user_answers_user_lesson_idx(user_id,lesson_id),
 CONSTRAINT answers_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT answers_lesson_fk FOREIGN KEY(lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
 CONSTRAINT answers_question_fk FOREIGN KEY(question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_stats (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL UNIQUE, total_xp INT NOT NULL DEFAULT 0,
 available_xp INT NOT NULL DEFAULT 0, total_xp_spent INT NOT NULL DEFAULT 0, weekly_xp INT NOT NULL DEFAULT 0,
 level INT NOT NULL DEFAULT 1, current_streak INT NOT NULL DEFAULT 0, longest_streak INT NOT NULL DEFAULT 0,
 hearts INT NOT NULL DEFAULT 5, max_hearts INT NOT NULL DEFAULT 5,
 hearts_updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, last_active_date VARCHAR(1000) NULL,
 today_xp INT NOT NULL DEFAULT 0, today_lessons INT NOT NULL DEFAULT 0, today_questions INT NOT NULL DEFAULT 0,
 today_date VARCHAR(1000) NULL, KEY user_stats_total_xp_idx(total_xp), KEY user_stats_weekly_xp_idx(weekly_xp),
 CONSTRAINT stats_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS daily_missions (
 id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(191) NOT NULL UNIQUE, title VARCHAR(1000) NOT NULL,
 description VARCHAR(1000) NOT NULL, mission_type VARCHAR(1000) NOT NULL, target_count INT NOT NULL,
 xp_bonus INT NOT NULL DEFAULT 15, is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_missions (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, mission_id INT NOT NULL,
 mission_date VARCHAR(191) NOT NULL, progress INT NOT NULL DEFAULT 0,
 is_completed TINYINT(1) NOT NULL DEFAULT 0, xp_claimed TINYINT(1) NOT NULL DEFAULT 0,
 UNIQUE KEY user_missions_user_mission_date_uidx(user_id,mission_id,mission_date),
 CONSTRAINT user_missions_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT user_missions_mission_fk FOREIGN KEY(mission_id) REFERENCES daily_missions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS achievements (
 id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(191) NOT NULL UNIQUE, title VARCHAR(1000) NOT NULL,
 description VARCHAR(1000) NOT NULL, icon_key VARCHAR(1000) NOT NULL, rule_type VARCHAR(1000) NOT NULL,
 rule_target INT NOT NULL DEFAULT 1, xp_bonus INT NOT NULL DEFAULT 25
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_achievements (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, achievement_id INT NOT NULL,
 unlocked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY user_achievements_user_ach_uidx(user_id,achievement_id),
 CONSTRAINT user_achievements_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT user_achievements_achievement_fk FOREIGN KEY(achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS xp_transactions (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, amount INT NOT NULL,
 transaction_type VARCHAR(1000) NOT NULL DEFAULT 'earn', source VARCHAR(1000) NOT NULL,
 description VARCHAR(1000) NOT NULL DEFAULT '', reference_id VARCHAR(1000) NULL,
 reference_key VARCHAR(191) NULL UNIQUE, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY xp_transactions_user_idx(user_id),
 CONSTRAINT xp_transactions_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_favorites (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, vocabulary_id INT NOT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY user_favorites_user_vocab_uidx(user_id,vocabulary_id),
 CONSTRAINT favorites_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT favorites_vocab_fk FOREIGN KEY(vocabulary_id) REFERENCES vocabularies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activity_logs (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NULL, action VARCHAR(1000) NOT NULL,
 details VARCHAR(1000) NOT NULL DEFAULT '', created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY activity_logs_user_idx(user_id),
 CONSTRAINT activity_logs_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS shop_items (
 id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(1000) NOT NULL, slug VARCHAR(191) NOT NULL UNIQUE,
 description VARCHAR(1000) NOT NULL DEFAULT '', category VARCHAR(191) NOT NULL,
 rarity VARCHAR(191) NOT NULL DEFAULT 'common', price_xp INT NOT NULL DEFAULT 0,
 preview_url VARCHAR(1000) NULL, asset_url VARCHAR(1000) NULL, audio_url VARCHAR(1000) NULL,
 preset_key VARCHAR(1000) NOT NULL DEFAULT 'default', metadata_json VARCHAR(1000) NOT NULL DEFAULT '{}',
 is_active TINYINT(1) NOT NULL DEFAULT 1, is_limited TINYINT(1) NOT NULL DEFAULT 0,
 is_featured TINYINT(1) NOT NULL DEFAULT 0, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY shop_items_category_idx(category),
 KEY shop_items_rarity_idx(rarity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_inventory (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, item_id INT NOT NULL,
 purchased_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, purchase_price_xp INT NOT NULL DEFAULT 0,
 source VARCHAR(1000) NOT NULL DEFAULT 'purchase', UNIQUE KEY user_inventory_user_item_uidx(user_id,item_id),
 KEY user_inventory_user_idx(user_id),
 CONSTRAINT inventory_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT inventory_item_fk FOREIGN KEY(item_id) REFERENCES shop_items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_equipped_items (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL UNIQUE, avatar_item_id INT NULL,
 frame_item_id INT NULL, background_item_id INT NULL, decoration_item_id INT NULL,
 effect_item_id INT NULL, music_item_id INT NULL, nameplate_item_id INT NULL, badge_item_id INT NULL,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT equipped_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT equipped_avatar_fk FOREIGN KEY(avatar_item_id) REFERENCES shop_items(id) ON DELETE SET NULL,
 CONSTRAINT equipped_frame_fk FOREIGN KEY(frame_item_id) REFERENCES shop_items(id) ON DELETE SET NULL,
 CONSTRAINT equipped_background_fk FOREIGN KEY(background_item_id) REFERENCES shop_items(id) ON DELETE SET NULL,
 CONSTRAINT equipped_decoration_fk FOREIGN KEY(decoration_item_id) REFERENCES shop_items(id) ON DELETE SET NULL,
 CONSTRAINT equipped_effect_fk FOREIGN KEY(effect_item_id) REFERENCES shop_items(id) ON DELETE SET NULL,
 CONSTRAINT equipped_music_fk FOREIGN KEY(music_item_id) REFERENCES shop_items(id) ON DELETE SET NULL,
 CONSTRAINT equipped_nameplate_fk FOREIGN KEY(nameplate_item_id) REFERENCES shop_items(id) ON DELETE SET NULL,
 CONSTRAINT equipped_badge_fk FOREIGN KEY(badge_item_id) REFERENCES shop_items(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS profile_settings (
 id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL UNIQUE, bio VARCHAR(1000) NOT NULL DEFAULT '',
 is_public TINYINT(1) NOT NULL DEFAULT 1, music_volume INT NOT NULL DEFAULT 65,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT profile_settings_user_fk FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
-- Content/catalog seed data is inserted separately by src/db/seed.ts.
