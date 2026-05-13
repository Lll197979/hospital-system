<template>
  <div class="login-light">
    <div class="login-card-light">
      <h1>🏥 慧康云医院管理系统</h1>
      <p class="login-subtitle">{{ activeTab === 'login' ? '登录您的账户' : '注册新账户' }}</p>

      <!-- tab 切换 -->
      <div style="display:flex;justify-content:center;gap:0;margin-bottom:24px;">
        <el-button :type="activeTab==='login'?'primary':'default'" @click="switchTab('login')" style="border-radius:8px 0 0 8px;width:120px">登录</el-button>
        <el-button :type="activeTab==='register'?'primary':'default'" @click="switchTab('register')" style="border-radius:0 8px 8px 0;width:120px">注册</el-button>
      </div>

      <!-- 错误提示 -->
      <el-alert v-if="errorMsg" :title="errorMsg" type="error" show-icon :closable="true" @close="errorMsg=''" style="margin-bottom:16px" />

      <!-- 成功提示 -->
      <el-alert v-if="successMsg" :title="successMsg" type="success" show-icon :closable="true" @close="successMsg=''" style="margin-bottom:16px" />

      <!-- ===== 登录表单 ===== -->
      <el-form v-if="activeTab === 'login'" :model="loginForm" label-width="70px" @submit.prevent="doLogin">
        <el-form-item label="用户名">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" show-password @keyup.enter="doLogin" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doLogin" :loading="loginLoading" :disabled="!loginForm.username||!loginForm.password" style="width:100%">
            {{ loginLoading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form-item>
      </el-form>

      <!-- ===== 注册表单 ===== -->
      <div v-if="activeTab === 'register'">
        <div class="role-select-grid">
          <div v-for="r in roles" :key="r.key" class="role-option" :class="{active: registerForm.role===r.key}" @click="registerForm.role=r.key">
            <span class="role-icon">{{ r.icon }}</span>
            <span class="role-name">{{ r.label }}</span>
            <span class="role-desc">{{ r.desc }}</span>
          </div>
        </div>
        <el-divider />
        <el-form :model="registerForm" label-width="70px" @submit.prevent="doRegister">
          <el-form-item label="角色">
            <el-tag v-if="registerForm.role" :type="roles.find(r=>r.key===registerForm.role)?.tagType" size="large" effect="dark">
              {{ roles.find(r=>r.key===registerForm.role)?.label }}
            </el-tag>
            <span v-else style="color:var(--text-muted)">请选择角色</span>
          </el-form-item>
          <el-form-item label="用户名">
            <el-input v-model="registerForm.username" placeholder="请输入用户名" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="registerForm.password" type="password" placeholder="至少4个字符" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="doRegister" :loading="registerLoading" :disabled="!registerForm.username||!registerForm.password||!registerForm.role" style="width:100%">
              {{ registerLoading ? '注册中...' : '注 册' }}
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { login, register } from '../api/auth.js'

const router = useRouter()
const auth = useAuthStore()

const activeTab = ref('login')
const errorMsg = ref('')
const successMsg = ref('')
const loginLoading = ref(false)
const registerLoading = ref(false)

const loginForm = reactive({ username: '', password: '' })
const registerForm = reactive({ username: '', password: '', role: '' })

const roles = [
  { key: 'patient', label: '患者', icon: '👤', desc: '预约挂号、查看病历、在线缴费', tagType: 'success' },
  { key: 'doctor', label: '医生', icon: '👨‍⚕️', desc: '接诊、开处方、调阅病历', tagType: 'primary' },
  { key: 'nurse', label: '护士', icon: '👩‍⚕️', desc: '医嘱执行、巡视记录、事件上报', tagType: 'info' },
  { key: 'pharmacist', label: '药师', icon: '💊', desc: '处方审核、发药、库存管理', tagType: 'warning' },
  { key: 'insurance', label: '医保人员', icon: '🏛', desc: '费用审核、目录维护、结算', tagType: 'danger' },
  { key: 'admin', label: '系统管理员', icon: '⚙️', desc: '角色授权、日志审计、监控', tagType: '' },
]

function switchTab(tab) {
  activeTab.value = tab
  errorMsg.value = ''
  successMsg.value = ''
}

async function doLogin() {
  if (!loginForm.username || !loginForm.password) return
  loginLoading.value = true
  errorMsg.value = ''
  try {
    await auth.loginAction(loginForm.username, loginForm.password)
    const menu = auth.menus[0]
    router.push(menu ? menu.path : '/dashboard')
  } catch (e) {
    errorMsg.value = e.response?.data?.message || '登录失败，请检查网络连接'
  } finally {
    loginLoading.value = false
  }
}

async function doRegister() {
  if (!registerForm.username || !registerForm.password || !registerForm.role) return
  registerLoading.value = true
  errorMsg.value = ''
  successMsg.value = ''
  try {
    await register(registerForm.username, registerForm.password, registerForm.role)
    successMsg.value = '注册成功！请切换到登录页面进行登录'
    registerForm.username = ''
    registerForm.password = ''
    registerForm.role = ''
  } catch (e) {
    errorMsg.value = e.response?.data?.message || '注册失败，请检查网络连接'
  } finally {
    registerLoading.value = false
  }
}
</script>
