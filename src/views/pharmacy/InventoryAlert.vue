<template>
  <AppLayout>
    <h2 class="page-title">📊 库存预警</h2>
    <el-row :gutter="20">
      <el-col :span="6" v-for="s in summary" :key="s.label">
        <el-card shadow="hover"><div class="stat-inner"><div class="stat-icon" :style="{background:s.bg}">{{ s.icon }}</div><div><div class="stat-num">{{ s.value }}</div><div class="stat-label">{{ s.label }}</div></div></div></el-card>
      </el-col>
    </el-row>
    <el-card style="margin-top:20px" header="⚠️ 需要关注的药品">
      <el-table :data="alertDrugs">
        <el-table-column prop="name" label="药品" /><el-table-column prop="type" label="类型" width="80" /><el-table-column prop="stock" label="当前库存" width="100" /><el-table-column prop="manufacturer" label="厂家" />
        <el-table-column label="状态" width="120"><template #default="{row}"><el-tag :type="row.stock<50?'danger':'warning'">{{ row.stock<50?'库存不足':'低库存' }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="120"><template><el-button size="small" type="primary" @click="purchaseOrder">发起采购</el-button></template></el-table-column>
      </el-table>
    </el-card>
    <el-card style="margin-top:20px" header="📋 全部库存">
      <el-table :data="allDrugs" max-height="400">
        <el-table-column prop="name" label="药品" /><el-table-column prop="type" label="类型" width="80" /><el-table-column prop="spec" label="规格" /><el-table-column prop="stock" label="库存" width="80" /><el-table-column prop="price" label="单价" width="80"><template #default="{row}">¥{{ row.price }}</template></el-table-column><el-table-column prop="manufacturer" label="厂家" /><el-table-column label="库存金额" width="100"><template #default="{row}">¥{{ (row.price*row.stock).toFixed(2) }}</template></el-table-column>
      </el-table>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll } from '../../db/index.js'

const allDrugs = ref([])
const alertDrugs = computed(() => allDrugs.value.filter(d => d.stock < 100))
const summary = computed(() => [
  { label: '药品种类', value: allDrugs.value.length, icon: '💊', bg: '#dbeafe' },
  { label: '库存不足(<50)', value: allDrugs.value.filter(d => d.stock < 50).length, icon: '🔴', bg: '#fee2e2' },
  { label: '低库存(<100)', value: allDrugs.value.filter(d => d.stock >= 50 && d.stock < 100).length, icon: '🟡', bg: '#fef3c7' },
  { label: '库存总价值', value: '¥' + allDrugs.value.reduce((s,d) => s+d.price*d.stock, 0).toLocaleString(), icon: '💰', bg: '#d1fae5' },
])

function purchaseOrder() { /* TODO */ }

onMounted(async () => { allDrugs.value = await getAll('drugs') })
</script>

<style scoped>
.stat-inner { display: flex; align-items: center; gap: 16px; }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px; }
.stat-num { font-size: 28px; font-weight: 700; color: var(--text-primary); }
.stat-label { font-size: 13px; color: var(--text-muted); }
</style>
