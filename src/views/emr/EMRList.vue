<template>
  <AppLayout>
    <h2 class="page-title">📋 病历列表</h2>
    <el-card>
      <el-table :data="records">
        <el-table-column prop="visitDate" label="就诊日期" /><el-table-column prop="patientName" label="患者" /><el-table-column prop="department" label="科室" /><el-table-column prop="diagnosis" label="诊断" /><el-table-column prop="doctorName" label="医生" />
        <el-table-column label="操作" width="200"><template #default="{row}"><el-button size="small" type="primary" @click="$router.push('/emr/'+row.id)">查看详情</el-button><el-tag size="small" type="success" style="margin-left:8px">已归档</el-tag></template></el-table-column>
      </el-table>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll } from '../../db/index.js'

const records = ref([])
onMounted(async () => { records.value = await getAll('medicalRecords') })
</script>
