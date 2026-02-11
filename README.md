# Yellow Bank Agent - Python Implementation

A complete Gen AI Banking Agent built with Flask backend and React frontend, featuring multi-step authentication, token optimization, and rich media cards.

## 🎯 Features

- ✅ **Multi-Step OTP Authentication** (Phone → DOB → OTP)
- ✅ **Token Optimization** (82% reduction: 17 fields → 3 fields)
- ✅ **Conversational AI** with state machine logic
- ✅ **Rich Media Cards** for loan accounts and details
- ✅ **CSAT Survey** with analytics
- ✅ **Edge Case Handling** (phone change, invalid OTP, API failures)
- ✅ **Language Restriction** (English only)

## 🏗️ Architecture

```
Backend (Flask):
- REST API with session-based authentication
- SQLAlchemy ORM with SQLite database
- Token optimization service
- Chat service with state machine
- Mock data seeding

Frontend (React):
- Vite + React 18
- Tailwind CSS for styling
- Axios for API calls
- Component-based architecture
```

## 📦 Project Structure

```
YellowAssist-AI/
├── backend/
│   ├── app/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Utilities
│   │   └── prompts/         # System prompts
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   └── services/        # API services
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp ../.env.example .env

# Edit .env and add your OpenAI API key (optional)
# SECRET_KEY=your-secret-key
# OPENAI_API_KEY=your-openai-key (optional)

# Run the application
python run.py
```

The backend will start on `http://localhost:5000`

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will start on `http://localhost:5173`

## 📝 API Endpoints

### Authentication
- `POST /api/trigger-otp` - Generate OTP
- `POST /api/verify-otp` - Verify OTP
- `POST /api/reset-auth` - Reset authentication

### Loans
- `GET /api/loan-accounts` - Get loan accounts (with token optimization)
- `GET /api/loan-details` - Get loan details by account ID

### Chat
- `POST /api/chat` - Send message to chatbot
- `POST /api/chat/reset` - Reset conversation

### CSAT
- `POST /api/csat/rating` - Submit rating
- `POST /api/csat/feedback` - Submit feedback
- `GET /api/csat/analytics` - Get analytics

## 🧪 Testing

### Test User Credentials

```
Phone Number: 9876543210
Date of Birth: 15/01/1990
OTP: Check terminal output (one of: 1234, 5678, 7889, 1209)
```

### Test Flow

1. Open `http://localhost:5173`
2. Say: "I want to check my loan details"
3. Provide phone number: `9876543210`
4. Provide DOB: `15/01/1990`
5. Check backend terminal for OTP value
6. Enter the OTP
7. View loan accounts (3 accounts displayed)
8. Select an account
9. View loan details
10. Submit CSAT rating

## 🔑 Token Optimization

The system demonstrates the **"Middle-man Instruction" / "Projection" method**:

**Before Optimization:**
```json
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
}
```
**17 fields** → ~340 tokens per account

**After Optimization:**
```json
{
  "loanAccountId": "LA001234567",
  "loanType": "Home Loan",
  "tenure": "20 years"
}
```
**3 fields** → ~60 tokens per account

**Savings: 82% reduction**

## 🎨 Frontend Components (To Be Completed)

The frontend structure is set up. You need to create:

1. **ChatContainer.jsx** - Main chat interface
2. **MessageBubble.jsx** - Chat message component
3. **InputField.jsx** - User input component
4. **LoanAccountCard.jsx** - Loan account card
5. **LoanDetailsCard.jsx** - Loan details display
6. **CSATSurvey.jsx** - CSAT rating component

See `docs/` folder for component examples and implementation guides.

## 📊 Database Schema

### Users Table
- id, phone_number, dob, created_at

### OTP Sessions Table
- id, user_id, otp_code, attempts, is_verified, expires_at

### Loan Accounts Table
- id, user_id, loan_account_id, loan_type, tenure
- + 14 additional fields (for token optimization demo)

### CSAT Feedback Table
- id, phone_number, rating, feedback_text, created_at

## 🔒 Security Features

- ✅ OTP expires in 5 minutes
- ✅ Maximum 3 OTP attempts
- ✅ Session-based authentication
- ✅ Phone number validation
- ✅ CORS protection

## 🐛 Troubleshooting

### Backend Issues

**Database not created:**
```bash
cd backend
python
>>> from app import create_app, db
>>> app = create_app()
>>> with app.app_context():
...     db.create_all()
```

**Port already in use:**
```bash
# Change port in run.py
app.run(debug=True, host='0.0.0.0', port=5001)
```

### Frontend Issues

**API calls failing:**
- Check if backend is running on port 5000
- Check CORS settings in backend config
- Verify proxy settings in vite.config.js

## 📈 Next Steps

1. **Complete Frontend Components** - Implement the React UI components
2. **Add LLM Integration** - Integrate OpenAI/Claude for smarter conversations
3. **Enhance UI/UX** - Add animations, loading states, error handling
4. **Add Tests** - Write pytest tests for backend, Vitest for frontend
5. **Deploy** - Deploy backend to Render/Railway, frontend to Vercel

## 📚 Documentation

- [Implementation Plan](./docs/implementation_plan.md)
- [System Prompt](./docs/SYSTEM_PROMPT.md)
- [Testing Guide](./docs/TESTING_GUIDE.md)
- [API Documentation](./docs/API_DOCS.md)

## 🎓 Learning Outcomes

This project demonstrates:
- Flask REST API development
- SQLAlchemy ORM usage
- Token optimization techniques
- React component architecture
- State management in chat applications
- Session-based authentication
- Database design and seeding

## 📄 License

This project is created for educational purposes.

---

**Status**: ✅ Backend Complete | ⏳ Frontend In Progress

**Estimated Time to Complete Frontend**: 4-6 hours

**Total Lines of Code**: ~2000+ lines

---

Built with ❤️ for Yellow Bank Assignment
