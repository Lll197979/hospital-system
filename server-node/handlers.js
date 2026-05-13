import * as db from './db.js'
import * as auth from './auth.js'

const VALID_ROLES = ['patient', 'doctor', 'nurse', 'pharmacist', 'insurance', 'admin']

const ROLE_MENUS = {
  patient: [
    { path: '/appointments', name: '预约挂号', icon: 'Calendar' },
    { path: '/emr', name: '我的病历', icon: 'Document' },
    { path: '/billing', name: '在线缴费', icon: 'Wallet' },
  ],
  doctor: [
    { path: '/doctor/visit', name: '接诊列表', icon: 'UserFilled' },
    { path: '/doctor/prescription', name: '处方开具', icon: 'Edit' },
    { path: '/doctor/exam', name: '检验检查开单', icon: 'FirstAidKit' },
    { path: '/emr', name: '病历调阅', icon: 'Document' },
    { path: '/dashboard', name: '运营指标', icon: 'DataLine' },
  ],
  nurse: [
    { path: '/nurse/execution', name: '医嘱执行', icon: 'Checked' },
    { path: '/nurse/rounds', name: '护理记录', icon: 'Notebook' },
    { path: '/nurse/incident', name: '不良事件', icon: 'WarningFilled' },
  ],
  pharmacist: [
    { path: '/pharmacy/audit', name: '处方审核', icon: 'Search' },
    { path: '/pharmacy/dispense', name: '药品配发', icon: 'Present' },
    { path: '/pharmacy/inventory', name: '库存管理', icon: 'Box' },
  ],
  insurance: [
    { path: '/insurance/upload', name: '费用上传', icon: 'Upload' },
    { path: '/insurance/audit', name: '医保审核', icon: 'Checked' },
    { path: '/insurance/settlement', name: '结算报表', icon: 'DataAnalysis' },
    { path: '/billing/receipt', name: '电子票据', icon: 'Tickets' },
  ],
  admin: [
    { path: '/dashboard', name: '运营仪表盘', icon: 'DataLine' },
    { path: '/admin/roles', name: '权限管理', icon: 'Setting' },
    { path: '/admin/audit', name: '审计日志', icon: 'DocumentChecked' },
    { path: '/appointments', name: '预约管理', icon: 'Calendar' },
    { path: '/pharmacy/inventory', name: '库存管理', icon: 'Box' },
  ],
}

function extractToken(req) {
  const header = req.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice(7)
  return ''
}

function getMenusForRole(role) { return ROLE_MENUS[role] || [] }

export async function handleRegister(req, res) {
  try {
    const { username, password, role } = req.body
    if (!username) return res.status(400).json({ code: 400, message: '用户名不能为空' })
    if (!password || password.length < 4) return res.status(400).json({ code: 400, message: '密码不能少于4个字符' })
    if (!VALID_ROLES.includes(role)) return res.status(400).json({ code: 400, message: '无效的角色' })

    const hash = await auth.hashPassword(password)
    const ok = await db.insertUser(username, hash, role)
    if (!ok) return res.status(400).json({ code: 400, message: '用户名已存在' })
    res.json({ code: 200, message: '注册成功' })
  } catch {
    res.status(500).json({ code: 500, message: '服务器内部错误' })
  }
}

export async function handleLogin(req, res) {
  try {
    const { username, password } = req.body
    if (!username || !password) return res.status(401).json({ code: 401, message: '用户名或密码错误' })

    const user = await db.findUserByUsername(username)
    if (!user) return res.status(401).json({ code: 401, message: '用户名或密码错误' })

    const valid = await auth.verifyPassword(password, user.password_hash)
    if (!valid) return res.status(401).json({ code: 401, message: '用户名或密码错误' })

    const token = auth.generateToken()
    await db.insertSession(user.id, token)

    res.json({ code: 200, token, role: user.role, userName: user.username, menus: getMenusForRole(user.role) })
  } catch {
    res.status(500).json({ code: 500, message: '服务器内部错误' })
  }
}

export async function handleLogout(req, res) {
  const token = extractToken(req)
  if (!token) return res.status(401).json({ code: 401, message: '未提供认证令牌' })
  await db.deleteSession(token)
  res.json({ code: 200, message: '已退出' })
}

export async function handleMe(req, res) {
  const token = extractToken(req)
  if (!token) return res.status(401).json({ code: 401, message: '未提供认证令牌' })

  const session = await db.findSessionByToken(token)
  if (!session) return res.status(401).json({ code: 401, message: '令牌无效或已过期' })

  const user = await db.findUserById(session.user_id)
  if (!user) return res.status(401).json({ code: 401, message: '用户不存在' })

  res.json({ code: 200, role: user.role, userName: user.username, menus: getMenusForRole(user.role) })
}
