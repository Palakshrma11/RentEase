# RentEase – Furniture & Appliance Rental Platform

RentEase is a full-stack web application that allows customers to rent furniture and home appliances online. Customers can browse products, manage their cart, place rental orders, make payments, and track their rentals.

The platform also provides an admin dashboard to manage products, orders, deliveries, returns, maintenance, and customer services.

## Features

### Customer Features
- User registration and login
- Browse available rental products
- View product details
- Add products to cart
- Manage shopping cart
- Place rental orders
- Cash on Delivery
- Online payments using Razorpay
- View and track rental orders
- Request product returns
- Track delivery information
- Manage customer profile

### Admin Features
- Admin dashboard
- Product management
- Order management
- Customer management
- Rental and return management
- Security deposit refund tracking
- Delivery management
- Maintenance management
- Damage reports
- Customer dispute management
- Service area management
- Reports and analytics

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios

### Backend
- Node.js
- Express.js
- REST API
- JWT Authentication

### Database
- MongoDB
- Mongoose

### Payment Gateway
- Razorpay (Test Mode)

### Cloud Storage
- Cloudinary

### Development Tools
- Visual Studio Code
- Git
- GitHub
- npm

## Project Structure

```text
RentEase/
│
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── package-lock.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the Project

```bash
cd RentEase
```

### 3. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend:

```bash
npm run dev
```

### 4. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local frontend URL displayed in your terminal.

## Environment Variables

Never upload actual environment variables, passwords, API keys, or database credentials to GitHub.

Use `.env.example` as a reference for configuration.

## Payment Integration

RentEase integrates Razorpay for online payment processing.

The project uses Razorpay Test Mode for development and payment testing.

## Security

- JWT-based authentication
- Protected API routes
- Admin authorization
- Environment variable configuration
- Server-side product price verification

## Future Enhancements

- Live deployment
- Enhanced rental recommendations
- Advanced analytics
- Improved notification system

## Developer

**Palak Sharma**

Project: RentEase – Furniture & Appliance Rental Platform

## License

This project is developed for educational and portfolio purposes.