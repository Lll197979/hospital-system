<template>
  <el-container class="app-container">
    <el-aside :width="isCollapse ? '64px' : '220px'" class="light-sidebar">
      <div class="logo-area" @click="goHome">
        <span class="logo-icon">🏥</span>
        <span v-show="!isCollapse" class="logo-text">慧康云医院</span>
        <span v-show="!isCollapse" class="logo-sub">Hospital Management</span>
      </div>
      <el-menu :default-active="activeMenu" :collapse="isCollapse" router>
        <template v-for="m in auth.menus" :key="m.path">
          <el-menu-item :index="m.path">
            <el-icon :size="18"><component :is="m.icon" /></el-icon>
            <template #title>{{ m.name }}</template>
          </el-menu-item>
        </template>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="light-header" height="56px">
        <div class="header-left">
          <el-button text @click="isCollapse = !isCollapse" style="color: var(--text-secondary)">
            <el-icon :size="20"><Fold v-if="!isCollapse" /><Expand v-else /></el-icon>
          </el-button>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{path:'/dashboard'}">慧康云</el-breadcrumb-item>
            <el-breadcrumb-item v-if="pageTitle">{{ pageTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-tag :type="roleTagType" effect="dark" size="small">{{ auth.roleLabel }}</el-tag>
          <span class="username">{{ auth.userName }}</span>
          <el-badge :value="3" class="notify-badge">
            <el-button text style="color: var(--text-secondary)"><el-icon :size="18"><Bell /></el-icon></el-button>
          </el-badge>
          <el-button text style="color: var(--text-secondary)" @click="doLogout">
            <el-icon :size="18"><SwitchButton /></el-icon>
          </el-button>
        </div>
      </el-header>

      <el-main class="light-main">
        <slot />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { Bell, SwitchButton, Fold, Expand } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const isCollapse = ref(false)

const activeMenu = computed(() => route.path)
const pageTitle = computed(() => {
  const m = auth.menus.find(m => route.path.startsWith(m.path))
  return m ? m.name : ''
})

const roleTagMap = { patient: 'success', doctor: 'primary', nurse: 'info', pharmacist: 'warning', insurance: 'danger', admin: '' }
const roleTagType = computed(() => roleTagMap[auth.role] || 'info')

function goHome() { if (auth.menus[0]) router.push(auth.menus[0].path) }
function doLogout() { auth.logoutAction(); router.push('/login') }
</script>
