# E-Commerce Frontend

A modern, scalable, and responsive **Single Page Application (SPA)** built using **React**, **Vite**, and **Tailwind CSS**. This frontend integrates with a serverless AWS backend to provide a complete e-commerce experience, including product browsing, shopping cart management, secure checkout, order tracking, and an administrator portal.

## Features

### Customer
- Browse products
- Search and filter products
- Shopping cart
- Secure checkout
- Order history
- Responsive UI

### Administrator
- Secure Admin Portal
- Add/Edit products
- Inventory management
- Image upload validation

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Amazon Cognito
- AWS API Gateway
- AWS Lambda
- Amazon DynamoDB
- Amazon S3
- Amazon CloudFront

## Architecture

```text
User Browser
      │
      ▼
CloudFront CDN
      │
      ▼
 Amazon S3
      │
      ▼
 React SPA
      │
 REST APIs
      │
      ▼
API Gateway
      │
      ▼
AWS Lambda
      │
      ▼
DynamoDB
```

## Running Locally

```bash
git clone <repository-url>
cd ecommerce-frontend
npm install
npm run dev
```

Open:

```
http://localhost:5173
```

## Production Build

```bash
npm run build
npm run preview
```

## Environment Variables

```env
VITE_API_GATEWAY_URL=https://your-api-url.amazonaws.com
VITE_COGNITO_USER_POOL_ID=xxxxxxxx
VITE_COGNITO_CLIENT_ID=xxxxxxxx
```

## Deployment

1. Build the project
2. Upload `dist/` to Amazon S3
3. Configure CloudFront
4. Enable SPA routing
5. Invalidate CloudFront cache

## Security

- Amazon Cognito Authentication
- JWT-based authorization
- HTTPS
- Role-Based Access Control (RBAC)
- Client-side image size validation

## Future Enhancements

- Wishlist
- Product Reviews
- Coupons
- PWA Support
- CI/CD Pipeline
- Docker

## License

For educational and enterprise learning purposes.

## Author

**Syed Abdul Rahman**

Project Intern, IDP Education
