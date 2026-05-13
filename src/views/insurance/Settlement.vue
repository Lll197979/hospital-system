<template>
  <AppLayout>
    <h2 class="page-title">💰 结算报表</h2>
    <el-row :gutter="20">
      <el-col :span="6" v-for="s in stats" :key="s.label"><el-card shadow="hover"><div class="stat-inner"><div class="stat-icon" :style="{background:s.bg}">{{ s.icon }}</div><div><div class="stat-num">{{ s.value }}</div><div class="stat-label">{{ s.label }}</div></div></div></el-card></el-col>
    </el-row>
    <el-card header="📊 医保结算记录" style="margin-top:20px">
      <el-table :data="records">
        <el-table-column prop="id" label="编号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="total" label="总费用"><template #default="{row}">¥{{ row.total }}</template></el-table-column><el-table-column prop="insurancePaid" label="医保支付" /><el-table-column prop="selfPaid" label="自付" /><el-table-column prop="paymentMethod" label="支付方式" /><el-table-column prop="time" label="时间" /><el-table-column label="状态"><template><el-tag type="success">已结算</el-tag></template></el-table-column><el-table-column label="操作"><template><el-button size="small" @click="$router.push('/billing/receipt')">票据</el-button></template></el-table-column>
      </el-table>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll } from '../../db/index.js'

const records = ref([])

const stats = [{ label: '结算笔数', value: '...', icon: '📊', bg: '#ede9fe' }]

onMounted(async () => {
  records.value = await getAll('billingRecords')
  stats[0].value = records.value.length
})
</script>

<style scoped>
.stat-inner { display: flex; align-items: center; gap: 16px; }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px; }
.stat-num { font-size: 28px; font-weight: 700; color: var(--text-primary); }
.stat-label { font-size: 13px; color: var(--text-muted); }
</style>
