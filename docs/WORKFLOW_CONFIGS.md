# Yellow.ai Workflow Configurations

This document provides the complete configuration for all workflows required in the Yellow Bank Agent.

## Table of Contents
1. [Workflow A: Trigger OTP](#workflow-a-trigger-otp)
2. [Workflow B: Get Loan Accounts (with Token Optimization)](#workflow-b-get-loan-accounts)
3. [Workflow C: Get Loan Details](#workflow-c-get-loan-details)

---

## Workflow A: Trigger OTP

### Workflow Name
`triggerOTP`

### Purpose
Trigger OTP generation from Beeceptor API and store the generated OTP for verification.

### Workflow Diagram

```mermaid
graph TD
    A[Start] --> B[API Call: Trigger OTP]
    B --> C{API Success?}
    C -->|Yes| D[Store OTP in Variable]
    C -->|No| E[Show Error Message]
    D --> F[Ask User for OTP]
    F --> G[Collect User Input]
    G --> H{OTP Matches?}
    H -->|Yes| I[Authentication Success]
    H -->|No| J{Attempts < 3?}
    J -->|Yes| K[Show Error + Retry]
    J -->|No| L[Restart Authentication]
    K --> F
    I --> M[End]
    E --> M
    L --> M
```

### Node Configuration

#### Node 1: API Call - Trigger OTP

**Node Type**: API Call

**Configuration**:
- **Method**: POST
- **URL**: `https://yellowbank-api.free.beeceptor.com/api/trigger-otp`
- **Headers**:
  ```json
  {
    "Content-Type": "application/json"
  }
  ```
- **Body**:
  ```json
  {
    "phoneNumber": "{{phoneNumber}}",
    "dob": "{{dob}}"
  }
  ```
- **Store Response In**: `otpResponse`

---

#### Node 2: Condition - Check API Success

**Node Type**: Condition

**Configuration**:
- **Condition**: `{{otpResponse.success}} === true`
- **If True**: Go to Node 3
- **If False**: Go to Node 8 (Error Message)

---

#### Node 3: Variable - Store Generated OTP

**Node Type**: Variable

**Configuration**:
- **Variable Name**: `generatedOTP`
- **Value**: `{{otpResponse.otp}}`
- **Type**: String

---

#### Node 4: Message - Ask for OTP

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  An OTP has been sent to your registered mobile number ending in **{{phoneNumber.slice(-2)}}**. Please enter the 4-digit OTP to proceed.
  ```

---

#### Node 5: User Input - Collect OTP

**Node Type**: User Input

**Configuration**:
- **Prompt**: "Please enter the OTP"
- **Entity Type**: Number
- **Validation**: 4 digits
- **Store In**: `userProvidedOTP`

---

#### Node 6: Condition - Verify OTP

**Node Type**: Condition

**Configuration**:
- **Condition**: `{{userProvidedOTP}} === {{generatedOTP}}`
- **If True**: Go to Node 7 (Success)
- **If False**: Go to Node 9 (Check Attempts)

---

#### Node 7: Message - Authentication Success

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  OTP verified successfully! Let me fetch your loan accounts. Please wait a moment...
  ```
- **Next Action**: Trigger `getLoanAccounts` workflow

---

#### Node 8: Message - API Error

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  I'm experiencing technical difficulties. Please try again in a moment.
  ```

---

#### Node 9: Variable - Increment Attempt Counter

**Node Type**: Function

**Configuration**:
```javascript
return new Promise(resolve => {
  const attempts = data.variables.otpAttempts || 0;
  const newAttempts = attempts + 1;
  
  data.variables.otpAttempts = newAttempts;
  
  resolve({
    attempts: newAttempts,
    remaining: 3 - newAttempts
  });
});
```
- **Store Result In**: `attemptInfo`

---

#### Node 10: Condition - Check Attempt Limit

**Node Type**: Condition

**Configuration**:
- **Condition**: `{{attemptInfo.attempts}} < 3`
- **If True**: Go to Node 11 (Show Error + Retry)
- **If False**: Go to Node 12 (Restart Authentication)

---

#### Node 11: Message - Incorrect OTP (Retry)

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  The OTP you entered is incorrect. Please try again. You have **{{attemptInfo.remaining}}** attempts left.
  ```
- **Next Action**: Go back to Node 4 (Ask for OTP)

---

#### Node 12: Message - Max Attempts Reached

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  The OTP you entered is incorrect. For security reasons, please restart the authentication process.
  ```
- **Next Action**: Clear all auth variables and restart flow

---

## Workflow B: Get Loan Accounts

### Workflow Name
`getLoanAccounts`

### Purpose
Fetch loan accounts from API and implement **token optimization** by projecting only needed fields.

### Workflow Diagram

```mermaid
graph TD
    A[Start] --> B[API Call: Get Loan Accounts]
    B --> C{API Success?}
    C -->|Yes| D[Function: Project Data<br/>Token Optimization]
    C -->|No| E[Show Error Message]
    D --> F{Accounts Found?}
    F -->|Yes| G[Display Loan Account Cards DRM]
    F -->|No| H[Show No Accounts Message]
    G --> I[User Selects Account]
    I --> J[Trigger loanDetails Workflow]
    E --> K[End]
    H --> K
    J --> K
```

### Node Configuration

#### Node 1: API Call - Get Loan Accounts

**Node Type**: API Call

**Configuration**:
- **Method**: GET
- **URL**: `https://yellowbank-api.free.beeceptor.com/api/loan-accounts?phoneNumber={{phoneNumber}}`
- **Headers**:
  ```json
  {
    "Content-Type": "application/json"
  }
  ```
- **Store Response In**: `rawLoanAccounts`

---

#### Node 2: Condition - Check API Success

**Node Type**: Condition

**Configuration**:
- **Condition**: `{{rawLoanAccounts.success}} === true`
- **If True**: Go to Node 3
- **If False**: Go to Node 7 (Error Message)

---

#### Node 3: Function - Project Data (TOKEN OPTIMIZATION)

**Node Type**: Function

**Configuration**:
```javascript
/**
 * TOKEN OPTIMIZATION: "Middle-man Instruction" / "Projection" Method
 * 
 * This function extracts only the 3 needed fields from 15+ fields
 * returned by the API, reducing token consumption by ~80%.
 * 
 * Before: 15+ fields × 2 accounts × ~20 tokens/field = ~600 tokens
 * After: 3 fields × 2 accounts × ~20 tokens/field = ~120 tokens
 */

return new Promise(resolve => {
  const rawData = data.variables.rawLoanAccounts;
  
  if (rawData && rawData.accounts && rawData.accounts.length > 0) {
    // Extract ONLY the 3 needed fields from each account
    const projectedAccounts = rawData.accounts.map(account => ({
      loanAccountId: account.loanAccountId,
      loanType: account.loanType,
      tenure: account.tenure
    }));
    
    // Log token savings for analytics
    const originalFieldCount = Object.keys(rawData.accounts[0]).length;
    const projectedFieldCount = 3;
    const tokenSavings = Math.round(
      ((originalFieldCount - projectedFieldCount) / originalFieldCount) * 100
    );
    
    console.log(`Token Optimization: ${tokenSavings}% reduction`);
    console.log(`Original fields: ${originalFieldCount}, Projected fields: ${projectedFieldCount}`);
    
    resolve({
      success: true,
      accounts: projectedAccounts,
      count: projectedAccounts.length,
      tokenSavings: tokenSavings
    });
  } else {
    resolve({
      success: false,
      accounts: [],
      count: 0
    });
  }
});
```
- **Store Result In**: `projectedLoanAccounts`

---

#### Node 4: Condition - Check Accounts Found

**Node Type**: Condition

**Configuration**:
- **Condition**: `{{projectedLoanAccounts.count}} > 0`
- **If True**: Go to Node 5 (Display Cards)
- **If False**: Go to Node 8 (No Accounts Message)

---

#### Node 5: Message - Accounts Found

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  I found **{{projectedLoanAccounts.count}}** loan account(s) associated with your phone number. Please select the account you'd like to view:
  ```

---

#### Node 6: Dynamic Rich Media - Loan Account Cards

**Node Type**: Dynamic Rich Media

**Configuration**:
- **Template**: Loan Account Cards (see DRM section below)
- **Data Source**: `{{projectedLoanAccounts.accounts}}`
- **Card Type**: Carousel

**DRM Template**:
```json
{
  "type": "carousel",
  "cards": "{{#each projectedLoanAccounts.accounts}}",
  "card": {
    "title": "{{loanType}}",
    "subtitle": "Account ID: {{loanAccountId}}",
    "description": "Tenure: {{tenure}}",
    "image": "https://img.icons8.com/color/96/000000/bank-building.png",
    "buttons": [
      {
        "type": "postback",
        "title": "Select This Account",
        "message": "{{loanAccountId}}"
      }
    ]
  }
}
```

---

#### Node 7: Message - API Error

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  I'm unable to retrieve your loan accounts at the moment. Please try again later.
  ```

---

#### Node 8: Message - No Accounts Found

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  I couldn't find any loan accounts associated with this phone number. Please verify your details or contact customer support.
  ```

---

#### Node 9: Capture User Selection

**Node Type**: User Input

**Configuration**:
- **Trigger**: When user clicks "Select This Account" button
- **Capture**: Button message value (contains `loanAccountId`)
- **Store In**: `selectedAccountId`
- **Next Action**: Trigger `loanDetails` workflow

---

## Workflow C: Get Loan Details

### Workflow Name
`loanDetails`

### Purpose
Fetch detailed loan information for the selected account and display via Dynamic Rich Media Card.

### Workflow Diagram

```mermaid
graph TD
    A[Start with selectedAccountId] --> B[API Call: Get Loan Details]
    B --> C{API Success?}
    C -->|Yes| D[Display Loan Details Card DRM]
    C -->|No| E[Show Error Message]
    D --> F[User Clicks 'Rate our chat']
    F --> G[Transfer to CSAT Agent]
    E --> H[End]
    G --> H
```

### Node Configuration

#### Node 1: API Call - Get Loan Details

**Node Type**: API Call

**Configuration**:
- **Method**: GET
- **URL**: `https://yellowbank-api.free.beeceptor.com/api/loan-details?accountId={{selectedAccountId}}`
- **Headers**:
  ```json
  {
    "Content-Type": "application/json"
  }
  ```
- **Store Response In**: `loanDetailsResponse`

---

#### Node 2: Condition - Check API Success

**Node Type**: Condition

**Configuration**:
- **Condition**: `{{loanDetailsResponse.success}} === true`
- **If True**: Go to Node 3
- **If False**: Go to Node 5 (Error Message)

---

#### Node 3: Message - Details Retrieved

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  Here are the details for your **{{loanDetailsResponse.loanDetails.loanType}}** account:
  ```

---

#### Node 4: Dynamic Rich Media - Loan Details Card

**Node Type**: Dynamic Rich Media

**Configuration**:
- **Template**: Loan Details Card (see DRM section below)
- **Data Source**: `{{loanDetailsResponse.loanDetails}}`
- **Card Type**: Single Card

**DRM Template**:
```json
{
  "type": "card",
  "title": "Loan Account Details",
  "subtitle": "Account ID: {{loanDetailsResponse.loanDetails.loanAccountId}}",
  "image": "https://img.icons8.com/color/96/000000/loan.png",
  "fields": [
    {
      "label": "Loan Type",
      "value": "{{loanDetailsResponse.loanDetails.loanType}}"
    },
    {
      "label": "Tenure",
      "value": "{{loanDetailsResponse.loanDetails.tenure}}"
    },
    {
      "label": "Interest Rate",
      "value": "{{loanDetailsResponse.loanDetails.interestRate}}%"
    },
    {
      "label": "Principal Pending",
      "value": "₹{{loanDetailsResponse.loanDetails.principalPending}}"
    },
    {
      "label": "Interest Pending",
      "value": "₹{{loanDetailsResponse.loanDetails.interestPending}}"
    },
    {
      "label": "Nominee",
      "value": "{{loanDetailsResponse.loanDetails.nominee}}"
    },
    {
      "label": "EMI Amount",
      "value": "₹{{loanDetailsResponse.loanDetails.emiAmount}}"
    },
    {
      "label": "Next Payment Date",
      "value": "{{loanDetailsResponse.loanDetails.nextPaymentDate}}"
    }
  ],
  "quickReplies": [
    {
      "type": "agent_transfer",
      "title": "Rate our chat",
      "agentId": "csat_agent_id",
      "message": "Transfer to CSAT survey"
    }
  ]
}
```

---

#### Node 5: Message - API Error

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  I'm unable to retrieve the loan details at the moment. Please try again later.
  ```

---

## Edge Case Handlers

### Handler 1: Phone Number Change Mid-Flow

**Trigger**: Intent detection for phrases like "that's my old number"

**Node Type**: Function

**Configuration**:
```javascript
return new Promise(resolve => {
  // Clear all authentication slots
  data.variables.phoneNumber = null;
  data.variables.dob = null;
  data.variables.otp = null;
  data.variables.generatedOTP = null;
  data.variables.otpAttempts = 0;
  data.variables.userProvidedOTP = null;
  
  // Retain intent
  data.variables.intent = "view_loan_details";
  
  resolve({
    message: "No problem! Let's start fresh. Please provide your current registered phone number.",
    resetAuth: true
  });
});
```

---

### Handler 2: Language Restriction

**Trigger**: Language detection (non-English)

**Node Type**: Message

**Configuration**:
- **Message**: 
  ```
  I apologize, but I am currently configured to assist only in English. Please continue our conversation in English, and I'll be happy to help you.
  ```

---

## Variable Summary

| Variable Name | Type | Purpose |
|---------------|------|---------|
| `phoneNumber` | String | User's registered phone number |
| `dob` | String | User's date of birth |
| `otpResponse` | Object | Response from OTP API |
| `generatedOTP` | String | OTP generated by API |
| `userProvidedOTP` | String | OTP entered by user |
| `otpAttempts` | Number | Count of failed OTP attempts |
| `rawLoanAccounts` | Object | Full API response with 15+ fields |
| `projectedLoanAccounts` | Object | Optimized data with 3 fields only |
| `selectedAccountId` | String | Account ID selected by user |
| `loanDetailsResponse` | Object | Loan details from API |

---

## Testing Checklist

- [ ] OTP workflow generates random OTP from [1234, 5678, 7889, 1209]
- [ ] OTP verification works correctly
- [ ] Invalid OTP shows retry message with attempt count
- [ ] After 3 failed OTP attempts, authentication restarts
- [ ] Token optimization reduces fields from 15+ to 3
- [ ] Loan account cards display correctly
- [ ] Selecting an account triggers loan details workflow
- [ ] Loan details card shows all 8 fields
- [ ] "Rate our chat" button transfers to CSAT agent
- [ ] Phone number change clears auth and restarts flow
- [ ] API errors show user-friendly messages

---

## Next Steps

1. Create each workflow in yellow.ai platform
2. Configure all nodes as specified
3. Test each workflow individually
4. Test end-to-end flow
5. Monitor token usage analytics
6. Verify token optimization is working

---

**Note**: Replace `yellowbank-api.free.beeceptor.com` with your actual Beeceptor endpoint URL.
