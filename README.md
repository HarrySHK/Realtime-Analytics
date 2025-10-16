# Food Delivery Analytics Platform

A comprehensive real-time analytics platform for food delivery systems built with NestJS backend and Next.js frontend.

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd food-delivery-analytics

# Run the complete setup script (Windows)
setup-complete.bat
```

### Option 2: Manual Setup

#### 1. Clone and Install

```bash
git clone <repository-url>
cd food-delivery-analytics

# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

#### 2. Start Docker Services

```bash
# Start MySQL and Redis containers
docker-compose up -d

# Wait for containers to start (30-60 seconds)
docker ps
```

#### 3. Database Setup

```bash
# Setup complete database with 50+ restaurants, 200+ dishes, 50+ orders, 50+ deliveries
Get-Content setup-database-complete.sql | docker exec -i food-delivery-mysql mysql -u fooduser -pfoodpassword
Get-Content backend\init-database.sql | docker exec -i food-delivery-mysql mysql -u fooduser -pfoodpassword
Get-Content backend\insert-dishes.sql | docker exec -i food-delivery-mysql mysql -u fooduser -pfoodpassword
Get-Content backend\insert-orders.sql | docker exec -i food-delivery-mysql mysql -u fooduser -pfoodpassword
Get-Content backend\insert-deliveries.sql | docker exec -i food-delivery-mysql mysql -u fooduser -pfoodpassword
```

**Verify data insertion:**
```bash
docker exec food-delivery-mysql mysql -u fooduser -pfoodpassword food_delivery_analytics -e "SELECT 'Restaurants:' as Table_Name, COUNT(*) as Count FROM restaurants UNION ALL SELECT 'Dishes:', COUNT(*) FROM dishes UNION ALL SELECT 'Orders:', COUNT(*) FROM orders UNION ALL SELECT 'Order Items:', COUNT(*) FROM order_items UNION ALL SELECT 'Deliveries:', COUNT(*) FROM deliveries;"
```

#### 4. Start Applications

**Backend:**
```bash
cd backend
npm run start:dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## 📊 Database Schema

The platform includes comprehensive data:

- **50 Restaurants** - Various cuisines and locations
- **200+ Dishes** - Diverse menu items across all restaurants
- **50+ Orders** - Realistic order data with multiple items
- **50+ Deliveries** - Complete delivery tracking information

## 🌐 Access Points

- **Backend API**: http://localhost:3000
- **Frontend Dashboard**: http://localhost:3001
- **API Documentation**: http://localhost:3000/api
- **WebSocket**: ws://localhost:3000 (Real-time updates)

## 🏗️ Architecture

### Backend (NestJS)
- **RESTful API** with Swagger documentation
- **Real-time WebSocket** connections
- **Event-driven architecture** with Redis Streams
- **TypeORM** for database operations
- **Comprehensive analytics** and reporting

### Frontend (Next.js)
- **Real-time dashboard** with live updates
- **Interactive charts** and visualizations
- **Responsive design** for all devices
- **WebSocket integration** for live data

### Database (MySQL)
- **Optimized schema** with proper indexes
- **Foreign key relationships** for data integrity
- **Performance indexes** for fast queries
- **Comprehensive sample data** for testing

## 📈 Features

### Real-time Analytics
- Live order tracking
- Delivery status updates
- Revenue monitoring
- Performance metrics

### Restaurant Management
- Order history
- Popular dishes analysis
- Peak hours identification
- Revenue tracking

### Delivery Optimization
- Driver assignment
- Route optimization
- Delivery time analysis
- Performance monitoring

## 🔧 API Endpoints

### Analytics
- `GET /analytics/system-wide` - System-wide analytics
- `GET /analytics/restaurant/:id` - Restaurant-specific analytics
- `GET /analytics/popular-dishes/:restaurantId` - Popular dishes
- `GET /analytics/delivery-times` - Delivery time analytics

### Orders
- `POST /orders` - Create new order
- `GET /orders` - Get all orders
- `GET /orders/active` - Get active orders
- `PUT /orders/:id/status` - Update order status

### Restaurants
- `GET /restaurants` - Get all restaurants
- `GET /restaurants/:id` - Get restaurant details
- `GET /restaurants/:id/dishes` - Get restaurant dishes

### Deliveries
- `GET /deliveries` - Get all deliveries
- `PUT /deliveries/:id/status` - Update delivery status
- `GET /deliveries/active` - Get active deliveries

## 🧪 Testing

```bash
# Backend tests
cd backend
npm run test
npm run test:e2e

# Frontend tests
cd frontend
npm run test
```

## 📝 Environment Variables

### Backend (.env)
```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=fooduser
DB_PASSWORD=foodpassword
DB_DATABASE=food_delivery_analytics
REDIS_HOST=localhost
REDIS_PORT=6379
NODE_ENV=development
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_WS_URL=ws://localhost:3000
```

## 🚀 Deployment

### Production Build

```bash
# Backend
cd backend
npm run build
npm run start:prod

# Frontend
cd frontend
npm run build
npm run start
```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

## 📊 Sample Data

The platform comes with comprehensive sample data:

- **Restaurants**: 50 restaurants across different cuisines
- **Dishes**: 200+ menu items with realistic pricing
- **Orders**: 50+ orders with multiple items each
- **Deliveries**: Complete delivery tracking with drivers
- **Analytics**: Real-time metrics and performance data

## 🔍 Monitoring

- **Real-time metrics** via WebSocket
- **Performance monitoring** with detailed analytics
- **Error tracking** and logging
- **Database performance** optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation at `/api`
- Review the comprehensive test suite

---

**Built with ❤️ using NestJS, Next.js, MySQL, and Redis**
