// ===== 科室列表 =====
export const departments = [
  '内科', '外科', '儿科', '妇产科', '骨科', '眼科', '耳鼻喉科', '皮肤科', '神经内科', '心内科', '消化内科', '呼吸内科'
]

// ===== 医生数据 =====
export const doctors = [
  { id: 1, name: '张明', gender: '男', age: 45, department: '内科', title: '主任医师', specialty: '心血管疾病', phone: '13800001001', schedule: '周一、周三、周五', consultationFee: 50 },
  { id: 2, name: '李红', gender: '女', age: 38, department: '外科', title: '副主任医师', specialty: '普外科手术', phone: '13800001002', schedule: '周二、周四、周六', consultationFee: 30 },
  { id: 3, name: '王建国', gender: '男', age: 50, department: '儿科', title: '主任医师', specialty: '儿童呼吸道疾病', phone: '13800001003', schedule: '周一至周五', consultationFee: 50 },
  { id: 4, name: '陈芳', gender: '女', age: 42, department: '妇产科', title: '主任医师', specialty: '高危妊娠管理', phone: '13800001004', schedule: '周一、周三、周五', consultationFee: 50 },
  { id: 5, name: '刘伟', gender: '男', age: 35, department: '骨科', title: '主治医师', specialty: '关节置换手术', phone: '13800001005', schedule: '周二、周四', consultationFee: 20 },
  { id: 6, name: '赵雪', gender: '女', age: 40, department: '眼科', title: '副主任医师', specialty: '白内障手术', phone: '13800001006', schedule: '周一至周六', consultationFee: 30 },
  { id: 7, name: '周文博', gender: '男', age: 48, department: '神经内科', title: '主任医师', specialty: '脑血管疾病', phone: '13800001007', schedule: '周一、周三、周五', consultationFee: 50 },
  { id: 8, name: '孙丽华', gender: '女', age: 36, department: '消化内科', title: '主治医师', specialty: '胃肠疾病', phone: '13800001008', schedule: '周二、周四、周六', consultationFee: 20 },
]

// ===== 患者数据 =====
export const patients = [
  { id: 1, name: '张三', gender: '男', age: 32, phone: '13900002001', idCard: '110101199001011234', address: '北京市朝阳区建国路88号', bloodType: 'A', allergy: '青霉素' },
  { id: 2, name: '李梅', gender: '女', age: 28, phone: '13900002002', idCard: '110101199501021234', address: '北京市海淀区中关村大街1号', bloodType: 'B', allergy: '无' },
  { id: 3, name: '王强', gender: '男', age: 55, phone: '13900002003', idCard: '110101196801031234', address: '北京市西城区金融街15号', bloodType: 'O', allergy: '磺胺类' },
  { id: 4, name: '赵丽', gender: '女', age: 41, phone: '13900002004', idCard: '110101198201041234', address: '北京市东城区王府井大街200号', bloodType: 'AB', allergy: '无' },
  { id: 5, name: '刘洋', gender: '男', age: 7, phone: '13900002005', idCard: '110101201601051234', address: '北京市丰台区丽泽路66号', bloodType: 'B', allergy: '头孢类' },
]

// ===== 药品数据 =====
export const drugs = [
  { id: 1, name: '阿莫西林胶囊', type: '西药', spec: '0.5g×24粒/盒', unit: '盒', price: 18.50, stock: 200, manufacturer: '华北制药', category: '抗生素' },
  { id: 2, name: '布洛芬缓释胶囊', type: '西药', spec: '0.3g×20粒/盒', unit: '盒', price: 24.80, stock: 150, manufacturer: '中美史克', category: '解热镇痛' },
  { id: 3, name: '氨氯地平片', type: '西药', spec: '5mg×28片/盒', unit: '盒', price: 45.00, stock: 80, manufacturer: '辉瑞制药', category: '降压药' },
  { id: 4, name: '连花清瘟颗粒', type: '中成药', spec: '6g×10袋/盒', unit: '盒', price: 29.80, stock: 300, manufacturer: '以岭药业', category: '清热解毒' },
  { id: 5, name: '丹参滴丸', type: '中成药', spec: '27mg×180丸/瓶', unit: '瓶', price: 35.00, stock: 120, manufacturer: '天士力', category: '活血化瘀' },
  { id: 6, name: '黄芪', type: '中草药', spec: '1kg/袋', unit: '克', price: 0.15, stock: 5000, manufacturer: '同仁堂', category: '补气药' },
  { id: 7, name: '当归', type: '中草药', spec: '500g/袋', unit: '克', price: 0.25, stock: 3000, manufacturer: '同仁堂', category: '补血药' },
  { id: 8, name: '二甲双胍片', type: '西药', spec: '0.5g×60片/瓶', unit: '瓶', price: 32.00, stock: 45, manufacturer: '中美施贵宝', category: '降糖药' },
  { id: 9, name: '头孢克洛胶囊', type: '西药', spec: '0.25g×12粒/盒', unit: '盒', price: 42.00, stock: 60, manufacturer: '广州白云山', category: '抗生素' },
  { id: 10, name: '板蓝根颗粒', type: '中成药', spec: '10g×20袋/包', unit: '包', price: 16.00, stock: 500, manufacturer: '白云山', category: '清热解毒' },
]

// ===== 处方模板 =====
export const prescriptionTemplates = [
  { id: 1, name: '上呼吸道感染-成人', diagnosis: '急性上呼吸道感染', drugs: [
    { drugId: 4, drugName: '连花清瘟颗粒', dosage: '6g', frequency: 'tid', days: 5, amount: 2 },
    { drugId: 2, drugName: '布洛芬缓释胶囊', dosage: '0.3g', frequency: 'bid', days: 3, amount: 1 },
  ]},
  { id: 2, name: '高血压-常规', diagnosis: '原发性高血压', drugs: [
    { drugId: 3, drugName: '氨氯地平片', dosage: '5mg', frequency: 'qd', days: 28, amount: 1 },
  ]},
  { id: 3, name: '细菌性咽炎', diagnosis: '急性细菌性咽炎', drugs: [
    { drugId: 1, drugName: '阿莫西林胶囊', dosage: '0.5g', frequency: 'tid', days: 7, amount: 1 },
    { drugId: 10, drugName: '板蓝根颗粒', dosage: '10g', frequency: 'tid', days: 5, amount: 1 },
  ]},
]

// ===== 检验检查项目 =====
export const examItems = [
  { id: 1, name: '血常规', category: '检验', price: 25, department: '检验科' },
  { id: 2, name: '尿常规', category: '检验', price: 20, department: '检验科' },
  { id: 3, name: '肝功能全套', category: '检验', price: 120, department: '检验科' },
  { id: 4, name: '肾功能', category: '检验', price: 80, department: '检验科' },
  { id: 5, name: '胸部X光', category: '检查', price: 150, department: '放射科' },
  { id: 6, name: '心电图', category: '检查', price: 50, department: '心功能科' },
  { id: 7, name: '腹部B超', category: '检查', price: 180, department: '超声科' },
  { id: 8, name: 'CT头颅平扫', category: '检查', price: 350, department: '放射科' },
]

// ===== 预约挂号数据 =====
export const appointments = [
  { id: 1, patientId: 1, patientName: '张三', doctorId: 1, doctorName: '张明', department: '内科', date: '2026-05-15', timeSlot: '09:00-09:30', queueNum: 1, status: '已确认', fee: 50 },
  { id: 2, patientId: 2, patientName: '李梅', doctorId: 6, doctorName: '赵雪', department: '眼科', date: '2026-05-16', timeSlot: '14:00-14:30', queueNum: 1, status: '已确认', fee: 30 },
  { id: 3, patientId: 1, patientName: '张三', doctorId: 3, doctorName: '王建国', department: '儿科', date: '2026-05-18', timeSlot: '10:00-10:30', queueNum: 2, status: '待确认', fee: 50 },
  { id: 4, patientId: 3, patientName: '王强', doctorId: 2, doctorName: '李红', department: '外科', date: '2026-05-13', timeSlot: '09:30-10:00', queueNum: 1, status: '已确认', fee: 30 },
  { id: 5, patientId: 4, patientName: '赵丽', doctorId: 4, doctorName: '陈芳', department: '妇产科', date: '2026-05-13', timeSlot: '15:00-15:30', queueNum: 1, status: '候诊中', fee: 50 },
]

// ===== 病历数据 =====
export const medicalRecords = [
  { id: 1, patientId: 1, patientName: '张三', visitDate: '2026-05-10', doctorId: 1, doctorName: '张明', department: '内科',
    chiefComplaint: '头痛、发热3天', presentIllness: '3天前无明显诱因出现头痛，伴发热，体温最高38.5℃',
    diagnosis: '急性上呼吸道感染', prescriptionId: null, examOrders: [1],
    advice: '多饮水，注意休息，避免劳累。如症状加重随时复诊。' },
  { id: 2, patientId: 3, patientName: '王强', visitDate: '2026-05-11', doctorId: 2, doctorName: '李红', department: '外科',
    chiefComplaint: '右膝关节疼痛2周', presentIllness: '右膝关节活动时疼痛，上下楼梯加重',
    diagnosis: '右膝骨关节炎', prescriptionId: null, examOrders: [7],
    advice: '减少负重活动，每日热敷。2周后复诊。' },
]

// ===== 医保目录 =====
export const insuranceCatalog = [
  { code: 'XL001', name: '阿莫西林胶囊', reimbursementRate: 0.70, category: '甲类' },
  { code: 'XL002', name: '布洛芬缓释胶囊', reimbursementRate: 0.65, category: '甲类' },
  { code: 'XL003', name: '氨氯地平片', reimbursementRate: 0.80, category: '乙类' },
  { code: 'XL004', name: '二甲双胍片', reimbursementRate: 0.75, category: '甲类' },
  { code: 'XL005', name: '头孢克洛胶囊', reimbursementRate: 0.70, category: '乙类' },
  { code: 'ZC001', name: '连花清瘟颗粒', reimbursementRate: 0.60, category: '甲类' },
  { code: 'ZC002', name: '丹参滴丸', reimbursementRate: 0.65, category: '乙类' },
  { code: 'JC001', name: '血常规', reimbursementRate: 0.80, category: '甲类' },
  { code: 'JC002', name: '胸部X光', reimbursementRate: 0.70, category: '甲类' },
  { code: 'JC003', name: 'CT头颅平扫', reimbursementRate: 0.60, category: '乙类' },
]

// ===== 收费记录 =====
export const billingRecords = [
  { id: 1, patientId: 1, patientName: '张三', items: [
    { name: '挂号费', amount: 50 }, { name: '血常规', amount: 25 }, { name: '连花清瘟颗粒×2', amount: 59.60 }
  ], total: 134.60, insurancePaid: 47.72, selfPaid: 86.88, paymentMethod: '微信支付', time: '2026-05-10 11:30', status: '已结算' },
]

// ===== 号源池 =====
export function generateSchedules(dateStr) {
  const slots = ['08:00-08:30','08:30-09:00','09:00-09:30','09:30-10:00','10:00-10:30','10:30-11:00','11:00-11:30',
    '14:00-14:30','14:30-15:00','15:00-15:30','15:30-16:00','16:00-16:30']
  return doctors.map(d => ({
    doctorId: d.id, doctorName: d.name, department: d.department, title: d.title, fee: d.consultationFee,
    date: dateStr, slots: slots.map((s, i) => ({ time: s, remaining: Math.floor(Math.random() * 5), id: i + 1 }))
  }))
}

// ===== 今日队列 =====
export const todayQueue = [
  { queueNum: 1, patientName: '赵丽', doctorName: '陈芳', department: '妇产科', time: '09:00', status: '就诊中' },
  { queueNum: 2, patientName: '王强', doctorName: '李红', department: '外科', time: '09:30', status: '候诊中' },
  { queueNum: 3, patientName: '张三', doctorName: '张明', department: '内科', time: '10:00', status: '候诊中' },
]
