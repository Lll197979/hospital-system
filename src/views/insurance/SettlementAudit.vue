<template>
  <AppLayout>
    <h2 class="page-title">🔍 智能审核</h2>
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="待审核费用" name="pending">
          <el-table :data="pendingFees">
            <el-table-column prop="id" label="编号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="itemName" label="项目" /><el-table-column prop="amount" label="金额"><template #default="{row}">¥{{ row.amount }}</template></el-table-column><el-table-column label="目录匹配"><template #default="{row}"><el-tag :type="row.catalogMatch?'success':'danger'">{{ row.catalogMatch?'匹配':'未匹配' }}</el-tag></template></el-table-column><el-table-column label="可报销" width="100"><template #default="{row}">{{ row.catalogMatch?(row.reimburseRate*100).toFixed(0)+'%':'0%' }}</template></el-table-column><el-table-column label="审核结果" width="120"><template #default="{row}"><el-tag v-if="!row.catalogMatch" type="warning">不在目录</el-tag><el-tag v-else type="success">正常</el-tag></template></el-table-column><el-table-column label="操作" width="100"><template #default="{row}"><el-button size="small" type="primary" @click="audit(row)">审核</el-button></template></el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="已审核" name="done">
          <el-table :data="doneFees">
            <el-table-column prop="patientName" label="患者" /><el-table-column prop="itemName" label="项目" /><el-table-column prop="reimbursable" label="可报销"><template #default="{row}">¥{{ row.reimbursable }}</template></el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, updateRecord, getWhere } from '../../db/index.js'

const activeTab = ref('pending')
const fees = ref([])
const pendingFees = computed(() => fees.value.filter(f => !f.audited))
const doneFees = computed(() => fees.value.filter(f => f.audited))

onMounted(async () => { fees.value = await getAll('insuranceFees') })

async function audit(row) {
  await updateRecord('insuranceFees', row.id, { audited: true, reimbursable: (row.amount * row.reimburseRate).toFixed(2) })
  fees.value = await getAll('insuranceFees')
}
</script>
