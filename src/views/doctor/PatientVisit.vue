<template>
  <AppLayout>
    <h2 class="page-title">👨‍⚕️ 接诊列表</h2>
    <el-card>
      <el-table :data="visits" highlight-current-row>
        <el-table-column prop="queueNum" label="序号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="gender" label="性别" width="60" /><el-table-column prop="age" label="年龄" width="60" /><el-table-column prop="department" label="科室" /><el-table-column prop="timeSlot" label="预约时间" />
        <el-table-column label="状态"><template #default="{row}"><el-tag :type="row.visitStatus==='待接诊'?'warning':'success'">{{ row.visitStatus }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="180"><template #default="{row}"><el-button size="small" type="primary" @click="startVisit(row)">开始接诊</el-button><el-button size="small" @click="viewHistory(row)">既往病历</el-button></template></el-table-column>
      </el-table>
    </el-card>
    <el-dialog v-model="visitDialog" title="患者接诊" width="700px">
      <el-descriptions :column="2" border v-if="currentPatient"><el-descriptions-item label="患者">{{ currentPatient.patientName }}</el-descriptions-item><el-descriptions-item label="性别">{{ currentPatient.gender }}</el-descriptions-item><el-descriptions-item label="年龄">{{ currentPatient.age }}岁</el-descriptions-item><el-descriptions-item label="血型">{{ currentPatient.bloodType||'未知' }}</el-descriptions-item></el-descriptions>
      <el-form :model="visitForm" label-width="100px" style="margin-top:20px">
        <el-form-item label="主诉"><el-input v-model="visitForm.complaint" type="textarea" /></el-form-item><el-form-item label="现病史"><el-input v-model="visitForm.history" type="textarea" /></el-form-item><el-form-item label="诊断"><el-input v-model="visitForm.diagnosis" /></el-form-item><el-form-item label="处置建议"><el-input v-model="visitForm.advice" type="textarea" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="visitDialog=false">暂存</el-button><el-button type="primary" @click="saveVisit">完成接诊</el-button></template>
    </el-dialog>
    <el-dialog v-model="historyDialog" title="既往病历" width="700px">
      <el-table :data="historyRecords" v-if="historyRecords.length"><el-table-column prop="visitDate" label="就诊日期" /><el-table-column prop="diagnosis" label="诊断" /><el-table-column prop="doctorName" label="医生" /><el-table-column label="操作"><template><el-button size="small" @click="$router.push('/emr/1')">详情</el-button></template></el-table-column></el-table>
      <el-empty v-else description="无既往病历" />
    </el-dialog>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, getMedicalRecordsByPatient, addRecord } from '../../db/index.js'

const visitDialog = ref(false); const historyDialog = ref(false)
const currentPatient = ref(null)
const visitForm = ref({ complaint: '', history: '', diagnosis: '', advice: '' })
const visits = ref([])
const historyRecords = ref([])

onMounted(async () => {
  const appointments = await getAll('appointments')
  const patients = await getAll('patients')
  visits.value = appointments.filter(a => a.status === '已确认').map(a => {
    const p = patients.find(p => p.id === a.patientId)
    return { ...a, gender: p?.gender, age: p?.age, visitStatus: '待接诊' }
  })
})

function startVisit(row) {
  currentPatient.value = row
  visitForm.value = { complaint: '', history: '', diagnosis: '', advice: '' }
  visitDialog.value = true
}

async function viewHistory(row) {
  currentPatient.value = row
  historyRecords.value = await getMedicalRecordsByPatient(row.patientId)
  historyDialog.value = true
}

async function saveVisit() {
  await addRecord('medicalRecords', {
    patientId: currentPatient.value.patientId, patientName: currentPatient.value.patientName,
    visitDate: new Date().toISOString().slice(0,10), doctorId: currentPatient.value.doctorId,
    doctorName: currentPatient.value.doctorName, department: currentPatient.value.department,
    chiefComplaint: visitForm.value.complaint, presentIllness: visitForm.value.history,
    diagnosis: visitForm.value.diagnosis, advice: visitForm.value.advice
  })
  const v = visits.value.find(v => v.patientId === currentPatient.value.patientId)
  if (v) v.visitStatus = '已接诊'
  visitDialog.value = false
}
</script>
