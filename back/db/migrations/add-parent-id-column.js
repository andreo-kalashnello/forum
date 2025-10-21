import mysql from 'mysql2/promise';

async function addParentIdColumn() {
  let connection;
  
  try {
    console.log('🔄 Connecting to database...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'forum_db',
    });

    console.log('✅ Connected to database');

    // Проверяем существует ли уже колонка
    console.log('📝 Checking if parentId column exists...');
    const [columns] = await connection.query(
      `SHOW COLUMNS FROM comments LIKE 'parentId'`
    );

    if (columns.length > 0) {
      console.log('⚠️  Column parentId already exists, skipping...');
      return;
    }

    console.log('🔄 Adding parentId column to comments table...');
    
    // Добавляем колонку
    await connection.query(`
      ALTER TABLE comments 
      ADD COLUMN parentId VARCHAR(36) NULL AFTER postId
    `);
    
    console.log('✅ Column parentId added');

    // Добавляем внешний ключ
    console.log('🔄 Adding foreign key constraint...');
    await connection.query(`
      ALTER TABLE comments 
      ADD CONSTRAINT fk_parent_comment 
      FOREIGN KEY (parentId) REFERENCES comments(id) ON DELETE CASCADE
    `);
    
    console.log('✅ Foreign key constraint added');

    // Добавляем индекс
    console.log('🔄 Adding index...');
    await connection.query(`
      CREATE INDEX idx_parent ON comments(parentId)
    `);
    
    console.log('✅ Index added');

    // Показываем итоговую структуру
    console.log('\n📊 Final table structure:');
    const [structure] = await connection.query('DESCRIBE comments');
    console.table(structure);

    console.log('\n✅ Migration completed successfully!');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    if (error.sqlMessage) {
      console.error('SQL Error:', error.sqlMessage);
    }
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Запускаем миграцию
addParentIdColumn()
  .then(() => {
    console.log('\n🎉 All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Process failed:', error);
    process.exit(1);
  });
