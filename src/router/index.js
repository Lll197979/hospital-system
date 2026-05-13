import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: () => import('../views/Login.vue'), meta: { public: true } },
  // 仪表盘
  { path: '/dashboard', name: 'Dashboard', component: () => import('../views/Dashboard.vue') },
  // 预约挂号
  { path: '/appointments', name: 'Appointments', component: () => import('../views/appointment/AppointmentList.vue') },
  { path: '/appointments/queue', name: 'QueueBoard', component: () => import('../views/appointment/QueueBoard.vue') },
  // 医生工作站
  { path: '/doctor/visit', name: 'DoctorVisit', component: () => import('../views/doctor/PatientVisit.vue') },
  { path: '/doctor/prescription', name: 'DoctorPrescription', component: () => import('../views/doctor/Prescription.vue') },
  { path: '/doctor/exam', name: 'DoctorExam', component: () => import('../views/doctor/ExamOrder.vue') },
  // 护士工作站
  { path: '/nurse/execution', name: 'NurseExecution', component: () => import('../views/nurse/OrderExecution.vue') },
  { path: '/nurse/rounds', name: 'NurseRounds', component: () => import('../views/nurse/RoundRecord.vue') },
  { path: '/nurse/incident', name: 'NurseIncident', component: () => import('../views/nurse/IncidentReport.vue') },
  // 药房管理
  { path: '/pharmacy/audit', name: 'PharmacyAudit', component: () => import('../views/pharmacy/PrescriptionAudit.vue') },
  { path: '/pharmacy/dispense', name: 'PharmacyDispense', component: () => import('../views/pharmacy/DispenseDrug.vue') },
  { path: '/pharmacy/inventory', name: 'PharmacyInventory', component: () => import('../views/pharmacy/InventoryAlert.vue') },
  // 医保
  { path: '/insurance/upload', name: 'InsuranceUpload', component: () => import('../views/insurance/FeeUpload.vue') },
  { path: '/insurance/audit', name: 'InsuranceAudit', component: () => import('../views/insurance/SettlementAudit.vue') },
  { path: '/insurance/settlement', name: 'InsuranceSettlement', component: () => import('../views/insurance/Settlement.vue') },
  // 病历
  { path: '/emr', name: 'EMRList', component: () => import('../views/emr/EMRList.vue') },
  { path: '/emr/:id', name: 'EMRDetail', component: () => import('../views/emr/EMRDetail.vue') },
  // 收费
  { path: '/billing', name: 'PaymentCenter', component: () => import('../views/billing/PaymentCenter.vue') },
  { path: '/billing/receipt', name: 'EReceipt', component: () => import('../views/billing/EReceipt.vue') },
  // 管理
  { path: '/admin/roles', name: 'RoleAuth', component: () => import('../views/admin/RoleAuth.vue') },
  { path: '/admin/audit', name: 'AuditLog', component: () => import('../views/admin/AuditLog.vue') },
]

const router = createRouter({ history: createWebHashHistory(), routes })

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  if (to.meta.public) { next(); return }
  if (!auth.loggedIn) { next('/login'); return }
  if (!auth.canAccess(to.path)) { next('/dashboard'); return }
  next()
})

export default router
