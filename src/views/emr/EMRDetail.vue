<template>
  <AppLayout>
    <el-page-header @back="$router.go(-1)" content="病历详情" style="margin-bottom:20px"><template #extra><el-tag type="success">已归档</el-tag></template></el-page-header>
    <el-card v-if="record">
      <el-descriptions title="基本信息" :column="2" border>
        <el-descriptions-item label="患者">{{ record.patientName }}</el-descriptions-item><el-descriptions-item label="就诊日期">{{ record.visitDate }}</el-descriptions-item><el-descriptions-item label="科室">{{ record.department }}</el-descriptions-item><el-descriptions-item label="接诊医生">{{ record.doctorName }}</el-descriptions-item>
      </el-descriptions>
      <el-descriptions :column="1" border style="margin-top:16px">
        <el-descriptions-item label="主诉">{{ record.chiefComplaint }}</el-descriptions-item><el-descriptions-item label="现病史">{{ record.presentIllness }}</el-descriptions-item><el-descriptions-item label="诊断">{{ record.diagnosis }}</el-descriptions-item><el-descriptions-item label="医嘱">{{ record.advice }}</el-descriptions-item>
      </el-descriptions>
      <div style="margin-top:20px;text-align:right"><el-button type="primary" @click="$router.go(-1)">返回</el-button><el-button>📥 导出PDF</el-button><el-button>📥 导出XML</el-button></div>
    </el-card>
    <el-empty v-else description="未找到病历" />
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppLayout from '../../components/AppLayout.vue'
import { getById } from '../../db/index.js'

const route = useRoute()
const record = ref(null)
onMounted(async () => { record.value = await getById('medicalRecords', parseInt(route.params.id)) })
</script>
