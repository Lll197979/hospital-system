<template>
  <AppLayout>
    <h2 class="page-title">🧾 电子票据</h2>
    <el-card>
      <el-table :data="receipts">
        <el-table-column prop="id" label="票据号" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="total" label="金额"><template #default="{row}">¥{{ row.total }}</template></el-table-column><el-table-column prop="insurancePaid" label="医保支付" /><el-table-column prop="selfPaid" label="自付" /><el-table-column prop="paymentMethod" label="支付方式" /><el-table-column prop="time" label="时间" />
        <el-table-column label="操作"><template><el-button size="small" @click="previewDialog=true">预览</el-button><el-button size="small" type="primary">下载PDF</el-button></template></el-table-column>
      </el-table>
    </el-card>
    <el-dialog v-model="previewDialog" title="电子票据预览" width="550px">
      <div class="receipt-preview"><h3>🏥 慧康云医院</h3><p>电子医疗收费票据</p>
        <el-descriptions :column="1" border><el-descriptions-item label="票据号">REC202605131001</el-descriptions-item><el-descriptions-item label="患者">赵丽</el-descriptions-item><el-descriptions-item label="项目">挂号费 ¥50 | 血常规 ¥25</el-descriptions-item><el-descriptions-item label="总金额">¥75.00</el-descriptions-item><el-descriptions-item label="医保支付">¥20.00</el-descriptions-item><el-descriptions-item label="自付">¥55.00</el-descriptions-item><el-descriptions-item label="支付方式">微信支付</el-descriptions-item><el-descriptions-item label="时间">2026-05-13 10:30</el-descriptions-item></el-descriptions>
        <div class="qr-placeholder">[电子票据二维码]</div>
      </div>
    </el-dialog>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll } from '../../db/index.js'

const receipts = ref([])
const previewDialog = ref(false)

onMounted(async () => { receipts.value = await getAll('billingRecords') })
</script>

<style scoped>
.receipt-preview { text-align: center; }
.receipt-preview h3 { color: var(--text-primary); }
.qr-placeholder { margin: 20px auto; width: 120px; height: 120px; border: 2px dashed var(--border-color); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: var(--text-muted); font-size: 12px; }
</style>
