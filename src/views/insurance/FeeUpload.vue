<template>
  <AppLayout>
    <h2 class="page-title">📤 费用明细上传</h2>
    <el-card>
      <el-form :inline="true">
        <el-form-item label="患者"><el-select v-model="filterPatient"><el-option v-for="p in patients" :key="p.id" :label="p.name" :value="p.id" /></el-select></el-form-item>
        <el-form-item><el-button type="primary" @click="uploadAll">全部上传</el-button></el-form-item>
      </el-form>
      <el-table :data="fees">
        <el-table-column prop="id" label="序号" width="60" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="itemName" label="项目" /><el-table-column prop="amount" label="金额"><template #default="{row}">¥{{ row.amount }}</template></el-table-column><el-table-column label="上传状态" width="120"><template #default="{row}"><el-tag :type="row.uploaded?'success':'info'">{{ row.uploaded?'已上传':'待上传' }}</el-tag></template></el-table-column><el-table-column label="操作" width="100"><template #default="{row}"><el-button size="small" type="primary" v-if="!row.uploaded" @click="uploadOne(row)">上传</el-button></template></el-table-column>
      </el-table>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll, updateRecord } from '../../db/index.js'

const filterPatient = ref(null)
const fees = ref([])
const patients = ref([])

onMounted(async () => { fees.value = await getAll('insuranceFees'); patients.value = await getAll('patients') })

async function uploadOne(row) { await updateRecord('insuranceFees', row.id, { uploaded: true }); fees.value = await getAll('insuranceFees') }
async function uploadAll() { for (const f of fees.value) { if (!f.uploaded) await updateRecord('insuranceFees', f.id, { uploaded: true }) }; fees.value = await getAll('insuranceFees') }
</script>
