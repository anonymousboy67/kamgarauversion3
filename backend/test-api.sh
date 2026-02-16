#!/bin/bash

echo "======================================"
echo "Testing Kaamgarau Backend API"
echo "======================================"
echo ""

# Test 1: Health Check
echo "1️⃣ Testing Health Check..."
curl -s http://localhost:5000/api/health | json_pp 2>/dev/null || curl -s http://localhost:5000/api/health
echo -e "\n"

# Test 2: Root endpoint
echo "2️⃣ Testing Root Endpoint..."
curl -s http://localhost:5000/ | json_pp 2>/dev/null || curl -s http://localhost:5000/
echo -e "\n"

# Test 3: Signup
echo "3️⃣ Testing Signup..."
curl -s -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "password123",
    "name": "Test User",
    "portal": "freelancer"
  }' | json_pp 2>/dev/null || curl -s -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "password123",
    "name": "Test User",
    "portal": "freelancer"
  }'
echo -e "\n"

echo "======================================"
echo "Tests Complete!"
echo "======================================"
