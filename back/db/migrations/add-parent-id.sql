
ALTER TABLE comments 
ADD COLUMN IF NOT EXISTS parentId VARCHAR(36) NULL AFTER postId;

ALTER TABLE comments 
ADD CONSTRAINT fk_parent_comment FOREIGN KEY (parentId) REFERENCES comments(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_parent ON comments(parentId);

DESCRIBE comments;
