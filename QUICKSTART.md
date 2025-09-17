# 🚀 Quick Start Guide - Route API (NestJS)

## Prerequisites
- Node.js (v16+)
- TypeScript
- Docker & Docker Compose
- LocalStack running on port 4566

## Quick Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Setup environment:**
```bash
cp env.example .env
# Edit .env with your configuration
```

3. **Start MongoDB:**
```bash
docker-compose up -d
```

4. **Start LocalStack:**
```bash
localstack start
```

5. **Start the API:**
```bash
# Development
npm run start:dev

# Development with Swagger
npm run start:swagger
```

## Test the API

```bash
# Install axios for testing
npm install axios

# Run the NestJS test script
node test-nestjs-api.js
```

## API Endpoints

- **Health Check:** `GET /health`
- **Register:** `POST /register`
- **Login:** `POST /login`
- **Refresh Token:** `POST /accessToken`
- **List Runs:** `GET /runs`
- **Create Run:** `POST /run`
- **Delete Run:** `DELETE /run?id={runId}`

## Default Configuration

- **API Port:** 8080
- **MongoDB:** localhost:27017
- **MongoDB Express:** localhost:8081
- **LocalStack S3:** localhost:4566
- **API Key:** your-api-key-here

## Troubleshooting

1. **MongoDB connection failed:**
   - Check if Docker is running
   - Run `docker-compose logs mongodb`

2. **S3 upload failed:**
   - Check if LocalStack is running
   - Verify LocalStack is accessible at http://localhost:4566

3. **Authentication failed:**
   - Check if API_KEY in .env matches the one sent in headers
   - Verify JWT_SECRET is set

## Development

- **Hot reload:** `npm run start:dev`
- **Production:** `npm run start:prod`
- **Debug:** `npm run start:debug`
- **Build:** `npm run build`
- **Logs:** Check console output
- **Database:** Use Mongo Express at localhost:8081
