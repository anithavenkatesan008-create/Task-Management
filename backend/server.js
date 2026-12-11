
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const db = require('./db')
const authRoutes = require('./routes/auth')
const taskRoutes = require('./routes/tasks')

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Authentication APIs
app.use('/api/auth', authRoutes)

// Task APIs
app.use('/api/tasks', taskRoutes)

// Test backend
app.get('/', (req, res) => {
    res.send('TaskFlow Backend is Running!')
})

// Test MySQL
app.get('/db-test', async (req, res) => {
    try {
        await db.query('SELECT 1')
        res.send('MySQL Connected Successfully!')
    } catch (error) {
        console.error(error.message)
        res.status(500).send('MySQL Connection Failed')
    }
})

// Start server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
