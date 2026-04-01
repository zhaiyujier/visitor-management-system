const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// 确保数据库目录存在
const dbDir = path.join(__dirname, '..', 'database');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'visitor.db');

// 读取 SQL 文件
const schemaSQL = fs.readFileSync(path.join(dbDir, 'schema.sql'), 'utf8');

// 连接数据库并执行
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('数据库连接失败:', err);
        process.exit(1);
    }
    console.log('数据库连接成功');
});

// 执行建表语句
db.exec(schemaSQL, (err) => {
    if (err) {
        console.error('数据库初始化失败:', err);
        process.exit(1);
    }
    console.log('数据库初始化成功！');
    console.log('已创建表: employees, visitors, appointments');
    console.log('已插入示例员工数据');
    db.close();
});
