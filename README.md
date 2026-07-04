# ⚒️ TaskForge AI

<p align="center">
  <strong>AI-powered Kanban task management application</strong>
</p>

<p align="center">
  Organize projects, move tasks with drag and drop, track progress, and generate structured subtasks with Gemini AI.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Angular-16.2-DD0031?logo=angular&logoColor=white" alt="Angular">
  <img src="https://img.shields.io/badge/Spring%20Boot-Backend-6DB33F?logo=springboot&logoColor=white" alt="Spring Boot">
  <img src="https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white" alt="MySQL">
  <img src="https://img.shields.io/badge/Flask-AI%20Service-000000?logo=flask&logoColor=white" alt="Flask">
  <img src="https://img.shields.io/badge/Gemini-AI-8E75B2?logo=googlegemini&logoColor=white" alt="Gemini AI">
</p>

---

## 📌 Overview

**TaskForge AI** is a full-stack Kanban task management application built with Angular, Spring Boot, MySQL, Flask, and Gemini AI.

The application helps users organize work visually through three columns:

- `TODO`
- `IN_PROGRESS`
- `DONE`

Tasks can be created, edited, deleted, searched, filtered, reordered, and moved between columns using drag and drop.

The AI module transforms one large project idea into a structured list of practical subtasks. Before saving them, the user can review, edit, remove, prioritize, and assign due dates to every generated subtask.

---

## ✨ Features

### Kanban task management

- Create, edit, and delete tasks
- Three Kanban columns
- Drag and drop between columns
- Reorder tasks inside the same column
- Save task positions in MySQL
- Search by title or description
- Filter by status and priority
- Detect overdue tasks
- Display task statistics

### AI subtask generator

- Enter a large task or project
- Add a project description
- Choose the number of subtasks
- Select a default priority
- Add a final due date
- Select French, English, or Arabic
- Generate structured subtasks with Gemini AI
- Edit generated subtasks before saving
- Remove unwanted subtasks
- Save all accepted subtasks in one batch request

---

## 🧠 Example

### User input

```text
Create an e-commerce application with Angular and Spring Boot.
```

### AI-generated subtasks

```text
1. Design the database
2. Develop user authentication
3. Create the product catalog
4. Add the shopping cart
5. Implement order management
6. Test the complete application
```

---

## 🏗️ Architecture

```text
Angular Frontend (4200)
        │
        ├──────────────► Flask AI Service (5002) ─────► Gemini API
        │
        ▼
Spring Boot API (8081)
        │
        ▼
MySQL Database
```

---

## 📁 Project Structure

```text
TaskFlowAI/
├── taskforgeai/          # Spring Boot backend
├── TaskForgeFront/       # Angular frontend
├── service.ia/           # Flask and Gemini AI service
└── README.md
```

---

## 🛠️ Technologies

### Frontend

- Angular 16
- TypeScript
- HTML5
- CSS3
- Reactive Forms
- Angular Forms
- Angular HttpClient
- Angular CDK Drag & Drop

### Backend

- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- Bean Validation
- Maven

### Database

- MySQL

### Artificial Intelligence

- Python
- Flask
- Flask-CORS
- Google Gemini API
- `google-genai`
- Pydantic
- `python-dotenv`

### Development tools

- Git
- GitHub
- Postman
- Visual Studio Code
- IntelliJ IDEA

---

## 🔗 API Endpoints

### Spring Boot API

Base URL:

```text
http://localhost:8081/api/tasks
```

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/tasks` | Get all tasks |
| `GET` | `/api/tasks/{id}` | Get one task |
| `GET` | `/api/tasks?search=keyword` | Search tasks |
| `GET` | `/api/tasks?status=TODO` | Filter by status |
| `GET` | `/api/tasks?priority=HIGH` | Filter by priority |
| `GET` | `/api/tasks/statistics` | Get statistics |
| `POST` | `/api/tasks` | Create one task |
| `POST` | `/api/tasks/batch` | Create multiple tasks |
| `PUT` | `/api/tasks/{id}` | Update a task |
| `PATCH` | `/api/tasks/{id}/move` | Move a task |
| `PUT` | `/api/tasks/reorder` | Reorder multiple tasks |
| `DELETE` | `/api/tasks/{id}` | Delete a task |

### Flask AI API

Base URL:

```text
http://localhost:5002/api/ai
```

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/ai/health` | Check AI service status |
| `POST` | `/api/ai/generate-subtasks` | Generate project subtasks |

---

## 📤 Task Request Example

```json
{
  "title": "Create the Angular frontend",
  "description": "Build the Kanban board with drag and drop.",
  "priority": "HIGH",
  "status": "TODO",
  "dueDate": "2026-07-20",
  "position": 0
}
```

---

## 🤖 AI Request Example

```json
{
  "projectTitle": "Create an e-commerce application",
  "description": "Angular and Spring Boot application with products, cart, and orders.",
  "finalDueDate": "2026-08-10",
  "subtaskCount": 6,
  "defaultPriority": "HIGH",
  "language": "en"
}
```

---

## ⚙️ Installation

### Prerequisites

Install:

- Java 17 or later
- Node.js and npm
- Angular CLI
- MySQL
- Python 3.10 or later
- Git

### 1. Clone the repository

```bash
git clone https://github.com/azizbrahim536-coder/TaskFlowAI.git
cd TaskFlowAI
```

### 2. Configure and run Spring Boot

Open:

```text
taskforgeai/src/main/resources/application.properties
```

Example:

```properties
spring.application.name=TaskForgeAI

spring.datasource.url=jdbc:mysql://localhost:3306/TaskForgeAI?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

server.port=8081
server.servlet.context-path=/api
```

Run:

```bash
cd taskforgeai
mvnw.cmd spring-boot:run
```

### 3. Install and run Angular

```bash
cd TaskForgeFront
npm install
npm install @angular/cdk@16.2.12
ng serve
```

Frontend:

```text
http://localhost:4200
```

### 4. Configure and run the AI service

```bash
cd service.ia
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create `.env`:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-2.5-flash
```

Run:

```bash
python app.py
```

AI service:

```text
http://localhost:5002
```

---

## ▶️ Run the Complete Application

Run each service in a separate terminal:

```text
Angular frontend:    http://localhost:4200
Spring Boot backend: http://localhost:8081/api
Flask AI service:    http://localhost:5002/api/ai
```

Recommended startup order:

```text
1. MySQL
2. Spring Boot
3. Flask AI service
4. Angular
```

---

## 🔐 Security

- Store the Gemini API key in `service.ia/.env`
- Never commit `.env`
- Never commit database passwords
- Use `.env.example` with placeholder values
- Validate AI responses before saving
- Validate task data in Spring Boot

Recommended `service.ia/.gitignore`:

```gitignore
.env
venv/
__pycache__/
*.pyc
```

---

## 🚀 Future Improvements

- JWT authentication
- Multiple Kanban boards
- Team collaboration
- Task comments
- File attachments
- Email reminders
- Browser notifications
- Dark mode
- Activity history
- AI deadline estimation
- AI project summaries
- Productivity charts
- PDF export
- Cloud deployment

---

## 👨‍💻 Author

**Mohamed Aziz Brahim**

- GitHub: [azizbrahim536-coder](https://github.com/azizbrahim536-coder)

---

## 📄 License

This project was created for learning, demonstration, and portfolio purposes.
