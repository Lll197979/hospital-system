<template>
  <AppLayout>
    <div class="queue-board">
      <h2>📺 候诊队列大屏</h2>
      <div class="current-call"><div class="call-label">当前叫号</div><div class="call-num">A003</div><div class="call-patient">赵丽 - 妇产科 陈芳主任</div></div>
      <el-card>
        <el-table :data="queue" style="flex:1">
          <el-table-column prop="queueNum" label="序号" width="80" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="doctorName" label="医生" /><el-table-column prop="department" label="科室" /><el-table-column prop="timeSlot" label="预约时间" />
          <el-table-column label="状态"><template #default="{row}"><el-tag :type="row.status==='已确认'?'info':'success'">{{ row.status }}</el-tag></template></el-table-column>
        </el-table>
      </el-card>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll } from '../../db/index.js'

const queue = ref([])
onMounted(async () => {
  const appointments = await getAll('appointments')
  queue.value = appointments.filter(a => a.status !== '已取消').slice(0, 10)
})
</script>

<style scoped>
.queue-board { text-align: center; }
.queue-board h2 { color: var(--text-primary); margin-bottom: 20px; }
.current-call { background: linear-gradient(135deg, #3b82f6, #2563eb); color: #fff; border-radius: 16px; padding: 36px; margin-bottom: 24px; }
.call-label { font-size: 16px; opacity: 0.9; }
.call-num { font-size: 64px; font-weight: 700; margin: 8px 0; }
.call-patient { font-size: 18px; }
</style>
