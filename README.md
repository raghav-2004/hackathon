# 🚀 SamskritiVault Backend API

A comprehensive backend API for the SamskritiVault cultural heritage platform, built with Node.js, Express, and MongoDB.

## ✨ Features

- **RESTful API** for religious places management
- **User Authentication** with JWT tokens
- **Advanced Search** with filters and geospatial queries
- **Review System** for user feedback
- **Image Upload** support via Cloudinary
- **Rate Limiting** and security features
- **MongoDB** with Mongoose ODM
- **Comprehensive Error Handling**

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT + bcryptjs
- **File Upload**: Multer + Cloudinary
- **Validation**: Mongoose schemas
- **Security**: CORS, Rate Limiting

## 📁 Project Structure

```
backend/
├── src/
│   ├── models/           # Database models
│   ├── controllers/      # Business logic
│   ├── routes/          # API endpoints
│   ├── middleware/      # Custom middleware
│   ├── utils/           # Utility functions
│   ├── config/          # Configuration files
│   └── server.js        # Main server file
├── package.json
├── env.example          # Environment variables template
└── README.md
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Copy `env.example` to `.env` and fill in your values:
```bash
cp env.example .env
```

Required environment variables:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/samskritivault
JWT_SECRET=your-secret-key
GROQ_API_KEY=your-groq-api-key
```

### 3. Start Development Server
```bash
npm run dev
```

The server will start on `http://localhost:5000`

### 4. Seed Database (Optional)
```bash
npm run seed
```

## 📚 API Endpoints

### Religious Places
- `GET /api/religious-places` - Get all places with pagination
- `GET /api/religious-places/featured` - Get featured places
- `GET /api/religious-places/category/:category` - Get places by category
- `GET /api/religious-places/search` - Search places with filters
- `GET /api/religious-places/nearby` - Find places near coordinates
- `GET /api/religious-places/stats` - Get statistics
- `GET /api/religious-places/:id` - Get place by ID

### Users
- `POST /api/users/register` - User registration
- `POST /api/users/login` - User authentication
- `GET /api/users/profile` - Get user profile

### Reviews
- `GET /api/reviews/place/:placeId` - Get reviews for a place
- `POST /api/reviews` - Create a review

### Search
- `GET /api/search` - Advanced search functionality

## 🔐 Authentication

The API uses JWT tokens for authentication. Protected routes require a valid token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 🗄️ Database Models

### ReligiousPlace
- Basic info (name, category, state, deity)
- Detailed descriptions and significance
- Images and coordinates
- Ratings and visit counts
- Tags and metadata

### User
- Authentication details
- Profile information
- Preferences and statistics
- Social links and location

### Review
- User ratings and feedback
- Photos and helpful votes
- Accessibility information
- Reporting system

## 🔍 Advanced Features

### Geospatial Search
Find religious places within a radius of coordinates:
```
GET /api/religious-places/nearby?lat=25.3176&lng=83.0199&radius=50
```

### Text Search
Search across multiple fields:
```
GET /api/religious-places/search?query=shiva&category=temples
```

### Advanced Filtering
Filter by rating, state, category, and more:
```
GET /api/religious-places?category=temples&minRating=4.5&state=Uttar%20Pradesh
```

## 🚀 Production Deployment

### 1. Build the Application
```bash
npm run build
```

### 2. Set Production Environment
```env
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-secret
```

### 3. Start Production Server
```bash
npm start
```

## 🧪 Testing

Run the test suite:
```bash
npm test
```

## 📊 Health Check

Check API status:
```
GET /health
```

Response:
```json
{
  "status": "OK",
  "message": "SamskritiVault Backend is running",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team

---

**Built with ❤️ for preserving and sharing India's rich cultural heritage**
