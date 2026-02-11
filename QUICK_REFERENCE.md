# Yellow Bank Agent - Quick Reference Guide

A one-page reference for building the Yellow Bank Agent.

## 🎯 Assignment Goal

Build a Gen AI Banking Agent that:
- Authenticates users via Phone + DOB + OTP
- Displays loan accounts with token optimization
- Shows detailed loan information
- Collects CSAT feedback

---

## 📋 Quick Setup Checklist

### 1. Beeceptor APIs (15 mins)
- [ ] Create endpoint: `https://yellowbank-api.free.beeceptor.com`
- [ ] Configure 3 APIs:
  - POST `/api/trigger-otp` → Returns random OTP [1234, 5678, 7889, 1209]
  - GET `/api/loan-accounts?phoneNumber={phone}` → Returns accounts with 15+ fields
  - GET `/api/loan-details?accountId={id}` → Returns loan details

📖 **Guide**: `docs/BEECEPTOR_SETUP.md`

---

### 2. Yellow.ai Agent Setup (30 mins)
- [ ] Sign up at [cloud.yellow.ai](https://cloud.yellow.ai)
- [ ] Create bot: `<Your Name> Yellow Bank Agent`
- [ ] Copy system prompt from `docs/SYSTEM_PROMPT.md`
- [ ] Paste into: Automation → AI Agent → Super Agent Profile

📖 **Guide**: `docs/SYSTEM_PROMPT.md`

---

### 3. Create Intent (10 mins)
- [ ] Go to: Automation → Intents → Create New
- [ ] Name: `view_loan_details`
- [ ] Training phrases:
  - "I want to check my loan details"
  - "Show loan details"
  - "What are my loan accounts?"

---

### 4. Create Workflows (60 mins)

#### Workflow A: triggerOTP
**Key Nodes**:
1. API Call → Beeceptor OTP endpoint
2. Store OTP in variable
3. Ask user for OTP
4. Verify OTP (max 3 attempts)

#### Workflow B: getLoanAccounts
**Key Nodes**:
1. API Call → Beeceptor loan accounts endpoint
2. **Function Node** (Token Optimization):
   ```javascript
   const projectedAccounts = rawData.accounts.map(account => ({
     loanAccountId: account.loanAccountId,
     loanType: account.loanType,
     tenure: account.tenure
   }));
   ```
3. Display loan account cards

#### Workflow C: loanDetails
**Key Nodes**:
1. API Call → Beeceptor loan details endpoint
2. Display loan details card

📖 **Guide**: `docs/WORKFLOW_CONFIGS.md`

---

### 5. Create DRM Cards (30 mins)

#### Card 1: Loan Account Cards (Carousel)
```json
{
  "type": "carousel",
  "cards": [...],
  "buttons": [{
    "title": "Select This Account",
    "message": "{{loanAccountId}}"
  }]
}
```

#### Card 2: Loan Details Card
```json
{
  "type": "card",
  "fields": [
    {"label": "Loan Type", "value": "{{loanType}}"},
    {"label": "Interest Rate", "value": "{{interestRate}}%"},
    ...
  ],
  "quickReplies": [{
    "type": "agent_transfer",
    "title": "Rate our chat",
    "agentId": "csat_agent_id"
  }]
}
```

---

### 6. Create CSAT Agent (20 mins)
- [ ] Create new agent: `Yellow Bank CSAT Survey`
- [ ] Add quick reply buttons: Good, Average, Bad
- [ ] Collect optional feedback
- [ ] Store in database

📖 **Guide**: `docs/CSAT_AGENT.md`

---

## 🔑 Critical Features

### Token Optimization (MUST IMPLEMENT)
**Problem**: API returns 15+ fields, wasting tokens  
**Solution**: Projection function extracts only 3 fields  
**Savings**: ~80% token reduction

```javascript
// In getLoanAccounts workflow
const projectedAccounts = rawData.accounts.map(account => ({
  loanAccountId: account.loanAccountId,  // ✅ Keep
  loanType: account.loanType,            // ✅ Keep
  tenure: account.tenure                 // ✅ Keep
  // ❌ Remove 14+ other fields
}));
```

---

### Edge Case: Phone Number Change
**Trigger**: User says "Wait, that's my old number"  
**Action**:
1. Clear phone, DOB, OTP variables
2. Retain intent
3. Restart from phone collection

```javascript
data.variables.phoneNumber = null;
data.variables.dob = null;
data.variables.otp = null;
```

---

### Language Restriction
**Rule**: English only  
**Response**: "I apologize, but I am currently configured to assist only in English."

---

## 🧪 Testing Checklist

### Happy Path
- [ ] Intent recognition works
- [ ] Phone + DOB collected
- [ ] OTP generated (check Beeceptor logs!)
- [ ] OTP verified
- [ ] Loan cards display (3 fields only)
- [ ] Loan details display (8 fields)
- [ ] CSAT transfer works

### Edge Cases
- [ ] Phone number change clears auth
- [ ] Invalid OTP shows retry (max 3)
- [ ] Language restriction works
- [ ] API failures show error messages

📖 **Guide**: `docs/TESTING_GUIDE.md`

---

## 📊 Token Optimization Verification

**Check Workflow Logs**:
1. Go to: Automation → Workflows → getLoanAccounts → Logs
2. Find "Project Data" function
3. Verify console output:
   ```
   Token Optimization: 82% reduction
   Original fields: 17, Projected fields: 3
   ```

**Inspect Variable**:
- `projectedLoanAccounts` should contain ONLY:
  - loanAccountId
  - loanType
  - tenure

---

## 🎬 Flow Diagram

```
User: "I want to check my loan details"
  ↓
Agent: "Please provide your phone number"
  ↓
User: "9876543210"
  ↓
Agent: "Please provide your DOB"
  ↓
User: "15/01/1990"
  ↓
Agent: Triggers OTP → "Please enter the OTP"
  ↓
User: [Checks Beeceptor logs] → Enters OTP
  ↓
Agent: "OTP verified! Fetching accounts..."
  ↓
[Loan Account Cards Display - 3 fields each]
  ↓
User: Clicks "Select This Account"
  ↓
[Loan Details Card Display - 8 fields]
  ↓
User: Clicks "Rate our chat"
  ↓
[CSAT Agent] → Collects rating & feedback
```

---

## 🚨 Common Mistakes to Avoid

1. ❌ **Skipping Token Optimization**: Must implement projection function
2. ❌ **Not Checking Beeceptor Logs**: OTP is not sent to phone, check logs!
3. ❌ **Hardcoding OTP**: Must be random from [1234, 5678, 7889, 1209]
4. ❌ **Passing All 15+ Fields to LLM**: Defeats token optimization
5. ❌ **Not Handling Phone Number Change**: Must clear auth slots
6. ❌ **Forgetting Language Restriction**: English only!

---

## 📦 Submission Checklist

- [ ] Bot renamed to `<Your Name> Yellow Bank Agent`
- [ ] Access shared with:
  - [ ] Manasvi Sharma
  - [ ] Kushagra Shrivastava
- [ ] All tests passed (see TESTING_GUIDE.md)
- [ ] Token optimization verified
- [ ] Documentation complete

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Project overview & architecture |
| `docs/SYSTEM_PROMPT.md` | Complete agent prompt |
| `docs/BEECEPTOR_SETUP.md` | Mock API setup guide |
| `docs/WORKFLOW_CONFIGS.md` | Workflow configurations |
| `docs/CSAT_AGENT.md` | CSAT agent setup |
| `docs/TESTING_GUIDE.md` | Testing scenarios |
| `implementation_plan.md` | Detailed implementation plan |

---

## ⏱️ Time Estimates

| Task | Time |
|------|------|
| Beeceptor setup | 15 mins |
| Agent creation | 30 mins |
| Workflows | 60 mins |
| DRM cards | 30 mins |
| CSAT agent | 20 mins |
| Testing | 60 mins |
| **Total** | **~4 hours** |

---

## 🆘 Need Help?

1. **Beeceptor Issues**: See `docs/BEECEPTOR_SETUP.md` → Troubleshooting
2. **Workflow Errors**: Check `docs/WORKFLOW_CONFIGS.md` → Node Configuration
3. **Testing Failures**: See `docs/TESTING_GUIDE.md` → Troubleshooting
4. **Yellow.ai Docs**: [https://docs.yellow.ai/](https://docs.yellow.ai/)

---

## 🎯 Success Criteria

✅ User can authenticate with Phone + DOB + OTP  
✅ OTP is random from predetermined values  
✅ Token optimization reduces 15+ fields to 3  
✅ Loan accounts display as interactive cards  
✅ Loan details show all 8 fields  
✅ Phone number change restarts auth  
✅ CSAT agent collects feedback  
✅ Language restriction enforced  

---

**Good luck with your Yellow Bank Agent! 🚀**
