# Task Management Application

## Project Overview
Task Management Application is a full-stack web application that helps users create, manage, update, and track their daily tasks efficiently.

Users can register, log in, and manage their personal tasks through a simple and user-friendly interface.

## Features
- User Registration and Login
- Secure Authentication using JWT
- Add New Tasks
- Edit Existing Tasks
- Delete Tasks
- Mark Tasks as Completed or Pending
- Set Task Priority (High, Medium, Low)
- Set Due Dates
- Search Tasks
- Filter Tasks by Status, Priority, and Due Date
- Responsive User Interface
- Individual User Task Management

## Technologies Used

### Frontend
- React.js
- Vite
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- JWT Authentication
- bcryptjs

### Database
- TiDB Cloud (MySQL Compatible Database)

### Deployment
- Render
- GitHub

## Project Structure

```text
Task-Management/
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── db.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/anithavenkatesan008-create/Task-Management.git
```

### 2. Backend Setup

```bash
cd Task-Management/backend
npm install
```

Create a `.env` file inside the backend folder and configure:

```env
PORT=5000
DB_HOST=your_database_host
DB_PORT=4000
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=taskflow_db
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Task-Management/frontend
npm install
npm run dev
```

## Application Workflow

1. Users register with their name, email, and password.
2. Users log in securely.
3. Users access their personal dashboard.
4. Users create, update, complete, and delete tasks.
5. Users can search and filter tasks.
6. Each user can access only their own tasks.

## Learning Outcomes

- Understanding full-stack application development.
- Implementing REST API integration.
- Learning authentication and
