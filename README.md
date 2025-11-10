# HomeSchool Planner

A comprehensive web application for managing homeschool lessons, student progress, and educational activities.

## Overview

HomeSchool Planner is designed to help parents and students manage their homeschooling journey effectively. The application provides tools for lesson planning, progress tracking, and student management.

## Key Features

- **Interactive Calendar**
  - Visual lesson planning
  - Drag-and-drop scheduling
  - Status tracking
  - Quick actions

- **User Management**
  - Parent accounts
  - Student accounts
  - Role-based access
  - Profile management

- **Lesson Management**
  - Create and schedule lessons
  - Track progress
  - Status updates
  - Resource management

- **Progress Tracking**
  - Visual progress indicators
  - Subject-wise tracking
  - Completion rates
  - Performance analytics

## Project Structure

The project is divided into two main parts:

### Frontend (`/frontend`)
- Vue 3 application
- Interactive UI with PrimeVue
- FullCalendar integration
- State management with Pinia

### Backend (`/server`)
- Node.js/Express server
- MongoDB database
- JWT authentication
- RESTful API

## Getting Started

1. Clone the repository:
```bash
git clone https://github.com/LeKohrs/Home-School-Planner.git
cd homeschool-app
```

2. Set up the server:
```bash
cd server
npm install
# Create .env file with required variables
npm run dev
```

3. Set up the frontend:
```bash
cd frontend
npm install
# Create .env file if needed
npm run dev
```

4. Open http://localhost:5173 in your browser

## Technology Stack

### Frontend
- Vue 3
- Vite
- PrimeVue
- FullCalendar
- Pinia
- Axios

### Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JWT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT

## Author

LeKohrs