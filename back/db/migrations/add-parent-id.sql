-- Добавление parentId в таблицу comments для вложенных ответов
-- Дата: 2025-10-21

ALTER TABLE comments 
ADD COLUMN IF NOT EXISTS parentId VARCHAR(36) NULL AFTER postId;

-- Добавляем внешний ключ и индекс
ALTER TABLE comments 
ADD CONSTRAINT fk_parent_comment FOREIGN KEY (parentId) REFERENCES comments(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_parent ON comments(parentId);

-- Проверка структуры таблицы
DESCRIBE comments;
