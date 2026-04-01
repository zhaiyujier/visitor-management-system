const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ==================== 内存数据库 ====================
const db = {
  employees: [
    { id: 1, name: '张三', department: '技术部', phone: '13800138001' },
    { id: 2, name: '李四', department: '人事部', phone: '13800138002' },
    { id: 3, name: '王五', department: '市场部', phone: '13800138003' }
  ],
  visitors: [],
  appointments: []
};

let visitorIdCounter = 1;
let appointmentIdCounter = 1;

// ==================== API 路由 ====================

// 获取所有员工
app.get('/api/employees', (req, res) => {
  res.json({ data: db.employees });
});

// 创建预约
app.post('/api/appointments', async (req, res) => {
  const { visitorName, visitorPhone, visitorCompany, employeeId, visitDate, visitTime, purpose } = req.body;
  
  try {
    // 1. 先创建或获取访客
    let visitor = db.visitors.find(v => v.phone === visitorPhone);
    let visitorId;
    
    if (visitor) {
      visitorId = visitor.id;
      // 更新访客信息
      visitor.name = visitorName;
      if (visitorCompany) visitor.company = visitorCompany;
    } else {
      visitorId = visitorIdCounter++;
      db.visitors.push({
        id: visitorId,
        name: visitorName,
        phone: visitorPhone,
        company: visitorCompany || null
      });
    }
    
    // 2. 生成二维码
    const qrCode = uuidv4();
    
    // 3. 创建预约
    const appointmentId = appointmentIdCounter++;
    const appointment = {
      id: appointmentId,
      visitor_id: visitorId,
      employee_id: parseInt(employeeId),
      visit_date: visitDate,
      visit_time: visitTime || null,
      purpose: purpose || null,
      status: 'pending',
      qr_code: qrCode,
      checkin_at: null,
      checkout_at: null,
      created_at: new Date().toISOString()
    };
    
    db.appointments.push(appointment);
    
    res.json({ 
      success: true, 
      data: { 
        appointmentId, 
        qrCode,
        message: '预约创建成功' 
      } 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取预约列表
app.get('/api/appointments', (req, res) => {
  const { status, date } = req.query;
  
  let appointments = db.appointments.map(a => {
    const visitor = db.visitors.find(v => v.id === a.visitor_id);
    const employee = db.employees.find(e => e.id === a.employee_id);
    return {
      ...a,
      visitor_name: visitor?.name,
      visitor_phone: visitor?.phone,
      visitor_company: visitor?.company,
      employee_name: employee?.name,
      employee_department: employee?.department
    };
  });
  
  if (status) {
    appointments = appointments.filter(a => a.status === status);
  }
  if (date) {
    appointments = appointments.filter(a => a.visit_date === date);
  }
  
  // 按创建时间倒序
  appointments.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  
  res.json({ data: appointments });
});

// 获取预约详情（通过二维码）
app.get('/api/appointments/qr/:qrCode', (req, res) => {
  const { qrCode } = req.params;
  
  const appointment = db.appointments.find(a => a.qr_code === qrCode);
  
  if (!appointment) {
    res.status(404).json({ error: '预约不存在' });
    return;
  }
  
  const visitor = db.visitors.find(v => v.id === appointment.visitor_id);
  const employee = db.employees.find(e => e.id === appointment.employee_id);
  
  res.json({ 
    data: {
      ...appointment,
      visitor_name: visitor?.name,
      visitor_phone: visitor?.phone,
      visitor_company: visitor?.company,
      employee_name: employee?.name,
      employee_department: employee?.department
    }
  });
});

// 访客签到
app.post('/api/appointments/:id/checkin', (req, res) => {
  const { id } = req.params;
  
  const appointment = db.appointments.find(a => a.id === parseInt(id));
  
  if (!appointment) {
    res.status(404).json({ error: '预约不存在' });
    return;
  }
  
  if (appointment.status !== 'pending') {
    res.status(400).json({ error: '预约不存在或已签到' });
    return;
  }
  
  appointment.status = 'checked_in';
  appointment.checkin_at = new Date().toISOString();
  
  res.json({ success: true, message: '签到成功' });
});

// 访客签出
app.post('/api/appointments/:id/checkout', (req, res) => {
  const { id } = req.params;
  
  const appointment = db.appointments.find(a => a.id === parseInt(id));
  
  if (!appointment) {
    res.status(404).json({ error: '预约不存在' });
    return;
  }
  
  if (appointment.status !== 'checked_in') {
    res.status(400).json({ error: '预约不存在或未签到' });
    return;
  }
  
  appointment.status = 'checked_out';
  appointment.checkout_at = new Date().toISOString();
  
  res.json({ success: true, message: '签出成功' });
});

// 生成二维码图片
app.get('/api/qrcode/:qrCode', async (req, res) => {
  const { qrCode } = req.params;
  try {
    const qrDataUrl = await QRCode.toDataURL(qrCode, { width: 300 });
    const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, '');
    const imgBuffer = Buffer.from(base64Data, 'base64');
    
    res.setHeader('Content-Type', 'image/png');
    res.send(imgBuffer);
  } catch (error) {
    res.status(500).json({ error: '二维码生成失败' });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log('内存数据库已初始化');
  console.log('示例员工: 张三(技术部), 李四(人事部), 王五(市场部)');
});

module.exports = app;
