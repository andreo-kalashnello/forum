import db from "./database.js";

const checkConstraints = async () => {
  try {
    await db.connect();
    
    console.log('📊 Checking favorites table constraints...\n');
    
    const [constraints] = await db.query(`
      SELECT 
        CONSTRAINT_NAME,
        CONSTRAINT_TYPE,
        TABLE_NAME
      FROM information_schema.TABLE_CONSTRAINTS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'favorites'
    `, [process.env.DB_NAME]);
    
    console.log('Constraints:');
    console.log(constraints);
    
    console.log('\n📊 Checking foreign keys...\n');
    
    const [fks] = await db.query(`
      SELECT 
        CONSTRAINT_NAME,
        COLUMN_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME,
        UPDATE_RULE,
        DELETE_RULE
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'favorites' AND REFERENCED_TABLE_NAME IS NOT NULL
    `, [process.env.DB_NAME]);
    
    console.log('Foreign Keys:');
    console.log(fks);
    
    await db.close();
  } catch (error) {
    console.error('❌ Error:', error);
    await db.close();
    process.exit(1);
  }
};

checkConstraints();
