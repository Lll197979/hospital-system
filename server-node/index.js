import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { initDB } from './db.js'
import { handleRegister, handleLogin, handleLogout, handleMe } from './handlers.js'

const app = express()
app.use(cors())
app.use(express.json())

app.post('/api/auth/register', handleRegister)
app.post('/api/auth/login', handleLogin)
app.post('/api/auth/logout', handleLogout)
app.get('/api/auth/me', handleMe)

const PORT = process.env.PORT || 8080

async function start() {
  await initDB()
  app.listen(PORT, () => {
    console.log(`=== Hospital Server ===`)
    console.log(`Listening on http://localhost:${PORT}`)
  })
}

start()
