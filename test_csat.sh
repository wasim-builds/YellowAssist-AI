#!/bin/bash

echo "🧪 Testing CSAT API..."
echo ""

# Helper to capture cookies
COOKIES_FILE="/tmp/yellowbank_tests_cookies.txt"

# 1. Setup Session (We need to be logged in to submit RSAT)
# We'll reuse the OTP flow from test_api.sh or just simulate a session if possible.
# Since we can't easily modify server session state without valid OTP verify,
# we will try to perform a full authentication flow first.

echo "🔄 Setting up authentication..."

# Trigger OTP and capture response
echo "Triggering OTP..."
curl -v -X POST http://127.0.0.1:5000/api/trigger-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "9876543210", "dob": "15/01/1990"}' \
  -c $COOKIES_FILE > otp_response.json 2> curl_error.log

OTP_RESPONSE=$(cat otp_response.json)

# Extract OTP using python
OTP=$(echo "$OTP_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('otp', ''))")

echo "✅ Generated OTP: $OTP"

if [ -z "$OTP" ]; then
    echo "❌ Failed to get OTP. Response: $OTP_RESPONSE"
    exit 1
fi

# Verify OTP
echo "Verifying OTP: $OTP"
VERIFY_RESPONSE=$(curl -s -X POST http://127.0.0.1:5000/api/verify-otp \
  -H "Content-Type: application/json" \
  -d "{\"otp\": \"$OTP\"}" \
  -b $COOKIES_FILE \
  -c $COOKIES_FILE)

if echo "$VERIFY_RESPONSE" | grep -q "success.*true"; then
    echo "✅ Logged in successfully"
else
    echo "❌ Failed to login. Response: $VERIFY_RESPONSE"
fi

echo ""

# Test 1: Submit Rating (Good Case)
echo "1️⃣ Testing Submit Rating (Good)..."
RATING_RESPONSE=$(curl -s -X POST http://127.0.0.1:5000/api/csat/rating \
  -H "Content-Type: application/json" \
  -d '{"rating": "Good"}' \
  -b $COOKIES_FILE \
  -c $COOKIES_FILE)

echo "$RATING_RESPONSE" | python3 -m json.tool
echo ""

# Test 2: Submit Feedback (Good Case)
echo "2️⃣ Testing Submit Feedback (Good)..."
FEEDBACK_RESPONSE=$(curl -s -X POST http://127.0.0.1:5000/api/csat/feedback \
  -H "Content-Type: application/json" \
  -d '{"feedback": "Great service, thanks!"}' \
  -b $COOKIES_FILE \
  -c $COOKIES_FILE)

echo "$FEEDBACK_RESPONSE" | python3 -m json.tool
echo ""

# Test 3: Validation - Empty Feedback
echo "3️⃣ Testing Empty Feedback (Validation)..."
EMPTY_FEEDBACK_RESPONSE=$(curl -s -X POST http://127.0.0.1:5000/api/csat/feedback \
  -H "Content-Type: application/json" \
  -d '{"feedback": ""}' \
  -b $COOKIES_FILE \
  -c $COOKIES_FILE)

echo "$EMPTY_FEEDBACK_RESPONSE" | python3 -m json.tool
echo ""

# Test 4: Analytics
echo "4️⃣ Testing CSAT Analytics..."
ANALYTICS_RESPONSE=$(curl -s -X GET http://127.0.0.1:5000/api/csat/analytics \
  -b $COOKIES_FILE)

echo "$ANALYTICS_RESPONSE" | python3 -m json.tool
echo ""

echo "✅ CSAT tests complete!"
