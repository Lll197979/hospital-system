<template>
  <AppLayout>
    <h2 class="page-title">📊 运营仪表盘</h2>

    <!-- 统计卡片 -->
    <el-row :gutter="16">
      <el-col :xs="12" :sm="6" v-for="s in stats" :key="s.label">
        <div class="stat-card-light">
          <div class="stat-inner">
            <div class="stat-icon-box" :class="s.iconClass">{{ s.icon }}</div>
            <div>
              <div class="stat-num">{{ s.value }}</div>
              <div class="stat-label">{{ s.label }}</div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 门诊趋势 + 收入结构 -->
    <el-row :gutter="16" style="margin-top:16px">
      <el-col :xs="24" :md="16">
        <el-card shadow="never">
          <template #header><span class="card-title">📋 门诊量趋势 - 近7天</span></template>
          <div ref="trendChart" style="width:100%;height:290px"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">💰 收入结构</span></template>
          <div ref="revenueChart" style="width:100%;height:290px"></div>
          <div class="legend-row">
            <span v-for="r in revenueItems" :key="r.label" class="legend-dot">
              <i :style="{background:r.color}"></i>{{ r.label }}
            </span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 科室门诊量 + 今日队列 + 运营概览 -->
    <el-row :gutter="16" style="margin-top:16px">
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">🏥 各科室门诊量</span></template>
          <div ref="deptChart" style="width:100%;height:280px"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">🕐 今日门诊队列</span></template>
          <el-table :data="todayQueue" size="small" height="280">
            <el-table-column prop="queueNum" label="#" width="40" />
            <el-table-column prop="patientName" label="患者" />
            <el-table-column prop="department" label="科室" width="80" />
            <el-table-column prop="timeSlot" label="时段" width="100" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{row}">
                <el-tag :type="row.status==='已确认'?'success':row.status==='候诊中'?'warning':'info'" size="small" effect="dark">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">📌 运营概览</span></template>
          <div class="quick-grid">
            <div class="quick-item" v-for="m in quickMetrics" :key="m.label">
              <div class="quick-val" :style="{color:m.color}">{{ m.value }}</div>
              <div class="quick-lbl">{{ m.label }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 库存预警 + 最近收费 + 预约状态 -->
    <el-row :gutter="16" style="margin-top:16px">
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">⚠️ 药品库存预警</span></template>
          <div ref="stockChart" style="width:100%;height:280px"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">🧾 最近收费记录</span></template>
          <el-table :data="recentBills" size="small" height="280">
            <el-table-column prop="patientName" label="患者" />
            <el-table-column label="金额" width="85">
              <template #default="{row}">¥{{ row.total?.toFixed(2) }}</template>
            </el-table-column>
            <el-table-column label="医保" width="75">
              <template #default="{row}">¥{{ row.insurancePaid?.toFixed(2) || '0' }}</template>
            </el-table-column>
            <el-table-column prop="paymentMethod" label="方式" width="85" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">📅 预约状态</span></template>
          <div ref="aptStatusChart" style="width:100%;height:280px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 药品类型 + 患者年龄 + 库存不足 -->
    <el-row :gutter="16" style="margin-top:16px">
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">💊 药品类型</span></template>
          <div ref="drugTypeChart" style="width:100%;height:220px"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">👥 患者年龄分布</span></template>
          <div ref="ageChart" style="width:100%;height:220px"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card shadow="never">
          <template #header><span class="card-title">🔴 库存不足药品</span></template>
          <div v-if="criticalDrugs.length" class="alert-list">
            <div class="alert-item" v-for="d in criticalDrugs" :key="d.id">
              <div class="alert-left">
                <span class="alert-name">{{ d.name }}</span>
                <span class="alert-spec">{{ d.spec }}</span>
              </div>
              <el-tag :type="d.stock < 50 ? 'danger' : 'warning'" size="small" effect="dark">{{ d.stock }}{{ d.unit }}</el-tag>
            </div>
          </div>
          <el-empty v-else description="库存充足" :image-size="45" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 科室医生 -->
    <el-row :gutter="16" style="margin-top:16px">
      <el-col :span="24">
        <el-card shadow="never">
          <template #header><span class="card-title">👨‍⚕️ 科室医生一览</span></template>
          <el-table :data="doctorList" size="small">
            <el-table-column prop="name" label="姓名" width="75" />
            <el-table-column prop="department" label="科室" width="90" />
            <el-table-column prop="title" label="职称" width="105" />
            <el-table-column prop="specialty" label="专长" min-width="110" />
            <el-table-column prop="schedule" label="出诊时间" width="140" />
            <el-table-column prop="consultationFee" label="挂号费" width="75">
              <template #default="{row}">¥{{ row.consultationFee }}</template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import AppLayout from '../components/AppLayout.vue'
import { getAll } from '../db/index.js'

const stats = ref([])
const todayQueue = ref([])
const doctorList = ref([])
const recentBills = ref([])
const criticalDrugs = ref([])
const quickMetrics = ref([])

const trendChart = ref(null)
const revenueChart = ref(null)
const deptChart = ref(null)
const stockChart = ref(null)
const drugTypeChart = ref(null)
const aptStatusChart = ref(null)
const ageChart = ref(null)

const revenueItems = [
  { label: '挂号费', pct: 25, color: '#3b82f6' },
  { label: '药费', pct: 45, color: '#10b981' },
  { label: '检查费', pct: 20, color: '#f59e0b' },
  { label: '治疗费', pct: 10, color: '#8b5cf6' },
]

const charts = {}

function initChart(key, option) {
  const refMap = { trendChart, revenueChart, deptChart, stockChart, drugTypeChart, aptStatusChart, ageChart }
  const el = refMap[key]?.value
  if (!el) return
  if (charts[key]) charts[key].dispose()
  const inst = echarts.init(el)
  inst.setOption(option)
  charts[key] = inst
}

function resizeAll() { Object.values(charts).forEach(c => c?.resize()) }

onMounted(async () => {
  const [patients, doctors, appointments, drugs, bills, prescriptions, auditLogs] = await Promise.all([
    getAll('patients'), getAll('doctors'), getAll('appointments'), getAll('drugs'),
    getAll('billingRecords'), getAll('prescriptions'), getAll('auditLogs')
  ])

  const today = new Date().toISOString().slice(0, 10)
  const totalRevenue = bills.reduce((s, b) => s + (b.total || 0), 0)

  stats.value = [
    { label: '患者总数', value: patients.length, icon: '👤', iconClass: 'icon-blue' },
    { label: '医生数量', value: doctors.length, icon: '👨‍⚕️', iconClass: 'icon-green' },
    { label: '今日门诊', value: appointments.filter(a => a.date === today).length, icon: '🕐', iconClass: 'icon-orange' },
    { label: '累计收入', value: '¥' + totalRevenue.toLocaleString(), icon: '💰', iconClass: 'icon-purple' },
  ]

  quickMetrics.value = [
    { label: '本月预约', value: appointments.length, color: '#3b82f6' },
    { label: '待审处方', value: prescriptions.length, color: '#10b981' },
    { label: '库存预警', value: drugs.filter(d => d.stock < 100).length, color: '#f59e0b' },
    { label: '医保结算', value: bills.filter(b => b.insurancePaid > 0).length, color: '#8b5cf6' },
    { label: '操作日志', value: auditLogs.length, color: '#06b6d4' },
    { label: '低库存药', value: drugs.filter(d => d.stock < 50).length, color: '#ef4444' },
  ]

  todayQueue.value = appointments.filter(a => a.status !== '已取消')
  doctorList.value = doctors
  recentBills.value = bills
  criticalDrugs.value = drugs.filter(d => d.stock < 100).sort((a, b) => a.stock - b.stock)

  // 图表数据
  const days = [], trendVals = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    days.push((d.getMonth() + 1) + '/' + d.getDate())
    trendVals.push(Math.floor(Math.random() * 40) + 20)
  }

  const allDepts = [...new Set(doctors.map(d => d.department))]
  const deptData = allDepts.map(name => {
    const realApt = appointments.filter(a => a.department === name).length
    return { name, value: realApt + Math.floor(Math.random() * 12) + 3 }
  }).sort((a, b) => b.value - a.value)

  const typeMap = {}
  drugs.forEach(d => { typeMap[d.type] = (typeMap[d.type] || 0) + 1 })

  const statusMap = {}
  appointments.forEach(a => { const s = a.status || '未知'; statusMap[s] = (statusMap[s] || 0) + 1 })

  const ageGroups = { '0-17': 0, '18-30': 0, '31-45': 0, '46-60': 0, '60+': 0 }
  patients.forEach(p => {
    if (p.age <= 17) ageGroups['0-17']++
    else if (p.age <= 30) ageGroups['18-30']++
    else if (p.age <= 45) ageGroups['31-45']++
    else if (p.age <= 60) ageGroups['46-60']++
    else ageGroups['60+']++
  })

  await nextTick()

  const T = { backgroundColor: '#fff', borderColor: '#e8eaed', textStyle: { color: '#1f2937' } }
  const G = { left: 8, right: 8, top: 8, bottom: 20, containLabel: true }
  const xLine = { axisLine: { lineStyle: { color: '#e8eaed' } }, axisTick: { show: false }, axisLabel: { color: '#9ca3af' } }
  const yLine = { axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: '#f0f1f3' } }, axisLabel: { color: '#9ca3af' } }

  initChart('trendChart', {
    tooltip: { ...T, trigger: 'axis' }, grid: G,
    xAxis: { type: 'category', boundaryGap: false, data: days, ...xLine },
    yAxis: { type: 'value', ...yLine },
    series: [{
      data: trendVals, type: 'line', smooth: true, symbol: 'circle', symbolSize: 6,
      lineStyle: { color: '#3b82f6', width: 3 }, itemStyle: { color: '#3b82f6' },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(59,130,246,0.25)' }, { offset: 1, color: 'rgba(59,130,246,0.02)' }]) },
    }],
  })

  initChart('revenueChart', {
    tooltip: { ...T, trigger: 'item', formatter: '{b}\n¥{c} ({d}%)' },
    series: [{
      type: 'pie', radius: ['55%', '82%'], center: ['50%', '48%'],
      itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      data: [
        { value: 12500, name: '挂号费', itemStyle: { color: '#3b82f6' } },
        { value: 22500, name: '药费', itemStyle: { color: '#10b981' } },
        { value: 10000, name: '检查费', itemStyle: { color: '#f59e0b' } },
        { value: 5000, name: '治疗费', itemStyle: { color: '#8b5cf6' } },
      ],
    }],
  })

  const deptColors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#ef4444', '#ec4899', '#6366f1']
  initChart('deptChart', {
    tooltip: { ...T, trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 5, right: 35, top: 5, bottom: 20, containLabel: true },
    xAxis: { type: 'value', ...yLine },
    yAxis: { type: 'category', data: deptData.map(d => d.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: '#6b7280', fontSize: 11 }, inverse: true },
    series: [{
      data: deptData.map((d, i) => ({ value: d.value, itemStyle: { color: deptColors[i % 8], borderRadius: [0, 6, 6, 0] } })),
      type: 'bar', barWidth: 16,
      label: { show: true, position: 'right', color: '#6b7280', fontSize: 11 },
    }],
  })

  const stockData = [...drugs].sort((a, b) => a.stock - b.stock).slice(0, 8)
  initChart('stockChart', {
    tooltip: { ...T, trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (p) => { const d = stockData[p[0].dataIndex]; return `${d.name}<br/>库存: ${d.stock}${d.unit}<br/>单价: ¥${d.price}<br/>厂家: ${d.manufacturer}` } },
    grid: { ...G, bottom: 36 },
    xAxis: { type: 'category', data: stockData.map(d => d.name.length > 5 ? d.name.slice(0, 5) + '…' : d.name), ...xLine, axisLabel: { ...xLine.axisLabel, fontSize: 10, rotate: 20 } },
    yAxis: { type: 'value', ...yLine },
    series: [{
      data: stockData.map(d => ({ value: d.stock, itemStyle: { color: d.stock < 50 ? '#ef4444' : d.stock < 100 ? '#f59e0b' : '#10b981', borderRadius: [6, 6, 0, 0] } })),
      type: 'bar', barWidth: 22,
    }],
  })

  const aptColors = { '已确认': '#10b981', '候诊中': '#f59e0b', '待确认': '#3b82f6', '已取消': '#ef4444' }
  initChart('aptStatusChart', {
    tooltip: { ...T, trigger: 'item' },
    legend: { bottom: 0, textStyle: { color: '#6b7280', fontSize: 10 } },
    series: [{
      type: 'pie', radius: ['55%', '78%'], center: ['50%', '45%'],
      itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      data: Object.entries(statusMap).map(([n, v]) => ({ value: v, name: n, itemStyle: { color: aptColors[n] || '#9ca3af' } })),
    }],
  })

  initChart('drugTypeChart', {
    tooltip: { ...T, trigger: 'item' },
    legend: { bottom: 0, textStyle: { color: '#6b7280', fontSize: 10 } },
    series: [{
      type: 'pie', radius: ['50%', '75%'], center: ['50%', '43%'],
      itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      data: [
        { value: typeMap['西药'] || 0, name: '西药', itemStyle: { color: '#3b82f6' } },
        { value: typeMap['中成药'] || 0, name: '中成药', itemStyle: { color: '#10b981' } },
        { value: typeMap['中草药'] || 0, name: '中草药', itemStyle: { color: '#f59e0b' } },
      ],
    }],
  })

  const ageColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
  initChart('ageChart', {
    tooltip: { ...T, trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: G,
    xAxis: { type: 'category', data: Object.keys(ageGroups), ...xLine, axisLabel: { ...xLine.axisLabel, fontSize: 10 } },
    yAxis: { type: 'value', ...yLine, minInterval: 1 },
    series: [{
      data: Object.values(ageGroups).map((v, i) => ({ value: v, itemStyle: { color: ageColors[i], borderRadius: [6, 6, 0, 0] } })),
      type: 'bar', barWidth: 22,
    }],
  })

  window.addEventListener('resize', resizeAll)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeAll)
  Object.values(charts).forEach(c => c?.dispose())
})
</script>

<style scoped>
.card-title { font-weight: 600; font-size: 14px; color: var(--text-primary); }

/* 收入图例 */
.legend-row {
  display: flex; justify-content: center; gap: 14px;
  padding-top: 4px; flex-wrap: wrap;
}
.legend-dot { font-size: 11px; color: var(--text-muted); display: flex; align-items: center; gap: 4px; }
.legend-dot i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; }

/* 运营概览 3x2 */
.quick-grid {
  display: grid; grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.quick-item {
  text-align: center; padding: 20px 8px;
  background: var(--bg-secondary); border-radius: 10px;
  transition: background 0.15s;
}
.quick-item:hover { background: var(--bg-card-hover); }
.quick-val { font-size: 22px; font-weight: 700; line-height: 1.2; }
.quick-lbl { font-size: 11px; color: var(--text-muted); margin-top: 4px; }

/* 库存预警列表 */
.alert-list { display: flex; flex-direction: column; gap: 8px; height: 220px; overflow-y: auto; }
.alert-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 12px; border-radius: 8px;
  background: var(--bg-secondary);
}
.alert-left { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
.alert-name { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.alert-spec { font-size: 11px; color: var(--text-muted); }
</style>
