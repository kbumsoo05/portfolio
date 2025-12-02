-- 학번_schema.sql (MINIMAL + Project Images)
SET NAMES utf8mb4;
SET time_zone = '+09:00';

DROP DATABASE IF EXISTS portfolio_db;
CREATE DATABASE portfolio_db
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE portfolio_db;

-- 1) 관리자(본인) 계정
CREATE TABLE users (
  user_id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email          VARCHAR(255) NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  display_name   VARCHAR(100) NOT NULL,
  bio            TEXT NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- 2) 프로젝트
CREATE TABLE projects (
  project_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id        BIGINT UNSIGNED NOT NULL,
  title          VARCHAR(150) NOT NULL,
  summary        TEXT NULL,
  tech_stack     VARCHAR(255) NULL,    -- 간단 표기 "Node, EJS, MySQL"
  repo_url       VARCHAR(500) NULL,
  live_url       VARCHAR(500) NULL,
  thumbnail_url  VARCHAR(500) NULL,    -- 목록 썸네일(대표 1장)
  started_at     DATE NULL,
  ended_at       DATE NULL,
  is_published   TINYINT(1) NOT NULL DEFAULT 1,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id),
  KEY idx_projects_user (user_id),
  CONSTRAINT fk_projects_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- (추가) 프로젝트 이미지 갤러리
CREATE TABLE project_images (
  project_image_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id       BIGINT UNSIGNED NOT NULL,
  image_url        VARCHAR(500) NOT NULL,
  caption          VARCHAR(200) NULL,
  display_order    INT NOT NULL DEFAULT 0,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project_image_id),
  KEY idx_projimg_project (project_id),
  KEY idx_projimg_order (project_id, display_order),
  CONSTRAINT fk_projimg_project
    FOREIGN KEY (project_id) REFERENCES projects(project_id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3) 스킬(카테고리)
CREATE TABLE skill_categories (
  category_id    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name           VARCHAR(60) NOT NULL,
  display_order  INT NOT NULL DEFAULT 0,
  PRIMARY KEY (category_id),
  UNIQUE KEY uq_skill_cat_name (name)
) ENGINE=InnoDB;

CREATE TABLE skills (
  skill_id       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id        BIGINT UNSIGNED NOT NULL,
  category_id    BIGINT UNSIGNED NOT NULL,
  name           VARCHAR(80) NOT NULL,                 -- React, Node.js...
  level          TINYINT UNSIGNED NOT NULL DEFAULT 3,  -- 1~5
  display_order  INT NOT NULL DEFAULT 0,
  PRIMARY KEY (skill_id),
  KEY idx_skills_user (user_id),
  KEY idx_skills_cat (category_id),
  CONSTRAINT fk_skills_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_skills_category
    FOREIGN KEY (category_id) REFERENCES skill_categories(category_id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4) 연락 폼 메시지 저장
CREATE TABLE contact_messages (
  message_id   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(255) NOT NULL,
  subject      VARCHAR(150) NULL,
  message      TEXT NOT NULL,
  is_read      TINYINT(1) NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (message_id),
  KEY idx_msg_isread (is_read, created_at)
) ENGINE=InnoDB;

-- 기본 카테고리 데이터
INSERT INTO skill_categories(name, display_order) VALUES
('Frontend', 1), ('Backend', 2), ('Database', 3), ('DevOps', 4), ('Tools', 5);