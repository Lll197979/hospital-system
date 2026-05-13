<template>
  <AppLayout>
    <h2 class="page-title">📦 发药/退药</h2>
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="待发药" name="pending">
          <el-table :data="pendingList">
            <el-table-column prop="id" label="编号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="drugName" label="药品" /><el-table-column prop="quantity" label="数量" />
            <el-table-column label="操作" width="200"><template #default="{row}"><el-button size="small" type="primary" @click="dispense(row)">发药</el-button><el-button size="small" type="warning" @click="returnDrug(row)">退药</el-button></template></el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="已发药" name="done">
          <el-table :data="doneList">
            <el-table-column prop="id" label="编号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="drugName" label="药品" /><el-table-column prop="quantity" label="数量" /><el-table-column prop="time" label="发药时间" /><el-table-column prop="pharmacist" label="签名" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    <el-dialog v-model="dispenseDialog" title="发药确认" width="400px">
      <div style="text-align:center;padding:20px"><div class="scan-icon">📱</div><p>模拟扫描药品条码</p><p style="color: var(--text-muted)">药品：{{ current?.drugName }} × {{ current?.quantity }}</p><el-button type="primary" @click="confirmDispense" :loading="scanning">确认发药</el-button></div>
    </el-dialog>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, updateRecord } from '../../db/index.js'

const activeTab = ref('pending')
const dispenseDialog = ref(false); const scanning = ref(false); const current = ref(null)
const dispenses = ref([])
const pendingList = computed(() => dispenses.value.filter(d => d.status === 'pending'))
const doneList = computed(() => dispenses.value.filter(d => d.status === 'done'))

onMounted(async () => { dispenses.value = await getAll('pharmacyDispense') })

function dispense(row) { current.value = row; dispenseDialog.value = true }
async function confirmDispense() {
  scanning.value = true
  setTimeout(async () => { scanning.value = false; await updateRecord('pharmacyDispense', current.value.id, { status: 'done', time: new Date().toLocaleString(), pharmacist: '药师张伟' }); dispenses.value = await getAll('pharmacyDispense'); dispenseDialog.value = false }, 1000)
}
async function returnDrug(row) { await updateRecord('pharmacyDispense', row.id, { status: 'returned' }); dispenses.value = await getAll('pharmacyDispense') }
</script>

<style scoped>
.scan-icon { font-size: 48px; margin-bottom: 12px; }
</style>
