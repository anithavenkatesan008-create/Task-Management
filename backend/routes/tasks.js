
const express = require('express')
const db = require('../db')
const verifyToken = require('../middleware/authMiddleware')

const router = express.Router()

// GET: View logged-in user's tasks
router.get('/', verifyToken, async (req, res) => {
    try {
        const [tasks] = await db.query(
            'SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC',
            [req.user.id]
        )

        res.json(tasks)
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Server error' })
    }
})

// POST: Add a new task
router.post('/', verifyToken, async (req, res) => {
    try {
        const { title, priority, due_date } = req.body

        if (!title || typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                message: 'Task title is required'
            })
        }

        const validPriorities = ['High', 'Medium', 'Low']
        const selectedPriority = priority || 'Medium'

        if (!validPriorities.includes(selectedPriority)) {
            return res.status(400).json({
                message: 'Invalid priority'
            })
        }

        if (
            due_date &&
            !/^\d{4}-\d{2}-\d{2}$/.test(due_date)
        ) {
            return res.status(400).json({
                message: 'Invalid due date'
            })
        }

        const [result] = await db.query(
            `INSERT INTO tasks (user_id, title, priority, due_date)
             VALUES (?, ?, ?, ?)`,
            [
                req.user.id,
                title.trim(),
                selectedPriority,
                due_date || null
            ]
        )

        res.status(201).json({
            message: 'Task added successfully',
            id: result.insertId
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Server error' })
    }
})

// PUT: Update a task
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const { title, completed, priority, due_date } = req.body
        const { id } = req.params

        const validPriorities = ['High', 'Medium', 'Low']

        if (
            (title !== undefined &&
                (typeof title !== 'string' || !title.trim())) ||
            (completed !== undefined &&
                typeof completed !== 'boolean') ||
            (priority !== undefined &&
                !validPriorities.includes(priority)) ||
            (due_date !== undefined &&
                due_date !== null &&
                (typeof due_date !== 'string' ||
                    !/^\d{4}-\d{2}-\d{2}$/.test(due_date))) ||
            (title === undefined &&
                completed === undefined &&
                priority === undefined &&
                due_date === undefined)
        ) {
            return res.status(400).json({
                message: 'Provide valid task details'
            })
        }

        const [result] = await db.query(
            `UPDATE tasks
             SET title = COALESCE(?, title),
                 completed = COALESCE(?, completed),
                 priority = COALESCE(?, priority),
                 due_date = CASE
                     WHEN ? = 1 THEN ?
                     ELSE due_date
                 END
             WHERE id = ? AND user_id = ?`,
            [
                title === undefined ? null : title.trim(),
                completed === undefined ? null : completed,
                priority === undefined ? null : priority,
                due_date === undefined ? 0 : 1,
                due_date === undefined ? null : due_date,
                id,
                req.user.id
            ]
        )

        if (result.affectedRows === 0) {
            const [existing] = await db.query(
                'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
                [id, req.user.id]
            )

            if (existing.length === 0) {
                return res.status(404).json({
                    message: 'Task not found'
                })
            }
        }

        res.json({
            message: 'Task updated successfully'
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Server error' })
    }
})

// DELETE: Delete a task
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM tasks WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Task not found'
            })
        }

        res.json({
            message: 'Task deleted successfully'
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Server error' })
    }
})

module.exports = router
