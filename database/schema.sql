-- 访客管理系统数据库结构

-- 员工表
CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    department TEXT,
    phone TEXT,
    email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 访客表
CREATE TABLE IF NOT EXISTS visitors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    id_card TEXT,
    company TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 预约记录表
CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visitor_id INTEGER NOT NULL,
    employee_id INTEGER NOT NULL,
    visit_date DATE NOT NULL,
    visit_time TIME,
    purpose TEXT,
    status TEXT DEFAULT 'pending', -- pending, checked_in, checked_out, cancelled
    qr_code TEXT UNIQUE,
    checkin_at DATETIME,
    checkout_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (visitor_id) REFERENCES visitors(id),
    FOREIGN KEY (employee_id) REFERENCES employees(id)
);

-- 插入示例数据
INSERT INTO employees (name, department, phone) VALUES 
    ('张三', '技术部', '13800138001'),
    ('李四', '人事部', '13800138002'),
    ('王五', '市场部', '13800138003');
