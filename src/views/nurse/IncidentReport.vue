<template>
  <AppLayout>
    <h2 class="page-title">⚠️ 不良事件上报</h2>
    <el-card>
      <el-form :model="incident" label-width="100px">
        <el-form-item label="事件类型"><el-select v-model="incident.type"><el-option label="用药错误" value="用药错误" /><el-option label="跌倒/坠床" value="跌倒/坠床" /><el-option label="输液反应" value="输液反应" /><el-option label="压疮" value="压疮" /><el-option label="其他" value="其他" /></el-select></el-form-item>
        <el-form-item label="严重程度"><el-radio-group v-model="incident.severity"><el-radio value="轻度">轻度</el-radio><el-radio value="中度">中度</el-radio><el-radio value="重度">重度</el-radio></el-radio-group></el-form-item>
        <el-form-item label="涉及患者"><el-input v-model="incident.patient" /></el-form-item>
        <el-form-item label="事件描述"><el-input v-model="incident.desc" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="处理措施"><el-input v-model="incident.action" type="textarea" :rows="2" /></el-form-item>
        <el-form-item><el-button type="primary" @click="submitIncident">提交上报</el-button></el-form-item>
      </el-form>
    </el-card>
    <el-card header="📋 已上报事件" style="margin-top:20px">
      <el-table :data="reports">
        <el-table-column prop="time" label="时间" width="170" /><el-table-column prop="type" label="类型" width="100" /><el-table-column prop="severity" label="级别" width="80"><template #default="{row}"><el-tag :type="row.severity==='轻度'?'info':'danger'">{{ row.severity }}</el-tag></template></el-table-column><el-table-column prop="patient" label="患者" /><el-table-column prop="desc" label="描述" /><el-table-column label="状态" width="100"><template><el-tag type="warning">处理中</el-tag></template></el-table-column>
      </el-table>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, addRecord } from '../../db/index.js'

const incident = ref({ type: '', severity: '轻度', patient: '', desc: '', action: '' })
const reports = ref([])

onMounted(async () => { reports.value = await getAll('nurseIncidents') })

async function submitIncident() {
  if (!incident.value.type) return
  await addRecord('nurseIncidents', { ...incident.value, time: new Date().toLocaleString(), status: '处理中' })
  reports.value = await getAll('nurseIncidents')
  incident.value = { type: '', severity: '轻度', patient: '', desc: '', action: '' }
}
</script>
