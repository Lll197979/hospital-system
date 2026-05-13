<template>
  <AppLayout>
    <h2 class="page-title">💉 医嘱执行</h2>
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="待执行医嘱" name="pending">
          <el-table :data="pendingOrders">
            <el-table-column prop="id" label="编号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="content" label="医嘱内容" /><el-table-column prop="frequency" label="频次" width="80" />
            <el-table-column label="操作" width="200"><template #default="{row}"><el-button size="small" type="primary" @click="scanVerify(row)">扫码核对</el-button><el-button size="small" type="success" @click="execute(row)">执行</el-button></template></el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="已执行" name="done">
          <el-table :data="doneOrders">
            <el-table-column prop="id" label="编号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="content" label="医嘱内容" /><el-table-column prop="execTime" label="执行时间" /><el-table-column prop="nurse" label="签名" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    <el-dialog v-model="scanDialog" title="扫码核对" width="400px">
      <div style="text-align:center;padding:20px"><div class="scan-area"><div class="scan-icon">📱</div><p>模拟扫描腕带二维码</p><el-button type="primary" @click="doScan" :loading="scanning">模拟扫码</el-button></div>
        <div v-if="scanResult" style="margin-top:16px"><el-alert title="核对成功！" type="success" show-icon :closable="false"><template #default><p>患者：{{ scanResult.patient }} | 医嘱：{{ scanResult.order }}</p></template></el-alert></div></div>
    </el-dialog>
  </AppLayout>
</template>

<script setup>
import { ref } from 'vue'
import AppLayout from '../../components/AppLayout.vue'

const activeTab = ref('pending')
const scanDialog = ref(false); const scanning = ref(false); const scanResult = ref(null); let currentScanRow = null
const pendingOrders = ref([
  { id: 1, patientName: '赵丽', content: '0.9%氯化钠注射液 250ml ivgtt', frequency: 'bid' },
  { id: 2, patientName: '王强', content: '布洛芬缓释胶囊 0.3g po', frequency: 'tid' },
  { id: 3, patientName: '张三', content: '连花清瘟颗粒 6g po', frequency: 'tid' },
])
const doneOrders = ref([])

function scanVerify(row) { currentScanRow = row; scanDialog.value = true; scanResult.value = null }
function doScan() { scanning.value = true; setTimeout(() => { scanning.value = false; scanResult.value = { match: true, patient: currentScanRow.patientName, order: currentScanRow.content } }, 1200) }
function execute(row) {
  doneOrders.value.unshift({ ...row, execTime: new Date().toLocaleString(), nurse: '护士李敏' })
  pendingOrders.value = pendingOrders.value.filter(o => o.id !== row.id)
  scanDialog.value = false
}
</script>

<style scoped>
.scan-area { padding: 32px; border: 2px dashed var(--border-color); border-radius: 12px; }
.scan-icon { font-size: 48px; margin-bottom: 12px; }
</style>
