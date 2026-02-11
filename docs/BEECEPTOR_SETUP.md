# Beeceptor Mock API Setup Guide

This guide will help you set up all three mock APIs required for the Yellow Bank Agent on Beeceptor.

## Step 1: Create Beeceptor Endpoint

1. Go to [https://beeceptor.com](https://beeceptor.com)
2. Enter a subdomain name: `yellowbank-api` (or choose your own)
3. Click "Create Endpoint"
4. Your base URL will be: `https://yellowbank-api.free.beeceptor.com`

## Step 2: Configure API 1 - OTP Trigger

### Endpoint Details
- **Path**: `/api/trigger-otp`
- **Method**: POST
- **Description**: Generates and returns a random OTP from predetermined values

### Configuration Steps

1. In Beeceptor dashboard, click "Add New Rule"
2. Set the following:
   - **Request Path**: `/api/trigger-otp`
   - **Method**: POST
   - **Response Status**: 200
   - **Response Headers**: 
     ```
     Content-Type: application/json
     ```

3. **Response Body** (Use Beeceptor's template feature):
   ```json
   {
     "success": true,
     "otp": "{{random(['1234', '5678', '7889', '1209'])}}",
     "message": "OTP generated successfully",
     "expiresIn": 300
   }
   ```

   **Note**: If Beeceptor doesn't support the `random()` function, create 4 separate rules with different responses and let Beeceptor randomly select one.

### Alternative: Create 4 Separate Rules

If the template doesn't work, create these 4 rules:

**Rule 1**:
```json
{
  "success": true,
  "otp": "1234",
  "message": "OTP generated successfully",
  "expiresIn": 300
}
```

**Rule 2**:
```json
{
  "success": true,
  "otp": "5678",
  "message": "OTP generated successfully",
  "expiresIn": 300
}
```

**Rule 3**:
```json
{
  "success": true,
  "otp": "7889",
  "message": "OTP generated successfully",
  "expiresIn": 300
}
```

**Rule 4**:
```json
{
  "success": true,
  "otp": "1209",
  "message": "OTP generated successfully",
  "expiresIn": 300
}
```

### Request Validation (Optional)

Add request body validation:
```json
{
  "phoneNumber": "string (10 digits)",
  "dob": "string (YYYY-MM-DD or DD/MM/YYYY)"
}
```

### Test the API

```bash
curl -X POST https://yellowbank-api.free.beeceptor.com/api/trigger-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "9876543210",
    "dob": "1990-01-15"
  }'
```

**Expected Response**:
```json
{
  "success": true,
  "otp": "1234",
  "message": "OTP generated successfully",
  "expiresIn": 300
}
```

---

## Step 3: Configure API 2 - Get Loan Accounts

### Endpoint Details
- **Path**: `/api/loan-accounts`
- **Method**: GET
- **Query Parameter**: `phoneNumber`
- **Description**: Returns loan accounts with 15+ fields (for token optimization demo)

### Configuration Steps

1. Click "Add New Rule"
2. Set the following:
   - **Request Path**: `/api/loan-accounts`
   - **Method**: GET
   - **Response Status**: 200
   - **Response Headers**: 
     ```
     Content-Type: application/json
     ```

3. **Response Body**:
   ```json
   {
     "success": true,
     "accounts": [
       {
         "loanAccountId": "LA001234567",
         "loanType": "Home Loan",
         "tenure": "20 years",
         "sanctionedAmount": 5000000,
         "disbursedAmount": 5000000,
         "interestRate": 8.5,
         "emiAmount": 43000,
         "principalPending": 4500000,
         "interestPending": 250000,
         "lastPaymentDate": "2026-01-15",
         "nextPaymentDate": "2026-02-15",
         "accountStatus": "Active",
         "branchCode": "YB001",
         "ifscCode": "YELB0001234",
         "nominee": "Jane Doe",
         "createdDate": "2020-02-15",
         "lastModifiedDate": "2026-01-15",
         "internalAuditCode": "AUD-2026-001234"
       },
       {
         "loanAccountId": "LA009876543",
         "loanType": "Personal Loan",
         "tenure": "5 years",
         "sanctionedAmount": 500000,
         "disbursedAmount": 500000,
         "interestRate": 12.5,
         "emiAmount": 11200,
         "principalPending": 350000,
         "interestPending": 45000,
         "lastPaymentDate": "2026-01-10",
         "nextPaymentDate": "2026-02-10",
         "accountStatus": "Active",
         "branchCode": "YB002",
         "ifscCode": "YELB0002345",
         "nominee": "John Doe",
         "createdDate": "2023-06-10",
         "lastModifiedDate": "2026-01-10",
         "internalAuditCode": "AUD-2026-009876"
       },
       {
         "loanAccountId": "LA005555555",
         "loanType": "Car Loan",
         "tenure": "7 years",
         "sanctionedAmount": 800000,
         "disbursedAmount": 800000,
         "interestRate": 9.5,
         "emiAmount": 13500,
         "principalPending": 600000,
         "interestPending": 75000,
         "lastPaymentDate": "2026-01-20",
         "nextPaymentDate": "2026-02-20",
         "accountStatus": "Active",
         "branchCode": "YB003",
         "ifscCode": "YELB0003456",
         "nominee": "Sarah Doe",
         "createdDate": "2022-03-20",
         "lastModifiedDate": "2026-01-20",
         "internalAuditCode": "AUD-2026-005555"
       }
     ]
   }
   ```

### Test the API

```bash
curl https://yellowbank-api.free.beeceptor.com/api/loan-accounts?phoneNumber=9876543210
```

**Expected Response**: JSON with 3 loan accounts, each having 17 fields

---

## Step 4: Configure API 3 - Get Loan Details

### Endpoint Details
- **Path**: `/api/loan-details`
- **Method**: GET
- **Query Parameter**: `accountId`
- **Description**: Returns detailed information for a specific loan account

### Configuration Steps

You'll need to create **3 separate rules** (one for each account ID):

#### Rule 1: Home Loan Details

1. Click "Add New Rule"
2. Set the following:
   - **Request Path**: `/api/loan-details`
   - **Method**: GET
   - **Query Parameter Match**: `accountId=LA001234567`
   - **Response Status**: 200

3. **Response Body**:
   ```json
   {
     "success": true,
     "loanDetails": {
       "loanAccountId": "LA001234567",
       "loanType": "Home Loan",
       "tenure": "20 years",
       "interestRate": 8.5,
       "principalPending": 4500000,
       "interestPending": 250000,
       "nominee": "Jane Doe",
       "emiAmount": 43000,
       "nextPaymentDate": "2026-02-15"
     }
   }
   ```

#### Rule 2: Personal Loan Details

1. Click "Add New Rule"
2. Set the following:
   - **Request Path**: `/api/loan-details`
   - **Method**: GET
   - **Query Parameter Match**: `accountId=LA009876543`
   - **Response Status**: 200

3. **Response Body**:
   ```json
   {
     "success": true,
     "loanDetails": {
       "loanAccountId": "LA009876543",
       "loanType": "Personal Loan",
       "tenure": "5 years",
       "interestRate": 12.5,
       "principalPending": 350000,
       "interestPending": 45000,
       "nominee": "John Doe",
       "emiAmount": 11200,
       "nextPaymentDate": "2026-02-10"
     }
   }
   ```

#### Rule 3: Car Loan Details

1. Click "Add New Rule"
2. Set the following:
   - **Request Path**: `/api/loan-details`
   - **Method**: GET
   - **Query Parameter Match**: `accountId=LA005555555`
   - **Response Status**: 200

3. **Response Body**:
   ```json
   {
     "success": true,
     "loanDetails": {
       "loanAccountId": "LA005555555",
       "loanType": "Car Loan",
       "tenure": "7 years",
       "interestRate": 9.5,
       "principalPending": 600000,
       "interestPending": 75000,
       "nominee": "Sarah Doe",
       "emiAmount": 13500,
       "nextPaymentDate": "2026-02-20"
     }
   }
   ```

### Test the API

```bash
# Test Home Loan
curl https://yellowbank-api.free.beeceptor.com/api/loan-details?accountId=LA001234567

# Test Personal Loan
curl https://yellowbank-api.free.beeceptor.com/api/loan-details?accountId=LA009876543

# Test Car Loan
curl https://yellowbank-api.free.beeceptor.com/api/loan-details?accountId=LA005555555
```

---

## Step 5: Verify All APIs

### Quick Test Script

Create a file `test_apis.sh`:

```bash
#!/bin/bash

BASE_URL="https://yellowbank-api.free.beeceptor.com"

echo "Testing OTP Trigger API..."
curl -X POST $BASE_URL/api/trigger-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "9876543210", "dob": "1990-01-15"}' \
  | jq

echo -e "\n\nTesting Get Loan Accounts API..."
curl $BASE_URL/api/loan-accounts?phoneNumber=9876543210 | jq

echo -e "\n\nTesting Get Loan Details API (Home Loan)..."
curl $BASE_URL/api/loan-details?accountId=LA001234567 | jq

echo -e "\n\nTesting Get Loan Details API (Personal Loan)..."
curl $BASE_URL/api/loan-details?accountId=LA009876543 | jq

echo -e "\n\nTesting Get Loan Details API (Car Loan)..."
curl $BASE_URL/api/loan-details?accountId=LA005555555 | jq

echo -e "\n\nAll tests completed!"
```

Run:
```bash
chmod +x test_apis.sh
./test_apis.sh
```

---

## Step 6: Copy API URLs for Yellow.ai

Once all APIs are configured, copy these URLs to use in your yellow.ai workflows:

### API URLs

```
OTP Trigger:
POST https://yellowbank-api.free.beeceptor.com/api/trigger-otp

Get Loan Accounts:
GET https://yellowbank-api.free.beeceptor.com/api/loan-accounts?phoneNumber={phoneNumber}

Get Loan Details:
GET https://yellowbank-api.free.beeceptor.com/api/loan-details?accountId={accountId}
```

---

## Monitoring & Debugging

### View API Logs

1. Go to your Beeceptor dashboard
2. Click on "Requests" tab
3. You'll see all incoming requests with:
   - Request method and path
   - Query parameters
   - Request body
   - Response sent
   - Timestamp

### Check OTP Values

When testing, check the Beeceptor logs to see which OTP was generated. This is crucial for testing since the OTP is not sent to an actual phone.

**Example**:
- User provides phone number and DOB
- Yellow.ai calls OTP API
- Beeceptor generates OTP: `5678`
- Check Beeceptor logs to see `"otp": "5678"`
- Use this value to test OTP verification

---

## Troubleshooting

### Issue 1: CORS Errors

If you encounter CORS errors when calling from yellow.ai:

**Solution**: Add CORS headers in Beeceptor response:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

### Issue 2: Random OTP Not Working

If the random OTP template doesn't work:

**Solution**: Create 4 separate rules (as shown in Step 2 Alternative) and Beeceptor will randomly select one.

### Issue 3: Query Parameters Not Matching

If loan details API doesn't return correct data:

**Solution**: Ensure the query parameter in Beeceptor rule exactly matches the format:
- Correct: `accountId=LA001234567`
- Incorrect: `accountId = LA001234567` (extra spaces)

---

## Next Steps

After setting up all APIs:

1. ✅ Test each API using curl or Postman
2. ✅ Verify responses match expected format
3. ✅ Copy API URLs to yellow.ai workflows
4. ✅ Test integration with yellow.ai agent
5. ✅ Monitor Beeceptor logs during testing

---

## API Summary

| API | Method | Path | Purpose |
|-----|--------|------|---------|
| OTP Trigger | POST | `/api/trigger-otp` | Generate random OTP |
| Get Loan Accounts | GET | `/api/loan-accounts` | Fetch all loan accounts (15+ fields) |
| Get Loan Details | GET | `/api/loan-details` | Fetch specific loan details |

---

## Important Notes

- ⚠️ Beeceptor free tier has request limits (50 requests/day)
- ⚠️ APIs are public and accessible by anyone with the URL
- ⚠️ Do not use for production or real user data
- ⚠️ For assignment purposes only

---

**Your Beeceptor Base URL**: `https://yellowbank-api.free.beeceptor.com`

Replace `yellowbank-api` with your chosen subdomain name.
