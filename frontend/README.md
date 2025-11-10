# HomeSchool Planner Frontend

A Vue 3 application for managing homeschool lessons and student progress.

## Features

- **User Authentication**
  - Parent and student login/registration
  - Role-based access control
  - Secure JWT-based authentication

- **Calendar Management**
  - Interactive calendar view using FullCalendar
  - Drag-and-drop lesson scheduling
  - Color-coded lesson status
  - Quick lesson status updates

- **Lesson Management**
  - Create, edit, and delete lessons
  - Track lesson status (pending, in-progress, completed)
  - Lesson filtering and sorting
  - Student assignment

- **Student Management** (Parent Only)
  - Add and manage student accounts
  - Track student progress
  - Grade level management

- **Progress Tracking**
  - Visual progress indicators
  - Subject-wise completion rates
  - Status-based filtering
  - Detailed progress reports

## Technology Stack

- **Framework**: Vue 3 with Composition API
- **Build Tool**: Vite
- **State Management**: Pinia
- **UI Components**: PrimeVue
- **Calendar**: FullCalendar
- **HTTP Client**: Axios
- **Form Validation**: Vuelidate

## Project Setup

\`\`\`bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
\`\`\`

## Environment Configuration

Create a \`.env\` file in the frontend root directory:

\`\`\`env
VITE_API_URL=http://localhost:3000
\`\`\`

## Project Structure

\`\`\`
frontend/
├── src/
│   ├── components/      # Reusable Vue components
│   ├── views/          # Page components
│   ├── stores/         # Pinia state management
│   ├── services/       # API services
│   ├── utils/          # Utility functions
│   ├── router/         # Vue Router configuration
│   ├── App.vue         # Root component
│   └── main.js         # Application entry point
├── public/             # Static assets
└── index.html          # HTML entry point
\`\`\`

## Key Components

- **Auth.vue**: Handles user authentication and registration
- **Calendar.vue**: Interactive lesson calendar view
- **LessonManagement.vue**: CRUD operations for lessons
- **ChildManagement.vue**: Student account management
- **Dashboard.vue**: Overview and statistics
- **StudentProgress.vue**: Progress tracking and reporting

## State Management

The application uses Pinia stores for state management:
- **authStore**: User authentication and profile management
- **lessonStore**: Lesson CRUD and status management

## Utils and Services

- **statusUtils.js**: Status management utilities
- **toastUtils.js**: Toast notification helpers
- **lessonService.js**: API communication for lessons

## Security

- JWT-based authentication
- Role-based access control
- Secure credential handling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT
