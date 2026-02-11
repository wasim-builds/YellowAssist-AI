# Yellow Bank Agent - Setup Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Set Up Backend

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Linux/Mac
# venv\Scripts\activate  # On Windows

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp ../.env.example .env

# Run the backend
python run.py
```

**Expected Output:**
```
Seeding database with mock data...
✅ Database seeded successfully!
   - Created user: 9876543210
   - Created 3 loan accounts
 * Running on http://0.0.0.0:5000
```

### Step 2: Set Up Frontend

```bash
# Open a new terminal
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Run the frontend
npm run dev
```

**Expected Output:**
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 3: Test the Application

1. Open browser: `http://localhost:5173`
2. Type: "I want to check my loan details"
3. Enter phone: `9876543210`
4. Enter DOB: `15/01/1990`
5. Check backend terminal for OTP (one of: 1234, 5678, 7889, 1209)
6. Enter the OTP
7. You should see authentication success!

## 📋 Test Credentials

```
Phone Number: 9876543210
Date of Birth: 15/01/1990
OTP: Check backend terminal output
```

## 🧪 Testing the Token Optimization

### Using curl:

```bash
# First, get a session cookie by triggering OTP
curl -X POST http://localhost:5000/api/trigger-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "9876543210", "dob": "15/01/1990"}' \
  -c cookies.txt

# Note the OTP from the response, then verify it
curl -X POST http://localhost:5000/api/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"otp": "1234"}' \
  -b cookies.txt -c cookies.txt

# Now get loan accounts with token optimization
curl -X GET "http://localhost:5000/api/loan-accounts?phoneNumber=9876543210" \
  -b cookies.txt
```

**Expected Response:**
```json
{
  "success": true,
  "accounts": [
    {
      "loanAccountId": "LA001234567",
      "loanType": "Home Loan",
      "tenure": "20 years"
    },
    ...
  ],
  "optimization_stats": {
    "original_fields": 17,
    "projected_fields": 3,
    "token_savings_percent": 82,
    "fields_removed": 14
  },
  "token_usage": {
    "before_optimization": 340,
    "after_optimization": 60,
    "tokens_saved": 280
  }
}
```

## 🔍 Verifying Token Optimization

The token optimization is demonstrated in the `/api/loan-accounts` endpoint:

1. **Database stores 17 fields** per loan account
2. **API returns only 3 fields** (loanAccountId, loanType, tenure)
3. **Savings: 82%** reduction in tokens

You can verify this by:
- Checking the response from `/api/loan-accounts`
- Looking at the `optimization_stats` in the response
- Comparing `token_usage.before_optimization` vs `token_usage.after_optimization`

## 🐛 Troubleshooting

### Backend Issues

**Error: `ModuleNotFoundError: No module named 'flask'`**
```bash
# Make sure virtual environment is activated
source venv/bin/activate
pip install -r requirements.txt
```

**Error: `Port 5000 already in use`**
```bash
# Kill the process using port 5000
lsof -ti:5000 | xargs kill -9
# Or change the port in run.py
```

**Database not seeding:**
```bash
# Delete the database and restart
rm backend/yellowbank.db
python backend/run.py
```

### Frontend Issues

**Error: `Cannot find module 'vite'`**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**API calls returning 404:**
- Make sure backend is running on port 5000
- Check the proxy configuration in `vite.config.js`
- Verify CORS settings in backend `config.py`

**Styling not working:**
```bash
# Reinstall Tailwind
cd frontend
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

## 📊 API Testing with Postman

### 1. Trigger OTP
```
POST http://localhost:5000/api/trigger-otp
Content-Type: application/json

{
  "phoneNumber": "9876543210",
  "dob": "15/01/1990"
}
```

### 2. Verify OTP
```
POST http://localhost:5000/api/verify-otp
Content-Type: application/json

{
  "otp": "1234"
}
```

### 3. Get Loan Accounts
```
GET http://localhost:5000/api/loan-accounts?phoneNumber=9876543210
```

### 4. Get Loan Details
```
GET http://localhost:5000/api/loan-details?accountId=LA001234567
```

## 🎯 Next Steps

1. **Test the complete flow** using the web interface
2. **Verify token optimization** in the API responses
3. **Test edge cases**:
   - Invalid phone number
   - Wrong OTP (3 attempts)
   - Phone number change mid-flow
4. **Check CSAT functionality** (to be implemented in frontend)
5. **Review the code** and understand the architecture

## 📚 Additional Resources

- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Documentation](https://react.dev/)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

## ✅ Success Criteria

You've successfully set up the application if:

- ✅ Backend starts without errors on port 5000
- ✅ Database is seeded with test data
- ✅ Frontend starts without errors on port 5173
- ✅ You can chat with the bot in the browser
- ✅ Authentication flow works (phone → DOB → OTP)
- ✅ Token optimization is visible in API responses

---

**Need Help?** Check the main README.md for more detailed documentation.
