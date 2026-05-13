<template>
  <AppLayout>
    <h2 class="page-title">🔐 RBAC 角色授权</h2>
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="角色管理" name="roles">
          <el-table :data="roles">
            <el-table-column prop="name" label="角色" /><el-table-column prop="code" label="编码" /><el-table-column prop="users" label="用户数" />
            <el-table-column label="权限概述"><template #default="{row}"><el-tag v-for="p in row.permissions" :key="p" size="small" style="margin:2px">{{ p }}</el-tag></template></el-table-column>
            <el-table-column label="操作" width="180"><template #default="{row}"><el-button size="small" type="primary" @click="editRole(row)">编辑权限</el-button><el-button size="small">查看用户</el-button></template></el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="用户管理" name="users">
          <el-table :data="users">
            <el-table-column prop="name" label="用户名" /><el-table-column prop="role" label="角色"><template #default="{row}"><el-tag>{{ row.role }}</el-tag></template></el-table-column><el-table-column prop="department" label="科室" /><el-table-column prop="status" label="状态"><template #default="{row}"><el-tag :type="row.status==='启用'?'success':'danger'">{{ row.status }}</el-tag></template></el-table-column>
            <el-table-column label="操作" width="200"><template #default="{row}"><el-button size="small" @click="toggleUser(row)">{{ row.status==='启用'?'禁用':'启用' }}</el-button><el-button size="small" type="danger">重置密码</el-button></template></el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </AppLayout>
</template>

<script setup>
import { ref } from 'vue'
import AppLayout from '../../components/AppLayout.vue'

const activeTab = ref('roles')
const roles = ref([
  { name: '系统管理员', code: 'admin', users: 2, permissions: ['系统管理','运营仪表盘'] },
  { name: '医生', code: 'doctor', users: 8, permissions: ['医生工作站','电子病历','运营仪表盘'] },
  { name: '护士', code: 'nurse', users: 12, permissions: ['护士工作站'] },
  { name: '药师', code: 'pharmacist', users: 4, permissions: ['药房管理'] },
  { name: '医保人员', code: 'insurance', users: 3, permissions: ['医保接口','电子票据'] },
  { name: '患者', code: 'patient', users: 100, permissions: ['预约挂号','电子病历','在线缴费'] },
])
const users = ref([
  { name: '张明', role: '医生', department: '内科', status: '启用' },{ name: '李红', role: '医生', department: '外科', status: '启用' },
  { name: '李敏', role: '护士', department: '内科', status: '启用' },{ name: '张伟', role: '药师', department: '药房', status: '启用' },
  { name: '管理员', role: '系统管理员', department: '信息科', status: '启用' },
])

function editRole() {}
function toggleUser(row) { row.status = row.status==='启用'?'禁用':'启用' }
</script>
