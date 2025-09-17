#!/bin/bash

echo "🚀 Route API Setup Script (NestJS)"
echo "==================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp env.example .env
    echo "✅ .env file created. Please edit it with your configuration."
else
    echo "✅ .env file already exists"
fi

# Start MongoDB with Docker
echo "🐳 Starting MongoDB with Docker..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start MongoDB"
    exit 1
fi

echo "✅ MongoDB started"

# Wait for MongoDB to be ready
echo "⏳ Waiting for MongoDB to be ready..."
sleep 10

# Check if LocalStack is running
echo "🔍 Checking LocalStack..."
if curl -s http://localhost:4566/health > /dev/null; then
    echo "✅ LocalStack is running"
else
    echo "⚠️  LocalStack is not running. Please start it with: localstack start"
    echo "   The API will still work, but image uploads will fail."
fi

echo ""
echo "🎉 Setup completed!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your configuration"
echo "2. Start LocalStack: localstack start"
echo "3. Start the API: npm run start:dev"
echo ""
echo "API will be available at: http://localhost:8080"
echo "MongoDB Express at: http://localhost:8081"
echo "LocalStack S3 at: http://localhost:4566"
