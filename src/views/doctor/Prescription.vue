<template>
  <AppLayout>
    <h2 class="page-title">💊 处方开具</h2>
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card header="处方详情">
          <el-form :model="rx" label-width="100px">
            <el-form-item label="患者"><el-select v-model="rx.patientId"><el-option v-for="p in patients" :key="p.id" :label="p.name" :value="p.id" /></el-select></el-form-item>
            <el-form-item label="诊断"><el-input v-model="rx.diagnosis" /></el-form-item>
            <el-form-item label="处方类型"><el-radio-group v-model="rx.type"><el-radio value="western">西药</el-radio><el-radio value="chinese_patent">中成药</el-radio><el-radio value="chinese_herb">中草药</el-radio></el-radio-group></el-form-item>
            <el-form-item label="引用模板"><el-select v-model="selectedTemplate" clearable placeholder="选择模板" @change="applyTemplate"><el-option v-for="t in templates" :key="t.id" :label="t.name" :value="t.id" /></el-select></el-form-item>
          </el-form>
          <el-divider>药品明细</el-divider>
          <div v-for="(item,i) in rx.drugs" :key="i" class="drug-row">
            <el-select v-model="item.drugId" placeholder="药品" style="width:200px" @change="d => item.drugName = allDrugs.find(g=>g.id===d)?.name"><el-option v-for="g in filteredDrugs" :key="g.id" :label="g.name+' ¥'+g.price" :value="g.id" /></el-select>
            <el-input v-model="item.dosage" placeholder="用量" style="width:100px" /><el-select v-model="item.frequency" style="width:100px"><el-option label="qd" value="qd" /><el-option label="bid" value="bid" /><el-option label="tid" value="tid" /></el-select>
            <el-input-number v-model="item.days" :min="1" :max="30" style="width:100px" /><el-input-number v-model="item.amount" :min="1" style="width:100px" />
            <el-button type="danger" circle size="small" @click="rx.drugs.splice(i,1)">×</el-button>
          </div>
          <el-button @click="rx.drugs.push({drugId:null,drugName:'',dosage:'',frequency:'bid',days:3,amount:1})" style="margin-top:12px">+ 添加药品</el-button>
          <el-divider /><div class="rx-footer"><span>药品金额：<strong>¥{{ totalPrice }}</strong></span><el-button type="primary" @click="submitRx">提交处方</el-button></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card header="⚠️ 合理用药预警"><el-alert v-if="allergyWarn" :title="allergyWarn" type="error" show-icon :closable="false" style="margin-bottom:10px" /><el-empty v-if="!allergyWarn" description="未检测到用药风险" /></el-card>
        <el-card header="📋 处方历史" style="margin-top:16px"><div v-for="r in rxHistory" :key="r.id" class="rx-history-item"><span>{{ r.date }}</span><span>{{ r.diagnosis }}</span><span>¥{{ r.total }}</span></div><el-empty v-if="!rxHistory.length" description="暂无" /></el-card>
      </el-col>
    </el-row>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, addRecord } from '../../db/index.js'
import { prescriptionTemplates } from '../../mock/data.js'

const rx = ref({ patientId: null, diagnosis: '', type: 'western', drugs: [{drugId:null,drugName:'',dosage:'',frequency:'bid',days:3,amount:1}] })
const selectedTemplate = ref(null)
const templates = prescriptionTemplates
const rxHistory = ref([])
const patients = ref([])
const allDrugs = ref([])

const filteredDrugs = computed(() => {
  if (rx.value.type === 'western') return allDrugs.value.filter(d => d.type === '西药')
  if (rx.value.type === 'chinese_patent') return allDrugs.value.filter(d => d.type === '中成药')
  return allDrugs.value.filter(d => d.type === '中草药')
})
const totalPrice = computed(() => rx.value.drugs.reduce((s,item) => { const d = allDrugs.value.find(g=>g.id===item.drugId); return s+(d?d.price*item.amount:0) },0))
const curPatient = computed(() => patients.value.find(p=>p.id===rx.value.patientId))
const allergyWarn = computed(() => {
  if (!curPatient.value || curPatient.value.allergy==='无') return ''
  const has = rx.value.drugs.some(item => { const d = allDrugs.value.find(g=>g.id===item.drugId); return d && curPatient.value.allergy.includes(d.category) })
  return has ? `⚠️ 患者过敏史：${curPatient.value.allergy}，请谨慎开药！` : ''
})

function applyTemplate(id) { const t = templates.find(t=>t.id===id); if(!t) return; rx.value.diagnosis=t.diagnosis; rx.value.drugs = t.drugs.map(d=>({...d})) }

async function submitRx() {
  if (!rx.value.patientId || !rx.value.diagnosis) return
  await addRecord('prescriptions', { patientId: rx.value.patientId, patientName: curPatient.value?.name, doctorId: 1, doctorName: '张明', diagnosis: rx.value.diagnosis, type: rx.value.type, drugs: rx.value.drugs, total: totalPrice.value, date: new Date().toISOString().slice(0,10) })
  rxHistory.value.unshift({ id: Date.now(), date: new Date().toLocaleDateString(), diagnosis: rx.value.diagnosis, total: totalPrice.value })
  rx.value = { patientId: null, diagnosis: '', type: 'western', drugs: [{drugId:null,drugName:'',dosage:'',frequency:'bid',days:3,amount:1}] }
  selectedTemplate.value = null
}

onMounted(async () => { patients.value = await getAll('patients'); allDrugs.value = await getAll('drugs') })
</script>

<style scoped>
.drug-row { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
.rx-footer { display: flex; justify-content: space-between; align-items: center; }
.rx-history-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border-light); cursor: pointer; font-size: 13px; }
</style>
