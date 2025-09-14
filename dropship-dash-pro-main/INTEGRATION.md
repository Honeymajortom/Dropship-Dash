# Dropship Dashboard - Backend Integration Guide

## Overview

This guide explains how the Dropship Dashboard is integrated with the Textile Backend to provide a complete dropshipping management solution.

## Architecture

```
┌─────────────────┐    HTTP/HTTPS    ┌─────────────────┐
│   Frontend      │ ◄──────────────► │   Backend       │
│   (React + TS)  │                  │   (Node.js +    │
│                 │                  │    Express)     │
└─────────────────┘                  └─────────────────┘
                                              │
                                              ▼
                                    ┌─────────────────┐
                                    │   Database      │
                                    │   (MySQL)       │
                                    └─────────────────┘
```

## Backend API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:slug` - Get product by slug
- `GET /api/products/categories` - Get product categories
- `POST /api/products` - Create new product (Admin only)

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id` - Update order status

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID (Admin only)
- `PUT /api/users/:id` - Update user (Admin only)
- `PATCH /api/users/:id/role` - Update user role (Admin only)
- `DELETE /api/users/:id` - Delete user (Admin only)

## Frontend Integration

### 1. API Service Layer (`src/services/api.ts`)
- Centralized API communication
- Type-safe interfaces
- Error handling and response formatting
- Authentication token management

### 2. Authentication System (`src/hooks/useAuth.tsx`)
- JWT token management
- User session persistence
- Protected route implementation
- Login/logout functionality

### 3. Data Fetching Hooks (`src/hooks/useDashboard.tsx`)
- Real-time dashboard metrics
- Recent orders and products
- Loading states and error handling
- Data refresh capabilities

### 4. Protected Routes (`src/components/auth/ProtectedRoute.tsx`)
- Authentication checks
- Automatic redirects to login
- Loading states during auth verification

## Setup Instructions

### Backend Setup
1. Navigate to the textile backend directory:
   ```bash
   cd textile-backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. Start the backend server:
   ```bash
   npm start
   # Server will run on http://localhost:5000
   ```

### Frontend Setup
1. Navigate to the dropship dashboard directory:
   ```bash
   cd dropship-dash-pro-main
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   # Create .env.local file
   VITE_API_BASE_URL=http://localhost:5000/api
   ```

4. Start the development server:
   ```bash
   npm run dev
   # App will run on http://localhost:5173
   ```

## Environment Variables

### Backend (.env)
```env
PORT=5000
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=textile_commerce
JWT_SECRET=your_jwt_secret_key
```

### Frontend (.env.local)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Data Flow

### Dashboard Metrics
1. Frontend calls `dashboardAPI.getMetrics()`
2. API service makes parallel requests to:
   - `GET /api/orders` - Fetch orders
   - `GET /api/users` - Fetch users
   - `GET /api/products` - Fetch products
3. Data is aggregated and formatted
4. Metrics are displayed in real-time

### Authentication Flow
1. User enters credentials on login page
2. Frontend calls `authAPI.login(email, password)`
3. Backend validates credentials and returns JWT token
4. Token is stored in localStorage
5. User is redirected to dashboard
6. All subsequent API calls include the token

### Protected Routes
1. User navigates to protected route
2. `ProtectedRoute` component checks authentication
3. If not authenticated, redirects to login
4. If authenticated, renders the requested component

## Error Handling

### API Errors
- Network errors are caught and displayed
- HTTP status codes are handled appropriately
- User-friendly error messages are shown
- Retry mechanisms for failed requests

### Authentication Errors
- Invalid credentials show clear error messages
- Expired tokens trigger automatic logout
- Unauthorized access redirects to login

## Security Features

### JWT Authentication
- Secure token-based authentication
- Automatic token refresh
- Secure token storage in localStorage

### Route Protection
- All dashboard routes require authentication
- Admin-only routes check user roles
- Automatic session management

### API Security
- CORS enabled for local development
- Input validation on all endpoints
- SQL injection protection via Sequelize

## Development Workflow

### Adding New Features
1. Create backend API endpoint
2. Add corresponding frontend API method
3. Create React component/hook
4. Update routing and navigation
5. Test integration end-to-end

### Testing Integration
1. Start both backend and frontend
2. Test authentication flow
3. Verify data fetching
4. Check error handling
5. Test protected routes

## Troubleshooting

### Common Issues

#### CORS Errors
- Ensure backend CORS is properly configured
- Check API base URL in frontend config
- Verify backend is running on correct port

#### Authentication Issues
- Check JWT token in localStorage
- Verify backend JWT_SECRET is set
- Check token expiration

#### Database Connection
- Verify database credentials
- Ensure MySQL service is running
- Check database exists and is accessible

### Debug Mode
Enable debug logging in the backend:
```javascript
// In backend index.js
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});
```

## Performance Considerations

### API Optimization
- Parallel API calls for dashboard data
- Efficient database queries
- Response caching where appropriate

### Frontend Optimization
- React Query for data management
- Lazy loading of components
- Efficient re-rendering with proper state management

## Deployment

### Backend Deployment
1. Set production environment variables
2. Use PM2 or similar process manager
3. Configure reverse proxy (Nginx)
4. Enable HTTPS

### Frontend Deployment
1. Build production bundle: `npm run build`
2. Deploy to CDN or static hosting
3. Configure environment variables
4. Update API base URL for production

## Support

For integration issues or questions:
1. Check the backend logs for errors
2. Verify API endpoints are accessible
3. Check browser network tab for failed requests
4. Ensure all environment variables are set correctly

## Future Enhancements

- Real-time notifications via WebSockets
- Advanced analytics and reporting
- Multi-tenant support
- API rate limiting
- Enhanced security features
