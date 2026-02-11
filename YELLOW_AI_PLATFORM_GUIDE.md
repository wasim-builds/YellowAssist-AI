# Yellow Bank Agent - Yellow.ai Platform Implementation Guide

## 🎯 Goal
Build the Yellow Bank Agent on yellow.ai platform to meet assignment submission requirements.

**Estimated Time:** 3-4 hours

---

## 📋 Prerequisites

1. **Beeceptor Account** - For mock APIs
2. **Yellow.ai Account** - Sign up at https://cloud.yellow.ai
3. **Our Documentation** - All ready in `docs/` folder

---

## 🚀 Step-by-Step Implementation

### **Phase 1: Setup (15 minutes)**

#### Step 1.1: Create Yellow.ai Account
1. Go to https://cloud.yellow.ai
2. Click "Sign Up" or "Start Free Trial"
3. Complete registration
4. Verify email

#### Step 1.2: Create New Bot
1. Click "Create Bot"
2. Name: `<Your Name> Yellow Bank Agent`
   - Example: `Wasim Yellow Bank Agent`
3. Select "Start from Scratch"
4. Choose region (India recommended)

#### Step 1.3: Familiarize with Interface
- **Studio** - Where you build workflows
- **Automation** - Flows and intents
- **Channels** - Where users interact
- **Insights** - Analytics

---

### **Phase 2: Deploy Mock APIs on Beeceptor (20 minutes)**

#### Step 2.1: Create Beeceptor Endpoint
1. Go to https://beeceptor.com
2. Enter endpoint name: `yellowbank-api` (or any unique name)
3. Click "Create Endpoint"
4. Note your URL: `https://yellowbank-api.free.beeceptor.com`

#### Step 2.2: Create OTP Trigger API

**Path:** `/api/trigger-otp`  
**Method:** POST

**Request Body:**
```json
{
  "phoneNumber": "9876543210",
  "dob": "15/01/1990"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "OTP generated successfully",
  "otp": "{{random(['1234', '5678', '7889', '1209'])}}",
  "expiresIn": 300
}
```

**Beeceptor Configuration:**
1. Click "Create Rule"
2. Method: POST
3. Path: `/api/trigger-otp`
4. Response Body: Paste above JSON
5. Status Code: 200
6. Save

#### Step 2.3: Create Get Loan Accounts API

**Path:** `/api/loan-accounts`  
**Method:** GET  
**Query Params:** `phoneNumber=9876543210`

**Response (200 OK):**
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

**Beeceptor Configuration:**
1. Click "Create Rule"
2. Method: GET
3. Path: `/api/loan-accounts`
4. Response Body: Paste above JSON
5. Status Code: 200
6. Save

#### Step 2.4: Create Get Loan Details API

**Path:** `/api/loan-details`  
**Method:** GET  
**Query Params:** `accountId=LA001234567`

**Response (200 OK):**
```json
{
  "success": true,
  "loanDetails": {
    "loanAccountId": "LA001234567",
    "loanType": "Home Loan",
    "tenure": "20 years",
    "interestRate": 8.5,
    "emiAmount": 43000,
    "principalPending": 4500000,
    "interestPending": 250000,
    "nominee": "Jane Doe",
    "nextPaymentDate": "2026-02-15"
  }
}
```

**Beeceptor Configuration:**
1. Click "Create Rule"
2. Method: GET
3. Path: `/api/loan-details`
4. Response Body: Paste above JSON
5. Status Code: 200
6. Save

✅ **Checkpoint:** You should now have 3 APIs on Beeceptor!

---

### **Phase 3: Configure Yellow.ai Bot (2 hours)**

#### Step 3.1: Set Up System Prompt

1. Go to **Studio** → **Build** → **Agent**
2. Click on "Agent Settings" or "Super Agent"
3. Copy content from `docs/SYSTEM_PROMPT.md`
4. Paste into "Agent Instructions" or "System Prompt" field
5. Save

#### Step 3.2: Create Intents

1. Go to **Studio** → **Train** → **Intents**
2. Create intent: `view_loan_details`
3. Add training phrases:
   - "I want to check my loan details"
   - "Show my loan details"
   - "View loan information"
   - "Check loan accounts"
   - "Show loan accounts"
4. Save

#### Step 3.3: Create Entities

1. Go to **Studio** → **Train** → **Entities**
2. Create entity: `phone_number`
   - Type: Pattern
   - Pattern: `\d{10}`
3. Create entity: `date_of_birth`
   - Type: Pattern
   - Pattern: `\d{2}/\d{2}/\d{4}`
4. Create entity: `otp`
   - Type: Pattern
   - Pattern: `\d{4}`
5. Save

#### Step 3.4: Create Variables

1. Go to **Studio** → **Build** → **Variables**
2. Create variables:
   - `phoneNumber` (String)
   - `dob` (String)
   - `otp` (String)
   - `selectedAccountId` (String)
   - `authenticated` (Boolean)
3. Save

---

### **Phase 4: Build Workflows (1.5 hours)**

#### Workflow 1: Trigger OTP

1. Go to **Studio** → **Build** → **Flows**
2. Create new flow: `triggerOTP`
3. Add nodes:

**Node 1: API Call**
- Name: "Call OTP API"
- Method: POST
- URL: `https://yellowbank-api.free.beeceptor.com/api/trigger-otp`
- Headers:
  ```json
  {
    "Content-Type": "application/json"
  }
  ```
- Body:
  ```json
  {
    "phoneNumber": "{{{variables.phoneNumber}}}",
    "dob": "{{{variables.dob}}}"
  }
  ```
- Store response in: `otpResponse`

**Node 2: Function**
- Name: "Extract OTP"
- Code:
  ```javascript
  return new Promise(resolve => {
    const otp = data.variables.otpResponse.otp;
    resolve({ otp: otp });
  });
  ```
- Store result in: `otp`

**Node 3: Message**
- Text: "I've sent an OTP to your registered mobile number. Please enter the OTP you received."

4. Save flow

#### Workflow 2: Get Loan Accounts (with Token Optimization)

1. Create new flow: `getLoanAccounts`
2. Add nodes:

**Node 1: API Call**
- Name: "Fetch Loan Accounts"
- Method: GET
- URL: `https://yellowbank-api.free.beeceptor.com/api/loan-accounts?phoneNumber={{{variables.phoneNumber}}}`
- Store response in: `rawLoanAccounts`

**Node 2: Function (TOKEN OPTIMIZATION)**
- Name: "Project Loan Accounts"
- Code:
  ```javascript
  return new Promise(resolve => {
    const rawData = data.variables.rawLoanAccounts;
    
    // Original: 18 fields per account
    // Projected: 3 fields per account
    // Token Savings: ~83%
    
    const projectedAccounts = rawData.accounts.map(account => ({
      loanAccountId: account.loanAccountId,
      loanType: account.loanType,
      tenure: account.tenure
    }));
    
    resolve({ 
      success: true, 
      accounts: projectedAccounts,
      optimization_stats: {
        original_fields: 18,
        projected_fields: 3,
        token_savings_percent: 83
      }
    });
  });
  ```
- Store result in: `optimizedLoanAccounts`

**Node 3: Dynamic Rich Media (DRM)**
- Name: "Display Loan Accounts"
- Type: Carousel
- Data Source: `{{{variables.optimizedLoanAccounts.accounts}}}`
- Card Template:
  ```json
  {
    "title": "{{loanType}}",
    "description": "Account: {{loanAccountId}}\nTenure: {{tenure}}",
    "actions": [
      {
        "type": "postback",
        "title": "Select This Account",
        "payload": "{{loanAccountId}}"
      }
    ]
  }
  ```

3. Save flow

#### Workflow 3: Get Loan Details

1. Create new flow: `getLoanDetails`
2. Add nodes:

**Node 1: API Call**
- Name: "Fetch Loan Details"
- Method: GET
- URL: `https://yellowbank-api.free.beeceptor.com/api/loan-details?accountId={{{variables.selectedAccountId}}}`
- Store response in: `loanDetailsResponse`

**Node 2: Dynamic Rich Media (DRM)**
- Name: "Display Loan Details"
- Type: Card
- Data: `{{{variables.loanDetailsResponse.loanDetails}}}`
- Template:
  ```json
  {
    "title": "{{loanType}} Details",
    "description": "Account: {{loanAccountId}}",
    "fields": [
      {
        "label": "Tenure",
        "value": "{{tenure}}"
      },
      {
        "label": "Interest Rate",
        "value": "{{interestRate}}%"
      },
      {
        "label": "EMI Amount",
        "value": "₹{{emiAmount}}"
      },
      {
        "label": "Principal Pending",
        "value": "₹{{principalPending}}"
      },
      {
        "label": "Interest Pending",
        "value": "₹{{interestPending}}"
      },
      {
        "label": "Nominee",
        "value": "{{nominee}}"
      },
      {
        "label": "Next Payment",
        "value": "{{nextPaymentDate}}"
      }
    ],
    "actions": [
      {
        "type": "postback",
        "title": "⭐ Rate our chat",
        "payload": "RATE_CHAT"
      }
    ]
  }
  ```

3. Save flow

---

### **Phase 5: Create CSAT Agent (30 minutes)**

1. Go to **Studio** → **Build** → **Flows**
2. Create new flow: `CSAT_Survey`
3. Add nodes:

**Node 1: Question**
- Type: Quick Reply
- Question: "How was your experience with our service?"
- Options:
  - 😊 Good
  - 😐 Average
  - 😞 Bad
- Store in: `csatRating`

**Node 2: Question (Conditional)**
- Type: Text
- Question: "Thank you! Would you like to share any feedback? (optional)"
- Store in: `csatFeedback`

**Node 3: Database**
- Action: Insert
- Table: `csat_feedback`
- Data:
  ```json
  {
    "phone_number": "{{{variables.phoneNumber}}}",
    "rating": "{{{variables.csatRating}}}",
    "feedback": "{{{variables.csatFeedback}}}",
    "created_at": "{{{timestamp}}}"
  }
  ```

**Node 4: Message**
- Text: "Thank you for your feedback! We appreciate your time. 🙏"

4. Save flow

---

### **Phase 6: Connect Everything (30 minutes)**

#### Main Conversation Flow

1. Create flow: `Main_Loan_Journey`
2. Add nodes in sequence:

**1. Trigger: Intent Detected**
- Intent: `view_loan_details`

**2. Message**
- "I'd be happy to help you view your loan details! To get started, I'll need to verify your identity."

**3. Question: Collect Phone**
- "Please provide your registered 10-digit phone number."
- Store in: `phoneNumber`
- Validation: Entity `phone_number`

**4. Question: Collect DOB**
- "Thank you. Now, please provide your date of birth in DD/MM/YYYY format."
- Store in: `dob`
- Validation: Entity `date_of_birth`

**5. Execute Flow: triggerOTP**

**6. Question: Collect OTP**
- "Please enter the OTP."
- Store in: `userOTP`
- Validation: Entity `otp`

**7. Condition: Verify OTP**
- If `{{{variables.userOTP}}}` == `{{{variables.otp}}}`
  - Set `authenticated` = true
  - Continue
- Else
  - Message: "Incorrect OTP. Please try again."
  - Go back to step 6

**8. Execute Flow: getLoanAccounts**

**9. Wait for User Selection**
- Capture postback
- Store in: `selectedAccountId`

**10. Execute Flow: getLoanDetails**

**11. Wait for "Rate our chat" button**
- Capture postback: `RATE_CHAT`

**12. Execute Flow: CSAT_Survey**

3. Save flow

---

### **Phase 7: Handle Edge Cases (20 minutes)**

#### Phone Number Change Handler

1. Create intent: `change_phone_number`
2. Training phrases:
   - "Wait, that's my old number"
   - "I want to check for a different number"
   - "Use a different phone number"

3. Create flow: `Reset_Authentication`
4. Add nodes:

**Node 1: Function**
- Code:
  ```javascript
  return new Promise(resolve => {
    // Clear authentication data
    resolve({
      phoneNumber: null,
      dob: null,
      otp: null,
      authenticated: false,
      selectedAccountId: null
    });
  });
  ```

**Node 2: Message**
- "No problem! Let's start fresh. Please provide your current registered phone number."

**Node 3: Redirect**
- Go to: Main_Loan_Journey (step 3)

---

### **Phase 8: Testing (30 minutes)**

#### Test Checklist

1. **Intent Recognition**
   - [ ] Say: "I want to check my loan details"
   - [ ] Verify: Bot asks for phone number

2. **Phone Collection**
   - [ ] Enter: `9876543210`
   - [ ] Verify: Bot asks for DOB

3. **DOB Collection**
   - [ ] Enter: `15/01/1990`
   - [ ] Verify: Bot triggers OTP

4. **OTP Verification**
   - [ ] Check Beeceptor logs for OTP value
   - [ ] Enter the OTP
   - [ ] Verify: Bot shows loan accounts

5. **Loan Accounts Display**
   - [ ] Verify: 3 cards displayed
   - [ ] Verify: Each has "Select This Account" button
   - [ ] Click on one card

6. **Loan Details Display**
   - [ ] Verify: All fields shown
   - [ ] Verify: "Rate our chat" button present
   - [ ] Click "Rate our chat"

7. **CSAT Survey**
   - [ ] Select rating
   - [ ] Enter feedback
   - [ ] Verify: Thank you message

8. **Edge Case: Phone Change**
   - [ ] Say: "Wait, that's my old number"
   - [ ] Verify: Bot clears data and restarts

---

### **Phase 9: Share Bot Access (10 minutes)**

1. Go to **Settings** → **Access Control**
2. Click "Invite Users"
3. Add email: `manasvi.sharma@yellow.ai` (or actual email)
   - Role: Viewer or Admin
4. Add email: `kushagra.shrivastava@yellow.ai` (or actual email)
   - Role: Viewer or Admin
5. Send invitations

---

### **Phase 10: Final Checks**

#### Rename Bot
1. Go to **Settings** → **Bot Settings**
2. Change name to: `<Your Name> Yellow Bank Agent`
3. Save

#### Verify Token Optimization
1. Go to Beeceptor
2. Check logs for `/api/loan-accounts` call
3. Verify response has 18 fields
4. Check yellow.ai flow logs
5. Verify only 3 fields passed to LLM

---

## ✅ Completion Checklist

- [ ] Beeceptor APIs deployed (3 endpoints)
- [ ] Yellow.ai bot created and renamed
- [ ] System prompt configured
- [ ] Intents created
- [ ] Entities created
- [ ] Variables created
- [ ] triggerOTP workflow built
- [ ] getLoanAccounts workflow built (with token optimization)
- [ ] getLoanDetails workflow built
- [ ] CSAT agent created
- [ ] Main conversation flow connected
- [ ] Edge cases handled
- [ ] All tests passing
- [ ] Bot access shared with reviewers

---

## 📚 Reference Documents

Use these from our implementation:
- `docs/SYSTEM_PROMPT.md` - Copy directly
- `docs/WORKFLOW_CONFIGS.md` - Node configurations
- `docs/BEECEPTOR_SETUP.md` - API setup
- `docs/CSAT_AGENT.md` - CSAT configuration

---

## 🆘 Troubleshooting

### Issue: API not responding
- Check Beeceptor URL is correct
- Verify rule is active
- Check request format matches

### Issue: OTP not working
- Check Beeceptor logs for OTP value
- Verify variable storage
- Check condition logic

### Issue: Cards not displaying
- Verify DRM template syntax
- Check data source path
- Review yellow.ai DRM documentation

---

## 🎯 Success Criteria

Your bot is ready when:
1. ✅ User can complete full flow
2. ✅ Token optimization is working (3 fields instead of 18)
3. ✅ All cards display correctly
4. ✅ CSAT collects feedback
5. ✅ Edge cases handled
6. ✅ Bot access shared

---

**Estimated Total Time:** 3-4 hours

**Good luck! 🚀**
