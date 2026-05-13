<template>
  <AppLayout>
    <h2 class="page-title">📋 巡视记录</h2>
    <el-card>
      <el-form :inline="true" :model="roundForm">
        <el-form-item label="患者"><el-select v-model="roundForm.patientId"><el-option v-for="p in patients" :key="p.id" :label="p.name" :value="p.id" /></el-select></el-form-item>
        <el-form-item><el-button type="primary" @click="submitRound">记录巡视</el-button></el-form-item>
      </el-form>
      <el-table :data="rounds">
        <el-table-column prop="time" label="时间" width="170" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="temperature" label="体温℃" width="80" /><el-table-column prop="heartRate" label="心率" width="80" /><el-table-column prop="bloodPressure" label="血压" width="100" /><el-table-column prop="note" label="备注" /><el-table-column prop="nurse" label="签名" width="100" />
      </el-table>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, addRecord } from '../../db/index.js'

const roundForm = ref({ patientId: null })
const rounds = ref([])
const patients = ref([])

onMounted(async () => { rounds.value = await getAll('nurseRounds'); patients.value = await getAll('patients') })

async function submitRound() {
  if (!roundForm.value.patientId) return
  const p = patients.value.find(p => p.id === roundForm.value.patientId)
  await addRecord('nurseRounds', { patientId: p.id, patientName: p.name, time: new Date().toLocaleString(), temperature: (36+Math.random()*1.5).toFixed(1), heartRate: Math.floor(70+Math.random()*20), bloodPressure: `${Math.floor(110+Math.random()*30)}/${Math.floor(70+Math.random()*20)}`, note: '巡视正常', nurse: '李敏' })
  rounds.value = await getAll('nurseRounds')
  roundForm.value.patientId = null
}
</script>
