import Dexie from 'dexie'
import { doctors as mockDoctors, patients as mockPatients, drugs as mockDrugs, appointments as mockAppointments, medicalRecords as mockRecords, billingRecords as mockBills } from '../mock/data.js'

const db = new Dexie('HuiKangHospital')

db.version(1).stores({
  doctors: '++id, department, title',
  patients: '++id, name, phone',
  drugs: '++id, name, type, category',
  appointments: '++id, patientId, doctorId, date, status',
  prescriptions: '++id, patientId, doctorId, date',
  examOrders: '++id, patientId, doctorId, date',
  medicalRecords: '++id, patientId, doctorId, visitDate',
  billingRecords: '++id, patientId, time',
  insuranceFees: '++id, patientId, uploaded, audited',
  nurseRounds: '++id, patientId, time',
  nurseIncidents: '++id, type, time',
  pharmacyDispense: '++id, patientId',
  pharmacyAudit: '++id',
  pharmacyInventory: '++id', // extends drugs, tracks stock changes
  auditLogs: '++id, user, time',
})

// ===== 初始化种子数据 =====
export async function initDB() {
  const count = await db.doctors.count()
  if (count > 0) return // already seeded

  await db.doctors.bulkPut(mockDoctors)
  await db.patients.bulkPut(mockPatients)
  await db.drugs.bulkPut(mockDrugs)
  await db.appointments.bulkPut(mockAppointments)
  await db.medicalRecords.bulkPut(mockRecords)
  await db.billingRecords.bulkPut(mockBills)

  // Seed insurance fees
  await db.insuranceFees.bulkPut([
    { id: 1, patientId: 4, patientName: '赵丽', itemName: '挂号费', amount: 50, catalogMatch: true, reimburseRate: 0, uploaded: true, audited: true, date: '2026-05-13' },
    { id: 2, patientId: 4, patientName: '赵丽', itemName: '血常规', amount: 25, catalogMatch: true, reimburseRate: 0.80, uploaded: false, audited: false, date: '2026-05-13' },
    { id: 3, patientId: 3, patientName: '王强', itemName: '挂号费', amount: 30, catalogMatch: true, reimburseRate: 0, uploaded: false, audited: false, date: '2026-05-13' },
    { id: 4, patientId: 3, patientName: '王强', itemName: '腹部B超', amount: 180, catalogMatch: true, reimburseRate: 0.70, uploaded: false, audited: false, date: '2026-05-13' },
    { id: 5, patientId: 1, patientName: '张三', itemName: 'CT头颅平扫', amount: 350, catalogMatch: true, reimburseRate: 0.60, uploaded: true, audited: true, date: '2026-05-10' },
  ])

  // Seed nurse rounds
  await db.nurseRounds.bulkPut([
    { id: 1, patientId: 4, patientName: '赵丽', time: '2026-05-13 08:00', temperature: 36.5, heartRate: 78, bloodPressure: '120/80', note: '精神状态良好', nurse: '李敏' },
    { id: 2, patientId: 3, patientName: '王强', time: '2026-05-13 12:00', temperature: 37.1, heartRate: 82, bloodPressure: '135/85', note: '主诉关节轻微疼痛', nurse: '王芳' },
  ])

  // Seed nurse incidents
  await db.nurseIncidents.bulkPut([
    { id: 1, type: '输液反应', severity: '轻度', patient: '张三', time: '2026-05-12 14:30', desc: '输液后出现局部红肿', action: '停止输液，局部冷敷', status: '处理中' },
  ])

  // Seed pharmacy
  await db.pharmacyAudit.bulkPut([
    { id: 1, prescriptionDate: '2026-05-13 09:30', patientName: '赵丽', doctorName: '陈芳', diagnosis: '月经不调', drugs: ['当归15g','黄芪10g'], status: 'pending' },
    { id: 2, prescriptionDate: '2026-05-13 10:00', patientName: '王强', doctorName: '李红', diagnosis: '骨关节炎', drugs: ['布洛芬缓释胶囊 0.3g×1盒'], status: 'pending' },
  ])

  await db.pharmacyDispense.bulkPut([
    { id: 1, patientName: '赵丽', drugName: '当归 15g', quantity: '7剂', status: 'pending' },
    { id: 2, patientName: '赵丽', drugName: '黄芪 10g', quantity: '7剂', status: 'pending' },
    { id: 3, patientName: '王强', drugName: '布洛芬缓释胶囊', quantity: '1盒', status: 'pending' },
  ])

  // Seed audit logs
  await db.auditLogs.bulkPut([
    { time: '2026-05-13 10:30:15', user: '张明', role: '医生', action: '新增', module: '处方', detail: '开具处方：患者赵丽 - 当归15g', ip: '192.168.1.101', result: '成功' },
    { time: '2026-05-13 09:30:00', user: '赵丽', role: '患者', action: '新增', module: '预约', detail: '预约挂号：妇产科 陈芳 09:00-09:30', ip: '10.0.1.200', result: '成功' },
    { time: '2026-05-13 08:00:00', user: '李红', role: '医生', action: '查询', module: '病历', detail: '查询患者王强既往病历', ip: '192.168.1.102', result: '成功' },
    { time: '2026-05-12 17:00:00', user: '张明', role: '医生', action: '导出', module: '病历', detail: '导出患者病历PDF', ip: '192.168.1.101', result: '成功' },
    { time: '2026-05-12 16:30:00', user: 'guest', role: '-', action: '登录', module: '认证', detail: '登录尝试失败 - 密码错误', ip: '10.0.2.50', result: '失败' },
  ])
}

// ===== 通用查询 =====
export async function getAll(table) { return db.table(table).toArray() }
export async function getById(table, id) { return db.table(table).get(id) }
export async function getWhere(table, filter) { return db.table(table).where(filter).toArray() }
export async function addRecord(table, record) { return db.table(table).add(record) }
export async function putRecord(table, record) { return db.table(table).put(record) }
export async function updateRecord(table, id, changes) { return db.table(table).update(id, changes) }
export async function deleteRecord(table, id) { return db.table(table).delete(id) }
export async function countTable(table) { return db.table(table).count() }

// ===== 业务方法 =====
export async function addPatient(data) { return db.patients.add(data) }
export async function addAppointment(data) { return db.appointments.add(data) }
export async function addPrescription(data) { return db.prescriptions.add(data) }
export async function addExamOrder(data) { return db.examOrders.add(data) }
export async function addMedicalRecord(data) { return db.medicalRecords.add(data) }
export async function addBillingRecord(data) { return db.billingRecords.add(data) }
export async function addAuditLog(data) { return db.auditLogs.add(data) }

export async function updateAppointmentStatus(id, status) { return db.appointments.update(id, { status }) }
export async function updatePharmacyAuditStatus(id, status, reviewer) { return db.pharmacyAudit.update(id, { status, reviewer, reviewTime: new Date().toLocaleString() }) }

export async function getAppointmentsByPatient(patientId) { return db.appointments.where({ patientId }).toArray() }
export async function getAppointmentsByDoctor(doctorId) { return db.appointments.where({ doctorId }).toArray() }
export async function getMedicalRecordsByPatient(patientId) { return db.medicalRecords.where({ patientId }).toArray() }
export async function getPrescriptionsByPatient(patientId) { return db.prescriptions.where({ patientId }).toArray() }

export async function getDashboardStats() {
  const [patientCount, doctorCount, aptCount, aptToday, drugCount, lowStockCount] = await Promise.all([
    db.patients.count(), db.doctors.count(), db.appointments.count(),
    db.appointments.filter(a => a.date === todayStr()).count(),
    db.drugs.count(), db.drugs.filter(d => d.stock < 100).count(),
  ])
  return { patientCount, doctorCount, aptCount, aptToday, drugCount, lowStockCount }
}

function todayStr() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0')
}

export { db }
export default db
