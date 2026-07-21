# README.md

```markdown
# E-Commerce Frontend

A modern, scalable, and responsive **Single Page Application (SPA)** built using **React**, **Vite**, and **Tailwind CSS**. This frontend integrates with a serverless AWS backend to provide a complete e-commerce experience, including product browsing, shopping cart management, secure checkout, order tracking, and an administrator portal.

---

## Features

### Customer Features

- Browse products
- Search products
- Filter by category
- Shopping cart
- Secure checkout
- Order confirmation
- View order history
- Responsive UI

### Administrator Features

- Secure Admin Portal
- Add new products
- Update product inventory
- Edit product details
- Image upload validation
- Inventory management

---

# Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | Component-based UI |
| Vite | Development & Build Tool |
| Tailwind CSS | Styling |
| JavaScript (ES6+) | Frontend Logic |
| Amazon Cognito | Authentication |
| REST API | Backend Communication |
| Amazon S3 | Static Website Hosting |
| Amazon CloudFront | Global CDN |
| AWS API Gateway | API Gateway |
| AWS Lambda | Serverless Backend |
| DynamoDB | Database |

---

# Architecture

```

```
            User Browser
                 │
                 ▼
      Amazon CloudFront CDN
                 │
                 ▼
          Amazon S3 Hosting
                 │
         React + Vite SPA
                 │
      REST API (HTTP/HTTPS)
                 │
         Amazon API Gateway
                 │
         AWS Lambda Services
                 │
          Amazon DynamoDB
```

```

---

# Project Structure

```

src/
│
├── components/
│   ├── ProductList.jsx
│   ├── ShoppingCart.jsx
│   ├── MyOrders.jsx
│   ├── AdminDashboard.jsx
│   └── OrderSuccess.jsx
│
├── services/
│   └── api.js
│
├── App.jsx
├── main.jsx
└── index.css

```

---

# Customer Workflow

1. Browse products
2. Search or filter products
3. Add products to cart
4. Checkout
5. Complete payment
6. View order confirmation
7. Track previous orders

---

# Administrator Workflow

1. Login with Admin account
2. Open Admin Dashboard
3. Create products
4. Update inventory
5. Modify prices
6. Upload product images
7. Manage catalog

---

# Core Components

## ProductList

- Displays products
- Search functionality
- Category filtering
- Loading states
- Empty state handling

---

## ShoppingCart

- Cart management
- Quantity updates
- Total calculation
- Checkout initiation

---

## OrderSuccess

- Displays successful order confirmation
- Redirects user after payment

---

## MyOrders

- Displays previous orders
- Shows order status
- Order tracking

---

## AdminDashboard

- Product creation
- Product editing
- Inventory management
- Image upload validation
- Role-based access

---

# API Integration

All backend communication is handled through:

```

src/services/api.js

````

Responsibilities include:

- Fetch products
- Create products
- Update inventory
- Fetch cart
- Checkout
- Order management
- Error handling

---

# Authentication

Authentication is implemented using **Amazon Cognito**.

Features include:

- User login
- Session management
- JWT authentication
- Protected routes
- Role-based UI rendering

Only authorized administrators can access the Admin Dashboard.

---

# Image Upload Validation

To protect backend storage:

- Maximum image size: **250 KB**
- Prevents oversized uploads
- Helps avoid DynamoDB item size limitations

---

# Responsive Design

The application supports:

- Desktop
- Laptop
- Tablet
- Mobile devices

Built using Tailwind CSS utility classes.

---

# Running the Project

## Clone Repository

```bash
git clone <repository-url>
````

```bash
cd ecommerce-frontend
```

---

## Install Dependencies

```bash
npm install
```

---

## Start Development Server

```bash
npm run dev
```

Application runs at:

```
http://localhost:5173
```

---

## Production Build

```bash
npm run build
```

---

## Preview Production Build

```bash
npm run preview
```

---

# Environment Variables

Create a `.env` file in the project root.

```env
VITE_API_GATEWAY_URL=https://your-api-url.amazonaws.com
VITE_COGNITO_USER_POOL_ID=xxxxxxxx
VITE_COGNITO_CLIENT_ID=xxxxxxxx
```

---

# Deployment

The frontend is deployed using:

* Amazon S3
* Amazon CloudFront
* HTTPS
* Global CDN

Deployment Steps:

1. Build the application

```
npm run build
```

2. Upload the `dist` folder to S3

3. Configure CloudFront

4. Enable SPA routing

5. Invalidate CloudFront cache

---

# Backend Services

The frontend communicates with the following AWS services:

* Product Service
* Cart Service
* Inventory Service
* Order Service
* Payment Service
* Search Service

All communication occurs through REST APIs exposed by Amazon API Gateway.

---

# Security

* Amazon Cognito Authentication
* JWT Token Validation
* HTTPS Communication
* Role-Based Access Control (RBAC)
* Protected Admin Routes
* Client-side File Validation

---

# Future Improvements

* Wishlist
* Product Reviews
* Coupons & Discounts
* Multiple Payment Gateways
* Dark Mode
* Notifications
* Multi-language Support
* PWA Support
* Unit Testing
* End-to-End Testing
* Docker Deployment
* CI/CD Pipeline

---

# License

This project is developed for educational and enterprise learning purposes.

---

# Author

**Syed Abdul Rahman**

Project Intern

IDP Education

React • Vite • Tailwind CSS • AWS • Serverless Architecture

```

This README is based on the architecture and implementation details provided in your uploaded document. :contentReference[oaicite:0]{index=0}
```
