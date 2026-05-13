<template>
  <AppLayout>
    <h2 class="page-title">📋 操作日志审计</h2>
    <el-card>
      <el-form :inline="true">
        <el-form-item label="操作人"><el-input v-model="filterUser" placeholder="用户名" /></el-form-item>
        <el-form-item label="操作类型"><el-select v-model="filterAction" clearable placeholder="全部"><el-option label="登录" value="登录" /><el-option label="新增" value="新增" /><el-option label="修改" value="修改" /><el-option label="删除" value="删除" /><el-option label="查询" value="查询" /><el-option label="导出" value="导出" /></el-select></el-form-item>
        <el-form-item><el-button type="primary" @click="loadLogs">查询</el-button></el-form-item>
      </el-form>
      <el-table :data="filteredLogs" max-height="500" border stripe>
        <el-table-column prop="time" label="时间" width="170" /><el-table-column prop="user" label="操作人" width="100" /><el-table-column prop="role" label="角色" width="80" /><el-table-column prop="action" label="操作类型" width="80"><template #default="{row}"><el-tag :type="actionType(row.action)">{{ row.action }}</el-tag></template></el-table-column><el-table-column prop="module" label="模块" width="100" /><el-table-column prop="detail" label="详情" /><el-table-column prop="ip" label="IP" width="140" /><el-table-column label="结果" width="80"><template #default="{row}"><el-tag :type="row.result==='成功'?'success':'danger'">{{ row.result }}</el-tag></template></el-table-column>
      </el-table>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../../components/AppLayout.vue'
import { getAll } from '../../db/index.js'

const filterUser = ref('')
const filterAction = ref('')
const logs = ref([])

const filteredLogs = computed(() => logs.value.filter(l => {
  if (filterUser.value && !l.user.includes(filterUser.value)) return false
  if (filterAction.value && l.action !== filterAction.value) return false
  return true
}))

function actionType(a) { const m={'登录':'info','新增':'success','修改':'warning','删除':'danger','查询':'','导出':'primary'}; return m[a]||'' }

onMounted(async () => { logs.value = await getAll('auditLogs') })
</script>
