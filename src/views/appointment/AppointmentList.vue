<template>
  <AppLayout>
    <div class="page-toolbar"><h2>📅 预约挂号</h2><el-button type="primary" @click="dialogVisible=true">+ 新建预约</el-button></div>
    <el-card header="🔍 号源查询" style="margin-bottom:20px">
      <el-form :inline="true">
        <el-form-item label="科室"><el-select v-model="filterDept" clearable placeholder="全部科室"><el-option v-for="d in deptList" :key="d" :label="d" :value="d" /></el-select></el-form-item>
        <el-form-item label="医生"><el-select v-model="filterDoctor" clearable placeholder="全部医生"><el-option v-for="d in allDoctors" :key="d.id" :label="d.name+' - '+d.department" :value="d.id" /></el-select></el-form-item>
        <el-form-item label="日期"><el-date-picker v-model="filterDate" type="date" placeholder="选择日期" /></el-form-item>
        <el-form-item><el-button type="primary" @click="searchSlots">查询号源</el-button></el-form-item>
      </el-form>
    </el-card>
    <el-card header="📋 可用号源" v-if="schedules.length">
      <el-row :gutter="16">
        <el-col :span="8" v-for="s in schedules" :key="s.doctorId" style="margin-bottom:16px">
          <el-card shadow="hover">
            <div class="slot-header"><span class="doc-name">{{ s.doctorName }}</span><el-tag size="small">{{ s.department }}</el-tag></div>
            <div class="slot-title">{{ s.title }} | ¥{{ s.fee }}</div>
            <div class="slot-list"><el-tag v-for="sl in s.slots" :key="sl.id" :type="sl.remaining>0?'success':'info'" style="margin:4px;cursor:pointer" @click="sl.remaining>0&&bookSlot(s,sl)">{{ sl.time }} ({{ sl.remaining }})</el-tag></div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
    <el-empty v-else description="请选择条件查询号源" />
    <el-card header="📋 我的预约记录" style="margin-top:20px">
      <el-table :data="myAppointments">
        <el-table-column prop="id" label="编号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="doctorName" label="医生" /><el-table-column prop="department" label="科室" /><el-table-column prop="date" label="日期" /><el-table-column prop="timeSlot" label="时段" /><el-table-column prop="queueNum" label="序号" width="60" /><el-table-column prop="status" label="状态"><template #default="{row}"><el-tag :type="row.status==='已确认'?'success':row.status==='已取消'?'danger':'warning'">{{ row.status }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="120"><template #default="{row}"><el-button size="small" type="danger" v-if="row.status!=='已取消'" @click="cancelApt(row.id)">取消</el-button></template></el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="新建预约挂号" width="500px">
      <el-form :model="aptForm" label-width="90px">
        <el-form-item label="患者"><el-select v-model="aptForm.patientId" placeholder="选择患者"><el-option v-for="p in allPatients" :key="p.id" :label="p.name" :value="p.id" /></el-select></el-form-item>
        <el-form-item label="科室"><el-select v-model="aptForm.department" placeholder="选择科室" @change="aptForm.doctorId=null"><el-option v-for="d in deptList" :key="d" :label="d" :value="d" /></el-select></el-form-item>
        <el-form-item label="医生"><el-select v-model="aptForm.doctorId" placeholder="选择医生"><el-option v-for="d in deptDoctors" :key="d.id" :label="d.name+' ('+d.title+')'" :value="d.id" /></el-select></el-form-item>
        <el-form-item label="日期"><el-date-picker v-model="aptForm.date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="时段"><el-select v-model="aptForm.timeSlot"><el-option v-for="t in timeSlots" :key="t" :label="t" :value="t" /></el-select></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="submitAppointment">确认预约</el-button></template>
    </el-dialog>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, addRecord, updateRecord } from '../../db/index.js'

const deptList = ['内科','外科','儿科','妇产科','骨科','眼科','耳鼻喉科','皮肤科','神经内科','心内科','消化内科','呼吸内科']
const timeSlots = ['08:00-08:30','08:30-09:00','09:00-09:30','09:30-10:00','10:00-10:30','10:30-11:00','14:00-14:30','14:30-15:00','15:00-15:30','15:30-16:00','16:00-16:30']

const filterDept = ref('')
const filterDoctor = ref(null)
const filterDate = ref('')
const schedules = ref([])
const dialogVisible = ref(false)
const aptForm = ref({ patientId: null, department: '', doctorId: null, date: '', timeSlot: '' })
const myAppointments = ref([])
const allDoctors = ref([])
const allPatients = ref([])

const deptDoctors = computed(() => allDoctors.value.filter(d => d.department === aptForm.value.department))

onMounted(async () => {
  allDoctors.value = await getAll('doctors')
  allPatients.value = await getAll('patients')
  myAppointments.value = await getAll('appointments')
})

function searchSlots() {
  const date = filterDate.value || new Date().toISOString().slice(0,10)
  const slots = timeSlots.map((s,i) => ({ time: s, remaining: Math.floor(Math.random()*5), id: i+1 }))
  let list = allDoctors.value.map(d => ({ doctorId: d.id, doctorName: d.name, department: d.department, title: d.title, fee: d.consultationFee || 20, date, slots }))
  if (filterDept.value) list = list.filter(s => s.department === filterDept.value)
  if (filterDoctor.value) list = list.filter(s => s.doctorId === filterDoctor.value)
  schedules.value = list
}

function bookSlot(s, sl) {
  aptForm.value = { patientId: null, department: s.department, doctorId: s.doctorId, date: s.date, timeSlot: sl.time }
  dialogVisible.value = true
}

async function submitAppointment() {
  const p = allPatients.value.find(p => p.id === aptForm.value.patientId)
  const d = allDoctors.value.find(d => d.id === aptForm.value.doctorId)
  if (!p || !d) return
  await addRecord('appointments', { patientId: p.id, patientName: p.name, doctorId: d.id, doctorName: d.name, department: d.department, date: aptForm.value.date, timeSlot: aptForm.value.timeSlot, queueNum: 1, status: '已确认', fee: d.consultationFee || 20 })
  myAppointments.value = await getAll('appointments')
  dialogVisible.value = false
}

async function cancelApt(id) { await updateRecord('appointments', id, { status: '已取消' }); myAppointments.value = await getAll('appointments') }
</script>

<style scoped>
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.page-toolbar h2 { color: var(--text-primary); }
.slot-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.doc-name { font-weight: 600; }
.slot-title { font-size: 13px; color: var(--text-muted); margin-bottom: 8px; }
.slot-list { display: flex; flex-wrap: wrap; }
</style>
