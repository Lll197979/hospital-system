<template>
  <AppLayout>
    <h2 class="page-title">💰 在线缴费</h2>
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card header="待缴费项目">
          <el-table :data="pendingItems">
            <el-table-column prop="name" label="项目" /><el-table-column prop="amount" label="金额"><template #default="{row}">¥{{ row.amount }}</template></el-table-column><el-table-column prop="date" label="日期" /><el-table-column label="医保可报销" width="100"><template #default="{row}">¥{{ (row.amount*row.reimburseRate).toFixed(2) }}</template></el-table-column><el-table-column label="选择" width="60"><template #default="scope"><el-checkbox v-model="scope.row.checked" /></template></el-table-column>
          </el-table>
          <div style="margin-top:20px;text-align:right"><span>合计：¥{{ selectedTotal }} | 医保：¥{{ insuranceAmount }} | </span><span style="font-size:18px;font-weight:700;color: var(--text-primary)">自付：¥{{ (selectedTotal-insuranceAmount).toFixed(2) }}</span></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card header="支付方式"><el-radio-group v-model="paymentMethod" style="display:flex;flex-direction:column;gap:12px"><el-radio value="wechat" size="large">💚 微信支付</el-radio><el-radio value="alipay" size="large">💙 支付宝</el-radio><el-radio value="bank" size="large">🏦 银行卡</el-radio><el-radio value="insurance" size="large">🏛 医保混合支付</el-radio></el-radio-group><el-button type="primary" size="large" style="width:100%;margin-top:20px" :disabled="selectedTotal===0" @click="doPayment">确认支付 ¥{{ (selectedTotal-insuranceAmount).toFixed(2) }}</el-button></el-card>
        <el-card header="缴费记录" style="margin-top:16px"><div v-for="r in paymentHistory" :key="r.id" class="pay-item"><span>{{ r.time }}</span><span>¥{{ r.amount }}</span><el-tag size="small" type="success">{{ r.method }}</el-tag></div><el-empty v-if="!paymentHistory.length" description="暂无记录" /></el-card>
      </el-col>
    </el-row>
    <el-dialog v-model="successDialog" title="支付成功" width="400px"><el-result icon="success" title="支付成功" sub-title="电子票据已自动生成"><template #extra><el-button type="primary" @click="$router.push('/billing/receipt')">查看电子票据</el-button></template></el-result></el-dialog>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, addRecord } from '../../db/index.js'

const pendingItems = ref([])
const paymentMethod = ref('wechat')
const successDialog = ref(false)
const paymentHistory = ref([])

onMounted(async () => { paymentHistory.value = await getAll('billingRecords'); pendingItems.value = [{ name: '挂号费-内科 张明', amount: 50, reimburseRate: 0, checked: true, date: '2026-05-15' },{ name: '血常规', amount: 25, reimburseRate: 0.80, checked: true, date: '2026-05-15' },{ name: '连花清瘟颗粒×2', amount: 59.60, reimburseRate: 0.60, checked: true, date: '2026-05-15' }] })

const selectedTotal = computed(() => pendingItems.value.filter(i=>i.checked).reduce((s,i)=>s+i.amount,0))
const insuranceAmount = computed(() => pendingItems.value.filter(i=>i.checked).reduce((s,i)=>s+i.amount*i.reimburseRate,0))

async function doPayment() {
  const amount = selectedTotal.value - insuranceAmount.value
  const m = { wechat:'微信支付',alipay:'支付宝',bank:'银行卡',insurance:'医保混合支付' }
  await addRecord('billingRecords', { patientId: 1, patientName: '张三', items: pendingItems.value.filter(i=>i.checked), total: selectedTotal.value, insurancePaid: insuranceAmount.value, selfPaid: amount, paymentMethod: m[paymentMethod.value], time: new Date().toLocaleString(), status: '已结算' })
  paymentHistory.value = await getAll('billingRecords')
  successDialog.value = true
}
</script>

<style scoped>
.pay-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border-light); font-size: 13px; }
</style>
