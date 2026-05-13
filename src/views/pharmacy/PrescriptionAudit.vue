<template>
  <AppLayout>
    <h2 class="page-title">💊 处方审核</h2>
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="待审核" name="pending">
          <el-table :data="pendingRx">
            <el-table-column prop="id" label="编号" width="60" /><el-table-column prop="prescriptionDate" label="日期" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="doctorName" label="开方医生" /><el-table-column prop="drugs" label="药品"><template #default="{row}"><el-tag v-for="d in row.drugs" :key="d" size="small" style="margin:2px">{{ d }}</el-tag></template></el-table-column>
            <el-table-column label="操作" width="240"><template #default="{row}"><el-button size="small" type="primary" @click="reviewRx(row)">审核</el-button><el-button size="small" type="success" @click="approve(row)">通过</el-button><el-button size="small" type="danger" @click="reject(row)">退回</el-button></template></el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="已审核" name="done">
          <el-table :data="doneRx">
            <el-table-column prop="id" label="编号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="drugs" label="药品"><template #default="{row}"><el-tag v-for="d in row.drugs" :key="d" size="small" style="margin:2px">{{ d }}</el-tag></template></el-table-column><el-table-column label="结果" width="100"><template #default="{row}"><el-tag :type="row.status==='通过'?'success':'danger'">{{ row.status }}</el-tag></template></el-table-column><el-table-column prop="reviewer" label="审核人" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, updateRecord } from '../../db/index.js'

const activeTab = ref('pending')
const audits = ref([])
const pendingRx = computed(() => audits.value.filter(a => a.status === 'pending'))
const doneRx = computed(() => audits.value.filter(a => a.status !== 'pending'))

onMounted(async () => { audits.value = await getAll('pharmacyAudit') })

async function approve(row) { await updateRecord('pharmacyAudit', row.id, { status: '通过', reviewer: '药师张伟', reviewTime: new Date().toLocaleString() }); audits.value = await getAll('pharmacyAudit') }
async function reject(row) { await updateRecord('pharmacyAudit', row.id, { status: '退回', reviewer: '药师张伟', reviewTime: new Date().toLocaleString() }); audits.value = await getAll('pharmacyAudit') }
function reviewRx() {}
</script>
