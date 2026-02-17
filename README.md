# APR FC Management System Backend

A strong, secure, and scalable Express.js backend for the APR FC Management System, designed for the Rwanda Defence Force team.

## 🚀 Features

### 🔐 Authentication & Security
- JWT-based authentication
- Role-based access control (Customer, Beneficiary, Admin, Guest)
- Password hashing with bcrypt
- Rate limiting and security headers
- Input validation and sanitization

### 👥 User Management
- Multi-role user system
- Beneficiary (Investor) management with share tracking
- Admin permissions system
- Customer order history tracking

### 🏈 Jersey Management
- Complete jersey inventory system
- Stock management and tracking
- Image upload support
- Sales analytics

### 📦 Order Management
- Comprehensive order processing
- MTN payment integration ready
- Delivery tracking
- SMS notification system ready

### 📊 Analytics & Reporting
- Sales data tracking
- User statistics
- Order analytics
- Performance metrics

## 🛠 Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **Express Validator** - Input validation
- **Helmet** - Security headers
- **Morgan** - Logging
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
Apr-backend/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   ├── auth.js             # Authentication controller
│   ├── users.js            # User management controller
│   ├── jerseys.js          # Jersey management controller
│   └── orders.js           # Order management controller
├── middleware/
│   ├── auth.js             # Authentication middleware
│   └── validation.js       # Input validation middleware
├── models/
│   ├── User.js             # User model
│   ├── Jersey.js           # Jersey model
│   └── Order.js            # Order model
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── users.js            # User management routes
│   ├── jerseys.js          # Jersey management routes
│   ├── orders.js           # Order management routes
│   └── upload.js           # File upload routes
├── utils/
│   ├── helpers.js          # Utility functions
│   └── seeder.js           # Database seeder
├── uploads/                # File upload directory
├── .env                    # Environment variables
├── server.js               # Main server file
└── package.json            # Project dependencies
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd Apr-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env
   ```
   Update the `.env` file with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/apr_system
   JWT_SECRET=your_super_secret_jwt_key
   FRONTEND_URL=http://localhost:3000
   ```

4. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Seed sample data** (optional)
   ```bash
   npm run seed
   ```

## 📚 API Documentation

### Authentication Routes
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### User Management Routes
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)

### Jersey Management Routes
- `GET /api/jerseys` - Get all jerseys
- `POST /api/jerseys` - Create new jersey (Admin only)
- `GET /api/jerseys/:id` - Get jersey by ID
- `PUT /api/jerseys/:id` - Update jersey (Admin only)
- `DELETE /api/jerseys/:id` - Delete jersey (Admin only)

### Order Management Routes
- `GET /api/orders` - Get all orders (Admin only)
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id` - Update order status
- `DELETE /api/orders/:id` - Delete order (Admin only)

### File Upload Routes
- `POST /api/upload` - Upload files

## 🔐 Security Features

- **Rate Limiting**: Prevents brute force attacks
- **Helmet**: Sets security headers
- **CORS**: Configured for frontend access
- **Input Validation**: Sanitizes all inputs
- **Password Hashing**: Secure password storage
- **JWT Authentication**: Secure token-based auth
- **Role-Based Access**: Granular permission system

## 📊 Default Users

After running the seeder, you can use these default accounts:

**Admin User:**
- Email: `admin@apr.rw`
- Password: `admin123`
- Role: Admin

**Customer User:**
- Email: `john@example.com`
- Password: `password123`
- Role: Customer

**Beneficiary User:**
- Email: `investor@company.rw`
- Password: `investor123`
- Role: Beneficiary

## 🔄 Development Scripts

```bash
npm run dev      # Start development server with hot reload
npm start        # Start production server
npm run seed     # Seed database with sample data
npm test         # Run tests
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| NODE_ENV | Environment mode | development |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/apr_system |
| JWT_SECRET | JWT secret key | - |
| JWT_EXPIRE | JWT expiration time | 7d |
| FRONTEND_URL | Frontend URL | http://localhost:3000 |
| BCRYPT_ROUNDS | Password hashing rounds | 12 |

## 🚀 Deployment

### Production Deployment

1. **Set environment variables**
   ```bash
   export NODE_ENV=production
   export JWT_SECRET=your_production_secret
   ```

2. **Install production dependencies**
   ```bash
   npm ci --only=production
   ```

3. **Start the server**
   ```bash
   npm start
   ```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed to the APR FC team for internal use.

## 📞 Support

For support and questions, please contact the development team.

---

**Built with ❤️ for APR FC and the Rwanda Defence Force team**
