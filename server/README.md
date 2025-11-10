# HomeSchool Planner Server

A Node.js/Express backend for the HomeSchool Planner application.

## Features

- **Authentication System**
  - JWT-based authentication
  - Role-based access control (Parent/Student)
  - Secure password hashing
  - Token-based session management

- **User Management**
  - Parent account creation
  - Student account management
  - Profile management
  - Parent-child relationship handling

- **Lesson Management**
  - CRUD operations for lessons
  - Status tracking
  - Student assignment
  - Progress monitoring

- **Data Validation**
  - Input validation using express-validator
  - MongoDB schema validation
  - Error handling middleware

## Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JSON Web Tokens (JWT)
- **Validation**: express-validator
- **Security**: bcryptjs for password hashing

## Project Setup

```bash
# Install dependencies
npm install

# Start development server with nodemon
npm run dev

# Start production server
npm start
```

## Environment Configuration

Create a `.env` file in the server root directory:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/homeschool-app
JWT_SECRET=your-secret-key-here
FRONTEND_URL=http://localhost:5173
```

## Project Structure

```
server/
├── src/
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Custom middleware
│   ├── models/         # Mongoose models
│   ├── routes/         # Express routes
│   └── index.js        # Application entry point
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - User login
- GET `/api/auth/profile` - Get user profile

### Lessons
- GET `/api/lessons` - Get all lessons
- GET `/api/lessons/:id` - Get specific lesson
- POST `/api/lessons` - Create new lesson
- PUT `/api/lessons/:id` - Update lesson
- DELETE `/api/lessons/:id` - Delete lesson

### Children (Parent Only)
- POST `/api/auth/children` - Add child account
- PUT `/api/auth/children/:id` - Update child account
- DELETE `/api/auth/children/:id` - Delete child account

## Models

### User Model
- Email (unique)
- Password (hashed)
- Name
- Role (parent/student)
- Children (for parents)
- Parent (for students)
- Grade (for students)

### Lesson Model
- Student reference
- Subject
- Title
- Description
- Date
- Duration
- Status
- Created by
- Completion tracking

## Middleware

- **auth.js**: JWT authentication
- **validation**: Request validation
- **error handling**: Global error handling

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- CORS configuration
- Input validation
- Error handling
- Rate limiting (TODO)

## Error Handling

The application includes comprehensive error handling:
- Validation errors
- Authentication errors
- Database errors
- Generic error handling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT