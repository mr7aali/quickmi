# Multi-Service Delivery & Logistics Platform

A comprehensive NestJS backend application for a multi-service delivery and logistics platform that connects customers, riders, and merchants for on-demand and scheduled delivery services.

## Overview

This platform enables seamless coordination between three primary user types:
- **Customers**: Place orders for delivery services
- **Riders**: Fulfill delivery orders and earn through a wallet system
- **Merchants**: Manage their business and delivery needs

The system supports multiple delivery categories, real-time tracking, integrated wallet payments, proof of delivery, and comprehensive user verification.

## Core Features

### 1. User Management & Authentication
- **Multi-Role System**: Support for customers, riders, and merchants
- **User Verification**: Document-based verification system with multiple verification types
- **Account Security**: User blocking capabilities and account restrictions
- **Profile Management**: Role-specific profiles (Rider profiles with vehicle info, Merchant business profiles)

### 2. Rider Management
- **Rider Types**: Support for different rider categories (bike, car, truck, etc.)
- **Online/Offline Status**: Real-time availability tracking
- **Rating System**: Performance-based rating system
- **Vehicle Information**: Vehicle registration and tracking

### 3. Order Management
- **Multi-Category Orders**: Support for various order types and categories
- **Scheduled Deliveries**: Support for both immediate and scheduled orders
- **Location Tracking**: Precise pickup and dropoff coordinates (lat/lng)
- **Order Status Workflow**: Complete order lifecycle management
- **Order Proofs**: Image and video proof of pickup/delivery
- **Order Assignment**: Automatic or manual rider assignment

### 4. Real-Time Tracking
- **Live GPS Tracking**: Real-time location updates for active orders
- **Location History**: Track rider movement during delivery
- **ETA Calculations**: Estimated time of arrival updates

### 5. Wallet & Payment System
- **Digital Wallets**: Individual wallet for each user
- **Transaction Management**: Complete transaction history and tracking
- **Multiple Transaction Types**: Credits, debits, refunds, earnings
- **Order-Linked Payments**: Automatic payment processing for orders
- **Transaction References**: External payment gateway integration support
- **Balance Management**: Real-time balance updates

### 6. Communication System
- **Order-Based Chat**: Real-time messaging between customers and riders
- **Message History**: Complete conversation logs per order
- **Notification System**: Push notifications for order updates, messages, and system alerts
- **Read Status Tracking**: Track notification read status

### 7. Quality Assurance
- **Dual Rating System**: Customers rate riders, riders rate customers
- **Review Comments**: Detailed feedback with each rating
- **Rating Analytics**: Track user ratings over time
- **Service Quality Monitoring**: Identify and reward top performers

### 8. Compliance & Safety
- **Cancellation Tracking**: Log all order cancellations with reasons
- **User Restrictions**: Temporary or permanent user restrictions
- **Restriction Management**: Time-based restriction enforcement
- **Violation Tracking**: Monitor user behavior and enforce policies

### 9. Proof of Service
- **Photo Documentation**: Image capture at pickup and delivery
- **Video Recording**: Video proof for high-value deliveries
- **Timestamped Records**: Automatic timestamp on all proofs
- **Proof Types**: Multiple proof categories (pickup, delivery, damage, etc.)

## Technical Architecture

### Tech Stack
- **Framework**: NestJS 11 (TypeScript)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (Passport)
- **Real-Time**: WebSockets for live tracking and chat
- **File Storage**: Cloudinary for images and videos
- **Validation**: class-validator, class-transformer
- **Password Hashing**: bcrypt
- **Geolocation**: PostGIS extension for spatial queries

### Database Schema Highlights

#### Core Entities
- **Users**: Centralized user management (id, role, full_name, phone, verification status)
- **User Verifications**: KYC/document verification (verification_type, document_url, status)
- **Rider Profiles**: Rider-specific data (rider_type, vehicle_number, online status, rating)
- **Merchant Profiles**: Business information (business_name, approval status)

#### Order Management
- **Orders**: Complete order lifecycle (pickup/dropoff addresses, coordinates, status, amount)
- **Order Proofs**: Multimedia evidence (proof_type, image_url, video_url)
- **Live Tracking**: Real-time GPS coordinates (lat, lng, updated_at)

#### Financial System
- **Wallets**: User balance management
- **Wallet Transactions**: Transaction ledger (type, amount, reference, status)

#### Communication & Feedback
- **Chat Messages**: Order-based messaging
- **Notifications**: System and order notifications
- **Ratings**: Bidirectional rating system

#### Compliance
- **Cancellation Logs**: Audit trail for cancellations
- **Restrictions**: User restriction management

## Key Use Cases

### For Customers
1. Place on-demand or scheduled delivery orders
2. Track deliveries in real-time
3. Communicate with riders through in-app chat
4. Rate and review service quality
5. Manage wallet balance and view transaction history
6. Receive notifications for order updates

### For Riders
1. Toggle online/offline status
2. Receive and accept delivery requests
3. Navigate to pickup and dropoff locations
4. Upload proof of pickup and delivery
5. Earn money through completed deliveries
6. Rate customers
7. Track earnings and wallet balance
8. Communicate with customers

### For Merchants
1. Manage business profile
2. Place bulk delivery orders
3. Track multiple deliveries
4. Manage payments and invoices

### For Administrators
1. Verify user documents and approve accounts
2. Monitor order flow and system health
3. Handle disputes and cancellations
4. Enforce restrictions on violating users
5. Analyze platform metrics and performance


## Security Features

- JWT-based authentication with access and refresh tokens
- Role-based access control (RBAC)
- Phone number verification
- Document verification for riders and merchants
- Encrypted password storage
- Rate limiting on sensitive endpoints
- Input validation and sanitization
- SQL injection protection via Prisma ORM
- XSS protection
- CORS configuration

## Real-Time Features

- Live order tracking via WebSockets
- Real-time chat messaging
- Push notifications
- Rider location updates
- Order status changes broadcast

## Business Logic

### Order Workflow
1. Customer creates order with pickup/dropoff details
2. System finds available riders based on location and type
3. Rider accepts order
4. Rider navigates to pickup location
5. Rider uploads pickup proof
6. Real-time tracking begins
7. Rider delivers to dropoff location
8. Rider uploads delivery proof
9. Payment processed from customer to rider
10. Both parties rate each other

### Wallet System
- Automatic deduction from customer wallet on order placement
- Automatic credit to rider wallet on order completion
- Commission deduction for platform (configurable)
- Refund processing for cancelled orders
- Withdrawal requests for riders

### Restriction System
- Automatic restrictions for excessive cancellations
- Manual restrictions by admin for policy violations
- Time-based restriction expiry
- Restriction escalation for repeat offenders

## Scalability Considerations

- Database indexing on frequently queried fields (user_id, order_id, status, created_at)
- Geospatial indexing for location-based queries
- Caching layer for frequently accessed data (Redis)
- Message queue for asynchronous tasks (Bull/RabbitMQ)
- CDN for static assets and proof images
- Horizontal scaling support
- Database read replicas for reporting queries

## Future Enhancements

- AI-based rider assignment optimization
- Dynamic pricing based on demand
- Multi-language support
- Referral and rewards program
- Subscription plans for frequent users
- Analytics dashboard for merchants
- Route optimization
- Weather-based adjustments
- Insurance integration
- Corporate accounts for businesses
- API for third-party integrations

## Installation & Setup

```bash
# Clone the repository
git clone <repository-url>
cd delivery-platform

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Start development server
npm run start:dev
```

## Environment Variables

```env
DATABASE_URL="postgresql://user:password@localhost:5432/delivery_db?schema=public"
JWT_ACCESS_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
REDIS_URL=redis://localhost:6379
PORT=3000
```

## Database Migrations

```bash
# Create a new migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset
```

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## License

UNLICENSED

---

**Note**: This is a production-ready platform designed for high scalability, reliability, and user experience. The architecture supports multiple deployment strategies including monolithic, microservices, or serverless approaches.
