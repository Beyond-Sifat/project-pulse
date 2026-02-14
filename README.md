# ProjectPulse - Project Management System

A full-stack project management application built with Next.js 14, React 18, MongoDB, and JWT authentication.

## 🚀 Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Employee, Client)
- Protected routes and dashboard access
- User profile management

### 📁 Project Management
- Full CRUD operations for projects
- Role-based project visibility
- Project assignment to employees
- Status tracking (pending, in-progress, completed)
- Priority levels (low, medium, high)
- Deadline management

### 🔍 Advanced Features
- **Search**: Case-insensitive project title search
- **Filter**: By status, priority, and assigned employee
- **Sort**: By creation date, deadline, priority
- **Pagination**: Configurable items per page (5/10/20)

### 📊 Analytics Dashboard
- Project statistics and metrics
- Pie charts for status distribution
- Bar charts for priority analysis
- Completion rate tracking

### 👥 Role-Based Functionality

**Admin:**
- Create, read, update, delete projects
- Assign projects to employees
- View all projects and analytics
- Manage user profiles

**Employee:**
- View assigned projects
- Update project status
- Search and filter assigned projects

**Client:**
- View projects created for them
- Read-only access
- Track project progress

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT, bcryptjs
- **Charts**: Recharts
- **UI Components**: React Icons, Custom Components
- **State Management**: React Context API

## 📁 Project Structure

```
src/
├── app/
│   ├── (dashboardLayout)/          # Protected dashboard layout
│   │   ├── dashboard/
│   │   │   ├── admin/              # Admin dashboard
│   │   │   ├── employee/           # Employee dashboard
│   │   │   ├── client/             # Client dashboard
│   │   │   └── profile/            # User profile page
│   │   └── layout.jsx              # Dashboard layout with navigation
│   ├── api/                        # API routes
│   │   ├── analytics/              # Analytics endpoints
│   │   ├── auth/                   # Authentication endpoints
│   │   ├── profile/                # Profile endpoints
│   │   └── projects/               # Project CRUD endpoints
│   └── (publicLayout)/             # Public pages (login, register)
├── components/
│   ├── charts/                     # Chart components
│   ├── modals/                     # Modal components
│   └── ui/                         # UI components
├── context/                        # React context providers
├── lib/                            # Utility functions and middleware
├── models/                         # Mongoose models
└── utils/                          # Helper functions
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB database
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd project-pulse
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file with:
```env
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=3000
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Projects
- `GET /api/projects` - List projects (with search, filter, pagination)
- `POST /api/projects` - Create project (admin only)
- `GET /api/projects/[id]` - Get single project
- `PUT /api/projects/[id]` - Update project
- `DELETE /api/projects/[id]` - Delete project (admin only)

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile/password

### Analytics
- `GET /api/analytics/projects` - Project analytics (admin only)

## 🎨 UI Components

- **ProjectCard**: Display project information with actions
- **ProjectForm**: Create/update project form with validation
- **SearchFilter**: Search and filter controls
- **Pagination**: Pagination component with page size options
- **LoadingSkeleton**: Loading state placeholders
- **ConfirmationModal**: Delete confirmation dialogs
- **Toast**: Notification system

## 🔒 Security Features

- JWT token authentication
- Role-based route protection
- Password hashing with bcrypt
- Input validation and sanitization
- Protected API endpoints
- Secure password updates

## 📱 Responsive Design

- Mobile-first approach
- Responsive grid layouts
- Adaptive navigation sidebar
- Touch-friendly controls
- Cross-device compatibility

## 🎯 Future Enhancements

- Real-time notifications
- File upload functionality
- Project comments and discussions
- Team collaboration features
- Advanced reporting
- Mobile app version

## 📄 License

This project is proprietary and confidential.

## 🤝 Contributing

Please contact the project maintainers for contribution guidelines.