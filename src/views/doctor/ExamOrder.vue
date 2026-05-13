<template>
  <AppLayout>
    <h2 class="page-title">🔬 检验检查开单</h2>
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card header="开单">
          <el-form :model="order" label-width="100px">
            <el-form-item label="患者"><el-select v-model="order.patientId"><el-option v-for="p in patients" :key="p.id" :label="p.name" :value="p.id" /></el-select></el-form-item>
            <el-form-item label="临床诊断"><el-input v-model="order.diagnosis" /></el-form-item>
          </el-form>
          <el-divider>检验/检查项目</el-divider>
          <el-checkbox-group v-model="order.items"><div v-for="item in examItems" :key="item.id" class="exam-item"><el-checkbox :value="item.id"><span class="exam-name">{{ item.name }}</span><el-tag size="small" :type="item.category==='检验'?'info':'warning'">{{ item.category }}</el-tag><span class="exam-dept">{{ item.department }}</span><span class="exam-price">¥{{ item.price }}</span></el-checkbox></div></el-checkbox-group>
          <el-divider /><div class="order-footer"><span>合计：<strong>¥{{ totalPrice }}</strong></span><el-button type="primary" @click="submitOrder">提交开单</el-button></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card header="📋 已开申请"><div v-for="o in submitted" :key="o.id" class="order-item"><div><strong>{{ o.patientName }}</strong></div><div class="order-detail">{{ o.items.join('、') }}</div><div class="order-total">¥{{ o.total }}</div></div><el-empty v-if="!submitted.length" description="暂无" /></el-card>
      </el-col>
    </el-row>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, addRecord } from '../../db/index.js'
import { examItems } from '../../mock/data.js'

const order = ref({ patientId: null, diagnosis: '', items: [] })
const submitted = ref([])
const patients = ref([])

const totalPrice = computed(() => order.value.items.reduce((s,id)=>{ const e=examItems.find(x=>x.id===id); return s+(e?e.price:0) },0))

async function submitOrder() {
  if (!order.value.patientId || !order.value.items.length) return
  const p = patients.value.find(p=>p.id===order.value.patientId)
  const items = order.value.items.map(id=>examItems.find(e=>e.id===id)?.name).filter(Boolean)
  await addRecord('examOrders', { patientId: order.value.patientId, patientName: p?.name, doctorId: 1, doctorName: '张明', diagnosis: order.value.diagnosis, items, total: totalPrice.value, date: new Date().toISOString().slice(0,10) })
  submitted.value.unshift({ id: Date.now(), patientName: p?.name, items, total: totalPrice.value })
  order.value = { patientId: null, diagnosis: '', items: [] }
}

onMounted(async () => { patients.value = await getAll('patients') })
</script>

<style scoped>
.exam-item { padding: 12px 0; border-bottom: 1px solid var(--border-light); display: flex; align-items: center; gap: 12px; }
.exam-name { font-weight: 500; }
.exam-dept { color: var(--text-muted); font-size: 13px; }
.exam-price { color: var(--accent-blue); font-weight: 600; margin-left: auto; }
.order-footer { display: flex; justify-content: space-between; align-items: center; }
.order-item { padding: 12px 0; border-bottom: 1px solid var(--border-light); }
.order-detail { font-size: 13px; color: var(--text-muted); margin-top: 4px; }
.order-total { font-weight: 600; color: var(--accent-blue); margin-top: 4px; }
</style>
