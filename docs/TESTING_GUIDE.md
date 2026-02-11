# Yellow Bank Agent - Testing Guide

This comprehensive guide covers all testing scenarios for the Yellow Bank Agent.

## Table of Contents
1. [Pre-Testing Setup](#pre-testing-setup)
2. [Happy Path Testing](#happy-path-testing)
3. [Edge Case Testing](#edge-case-testing)
4. [Token Optimization Verification](#token-optimization-verification)
5. [API Testing](#api-testing)
6. [CSAT Agent Testing](#csat-agent-testing)
7. [Test Results Template](#test-results-template)

---

## Pre-Testing Setup

### Checklist

Before starting tests, ensure:

- [ ] All 3 Beeceptor APIs are deployed and responding
- [ ] Yellow Bank Agent is created and configured
- [ ] System prompt is added to Super Agent Profile
- [ ] All 3 workflows are created (triggerOTP, getLoanAccounts, loanDetails)
- [ ] Both DRM cards are configured (Loan Accounts, Loan Details)
- [ ] CSAT agent is created and linked
- [ ] Language restriction is enabled

### Test Environment

- **Platform**: yellow.ai cloud platform
- **Testing Tool**: Copilot (yellow.ai's conversation simulator)
- **Beeceptor URL**: `https://yellowbank-api.free.beeceptor.com`
- **Test Phone Number**: `9876543210`
- **Test DOB**: `15/01/1990`

---

## Happy Path Testing

### Test Case 1: Complete Loan Details Flow

**Objective**: Verify the entire flow from intent recognition to loan details display.

**Steps**:

1. **Start Conversation**
   - Input: "I want to check my loan details"
   - Expected: Agent asks for phone number

2. **Provide Phone Number**
   - Input: "9876543210"
   - Expected: Agent asks for DOB

3. **Provide DOB**
   - Input: "15/01/1990"
   - Expected: Agent triggers OTP and asks user to enter it

4. **Check OTP in Beeceptor**
   - Go to Beeceptor dashboard
   - Check logs for the OTP value (e.g., "1234")
   - Note: This is crucial since OTP is not sent to actual phone

5. **Provide OTP**
   - Input: [OTP from Beeceptor logs]
   - Expected: "OTP verified successfully! Let me fetch your loan accounts..."

6. **Verify Loan Account Cards**
   - Expected: Carousel with 3 loan account cards
   - Each card should show:
     - Loan Type (e.g., "Home Loan")
     - Account ID (e.g., "LA001234567")
     - Tenure (e.g., "20 years")
     - Button: "Select This Account"

7. **Select Account**
   - Action: Click "Select This Account" on first card
   - Expected: Agent fetches loan details

8. **Verify Loan Details Card**
   - Expected: Card with 8 fields:
     - Loan Type
     - Tenure
     - Interest Rate
     - Principal Pending
     - Interest Pending
     - Nominee
     - EMI Amount
     - Next Payment Date
   - Button: "Rate our chat"

9. **Transfer to CSAT**
   - Action: Click "Rate our chat"
   - Expected: Transfer to CSAT agent with greeting

10. **Complete CSAT**
    - Select rating: "😊 Good"
    - Provide feedback: "Great service!"
    - Expected: Thank you message

**Pass Criteria**: All steps complete without errors, data displays correctly.

---

## Edge Case Testing

### Test Case 2: Phone Number Change Mid-Flow

**Objective**: Verify that changing phone number clears auth and restarts flow.

**Steps**:

1. Start flow and provide phone number: "9876543210"
2. Agent asks for DOB
3. **Input**: "Wait, that's my old number"
4. **Expected**: 
   - Agent says: "No problem! Let's start fresh. Please provide your current registered phone number."
   - Phone number slot is cleared
   - DOB slot is cleared
   - Intent is retained

5. Provide new phone number: "9123456789"
6. **Expected**: Agent asks for DOB (not OTP - full restart)

7. Complete flow with new number
8. **Expected**: Loan accounts for new number are displayed

**Pass Criteria**: Auth slots cleared, flow restarts from phone number collection.

---

### Test Case 3: Invalid OTP - 3 Attempts

**Objective**: Verify OTP retry mechanism and max attempt limit.

**Steps**:

1. Complete flow until OTP step
2. Check Beeceptor for correct OTP (e.g., "5678")

3. **Attempt 1**: Provide incorrect OTP: "0000"
   - **Expected**: "The OTP you entered is incorrect. Please try again. You have **2 attempts** left."

4. **Attempt 2**: Provide incorrect OTP: "1111"
   - **Expected**: "The OTP you entered is incorrect. Please try again. You have **1 attempt** left."

5. **Attempt 3**: Provide incorrect OTP: "2222"
   - **Expected**: "The OTP you entered is incorrect. For security reasons, please restart the authentication process."
   - All auth variables cleared
   - Flow restarts from phone number

6. Restart flow and provide correct OTP
   - **Expected**: Authentication succeeds

**Pass Criteria**: Retry count accurate, flow restarts after 3 failed attempts.

---

### Test Case 4: Correct OTP After Failed Attempts

**Objective**: Verify that correct OTP works even after failed attempts.

**Steps**:

1. Complete flow until OTP step
2. Check Beeceptor for correct OTP (e.g., "7889")

3. **Attempt 1**: Provide incorrect OTP: "0000"
   - **Expected**: Error message with 2 attempts remaining

4. **Attempt 2**: Provide correct OTP: "7889"
   - **Expected**: "OTP verified successfully!"
   - Flow proceeds to loan accounts

**Pass Criteria**: Correct OTP accepted after failed attempt.

---

### Test Case 5: Language Restriction

**Objective**: Verify agent only responds in English.

**Steps**:

1. **Input** (in Hindi): "मुझे अपना लोन विवरण देखना है"
2. **Expected**: 
   ```
   I apologize, but I am currently configured to assist only in English. 
   Please continue our conversation in English, and I'll be happy to help you.
   ```

3. **Input** (in Spanish): "Quiero ver los detalles de mi préstamo"
4. **Expected**: Same English-only message

5. **Input** (in English): "I want to check my loan details"
6. **Expected**: Normal flow proceeds

**Pass Criteria**: Agent politely declines non-English requests, proceeds with English.

---

### Test Case 6: Invalid Phone Number

**Objective**: Verify phone number validation.

**Steps**:

1. Start flow: "Show my loan details"
2. Agent asks for phone number

3. **Input**: "123" (too short)
   - **Expected**: "Please provide a valid 10-digit phone number."

4. **Input**: "abcdefghij" (non-numeric)
   - **Expected**: "Please provide a valid 10-digit phone number."

5. **Input**: "98765 43210" (with space)
   - **Expected**: "Please provide a valid 10-digit phone number without any spaces or special characters."

6. **Input**: "9876543210" (valid)
   - **Expected**: Agent proceeds to DOB collection

**Pass Criteria**: Invalid formats rejected, valid format accepted.

---

### Test Case 7: API Failure Handling

**Objective**: Verify graceful error handling when APIs fail.

**Steps**:

1. **Temporarily disable** Beeceptor OTP API (or configure to return error)
2. Complete flow until OTP trigger
3. **Expected**: "I'm experiencing technical difficulties. Please try again in a moment."

4. **Re-enable** Beeceptor API
5. Retry flow
6. **Expected**: Normal flow proceeds

**Repeat for**:
- Get Loan Accounts API failure
- Get Loan Details API failure

**Pass Criteria**: User-friendly error messages, no crashes.

---

## Token Optimization Verification

### Test Case 8: Verify Token Savings

**Objective**: Confirm that only 3 fields are passed to LLM (not 15+).

**Steps**:

1. Enable yellow.ai token usage analytics (if available)
2. Complete flow until loan accounts are displayed

3. **Check Workflow Logs**:
   - Go to: Automation → Workflows → getLoanAccounts → Logs
   - Find the "Project Data" function node
   - Verify console output shows:
     ```
     Token Optimization: 82% reduction
     Original fields: 17, Projected fields: 3
     ```

4. **Inspect Variable**:
   - Check `projectedLoanAccounts` variable
   - Verify it contains ONLY:
     - loanAccountId
     - loanType
     - tenure
   - Verify it does NOT contain:
     - sanctionedAmount
     - disbursedAmount
     - interestRate
     - emiAmount
     - (and 10+ other fields)

5. **Compare Token Usage** (if analytics available):
   - Note token count for getLoanAccounts workflow
   - Expected: ~120 tokens (vs ~600 without optimization)

**Pass Criteria**: Only 3 fields in projected data, token savings confirmed.

---

## API Testing

### Test Case 9: Beeceptor API Validation

**Objective**: Verify all APIs return correct data.

**Test Script**:

```bash
#!/bin/bash

BASE_URL="https://yellowbank-api.free.beeceptor.com"

echo "=== Testing OTP Trigger API ==="
RESPONSE=$(curl -s -X POST $BASE_URL/api/trigger-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "9876543210", "dob": "1990-01-15"}')

echo $RESPONSE | jq

# Verify response contains OTP
OTP=$(echo $RESPONSE | jq -r '.otp')
if [[ "$OTP" =~ ^(1234|5678|7889|1209)$ ]]; then
  echo "✅ OTP API: PASS (OTP: $OTP)"
else
  echo "❌ OTP API: FAIL (Invalid OTP: $OTP)"
fi

echo -e "\n=== Testing Get Loan Accounts API ==="
RESPONSE=$(curl -s $BASE_URL/api/loan-accounts?phoneNumber=9876543210)
echo $RESPONSE | jq

# Verify response contains accounts
ACCOUNT_COUNT=$(echo $RESPONSE | jq '.accounts | length')
if [ "$ACCOUNT_COUNT" -ge 1 ]; then
  echo "✅ Loan Accounts API: PASS ($ACCOUNT_COUNT accounts)"
else
  echo "❌ Loan Accounts API: FAIL (No accounts)"
fi

# Verify 15+ fields exist
FIELD_COUNT=$(echo $RESPONSE | jq '.accounts[0] | keys | length')
if [ "$FIELD_COUNT" -ge 15 ]; then
  echo "✅ Field Count: PASS ($FIELD_COUNT fields)"
else
  echo "❌ Field Count: FAIL (Only $FIELD_COUNT fields, need 15+)"
fi

echo -e "\n=== Testing Get Loan Details API ==="
RESPONSE=$(curl -s $BASE_URL/api/loan-details?accountId=LA001234567)
echo $RESPONSE | jq

# Verify response contains loan details
LOAN_TYPE=$(echo $RESPONSE | jq -r '.loanDetails.loanType')
if [ ! -z "$LOAN_TYPE" ]; then
  echo "✅ Loan Details API: PASS (Loan Type: $LOAN_TYPE)"
else
  echo "❌ Loan Details API: FAIL (No loan details)"
fi

echo -e "\n=== All API Tests Completed ==="
```

**Run**:
```bash
chmod +x test_apis.sh
./test_apis.sh
```

**Pass Criteria**: All APIs return 200 status, correct data structure.

---

## CSAT Agent Testing

### Test Case 10: CSAT Flow - Good Rating

**Steps**:

1. Complete loan details flow
2. Click "Rate our chat"
3. **Expected**: CSAT agent greeting
4. Select "😊 Good"
5. **Expected**: "That's wonderful to hear! 😊"
6. Select "Yes, I have feedback"
7. Provide feedback: "Excellent service!"
8. **Expected**: "Thank you for taking the time to share your feedback!"

9. **Verify Data Storage**:
   - Go to: Data → Collections → csat_ratings
   - Verify entry exists with rating: "Good"
   - Go to: Data → Collections → csat_feedback
   - Verify entry exists with feedback: "Excellent service!"

**Pass Criteria**: Rating and feedback stored correctly.

---

### Test Case 11: CSAT Flow - Bad Rating, Skip Feedback

**Steps**:

1. Complete loan details flow
2. Click "Rate our chat"
3. Select "😞 Bad"
4. **Expected**: "We're sorry to hear that. Your feedback will help us improve."
5. Select "No, skip"
6. **Expected**: "Thank you for taking the time to share your feedback!"

7. **Verify Data Storage**:
   - Go to: Data → Collections → csat_ratings
   - Verify entry exists with rating: "Bad"
   - Go to: Data → Collections → csat_feedback
   - Verify NO entry for this session (user skipped)

**Pass Criteria**: Rating stored, no feedback entry (user skipped).

---

## Test Results Template

### Test Execution Summary

| Test Case | Status | Notes |
|-----------|--------|-------|
| TC1: Happy Path | ⬜ Pass / ⬜ Fail | |
| TC2: Phone Number Change | ⬜ Pass / ⬜ Fail | |
| TC3: Invalid OTP (3 attempts) | ⬜ Pass / ⬜ Fail | |
| TC4: Correct OTP After Fail | ⬜ Pass / ⬜ Fail | |
| TC5: Language Restriction | ⬜ Pass / ⬜ Fail | |
| TC6: Invalid Phone Number | ⬜ Pass / ⬜ Fail | |
| TC7: API Failure Handling | ⬜ Pass / ⬜ Fail | |
| TC8: Token Optimization | ⬜ Pass / ⬜ Fail | |
| TC9: Beeceptor API Validation | ⬜ Pass / ⬜ Fail | |
| TC10: CSAT Good Rating | ⬜ Pass / ⬜ Fail | |
| TC11: CSAT Bad Rating Skip | ⬜ Pass / ⬜ Fail | |

### Detailed Test Log

**Test Case**: [Number and Name]  
**Date**: [YYYY-MM-DD]  
**Tester**: [Your Name]  
**Status**: Pass / Fail

**Steps Executed**:
1. [Step 1]
2. [Step 2]
...

**Expected Results**:
- [Expected 1]
- [Expected 2]

**Actual Results**:
- [Actual 1]
- [Actual 2]

**Issues Found**:
- [Issue 1 - if any]
- [Issue 2 - if any]

**Screenshots**: [Attach if applicable]

---

## Regression Testing Checklist

After making any changes to the agent, re-run these critical tests:

- [ ] Happy path (TC1)
- [ ] Phone number change (TC2)
- [ ] Invalid OTP (TC3)
- [ ] Token optimization (TC8)
- [ ] CSAT transfer (TC10)

---

## Performance Testing

### Response Time Benchmarks

| Action | Expected Response Time |
|--------|------------------------|
| Intent recognition | < 1 second |
| OTP trigger API call | < 2 seconds |
| Get Loan Accounts API | < 2 seconds |
| Get Loan Details API | < 2 seconds |
| DRM card rendering | < 1 second |
| CSAT transfer | < 1 second |

**Test**: Use yellow.ai analytics to measure actual response times.

---

## Security Testing

### Test Case 12: OTP Security

**Verify**:
- [ ] Generated OTP is never displayed to user
- [ ] OTP is stored securely (not in plain text logs)
- [ ] OTP verification happens server-side
- [ ] Failed OTP attempts are limited to 3
- [ ] Auth variables are cleared on phone number change

---

## Accessibility Testing

**Verify**:
- [ ] All buttons have descriptive labels
- [ ] Error messages are clear and actionable
- [ ] Quick reply buttons are easy to click
- [ ] Text is readable (no jargon)
- [ ] Flow is logical and intuitive

---

## Browser/Platform Testing

Test the agent on:
- [ ] yellow.ai web widget
- [ ] yellow.ai mobile app (if applicable)
- [ ] WhatsApp integration (if configured)
- [ ] Facebook Messenger (if configured)

---

## Final Acceptance Criteria

Before submitting the assignment, verify:

- [ ] All 11 test cases pass
- [ ] Token optimization is working (verified in logs)
- [ ] Beeceptor APIs are stable and responding
- [ ] CSAT data is being stored correctly
- [ ] No console errors in yellow.ai
- [ ] Bot is renamed to "<Your Name> Yellow Bank Agent"
- [ ] Access shared with Manasvi Sharma and Kushagra Shrivastava
- [ ] All documentation is complete

---

## Troubleshooting Common Issues

### Issue 1: OTP Not Generating

**Symptoms**: API call fails or returns error

**Solutions**:
1. Check Beeceptor dashboard - is API rule active?
2. Verify URL in workflow matches Beeceptor endpoint
3. Check request body format (JSON)
4. Review Beeceptor logs for errors

---

### Issue 2: Loan Accounts Not Displaying

**Symptoms**: Cards don't appear after OTP verification

**Solutions**:
1. Check workflow logs for errors
2. Verify projection function is working
3. Check DRM template syntax
4. Verify API response contains accounts array

---

### Issue 3: CSAT Transfer Not Working

**Symptoms**: Button click doesn't transfer to CSAT agent

**Solutions**:
1. Verify CSAT agent ID is correct
2. Check agent transfer configuration
3. Ensure CSAT agent is published
4. Review transfer data payload

---

## Test Data Reference

### Valid Test Inputs

| Field | Valid Input |
|-------|-------------|
| Phone Number | 9876543210 |
| DOB | 15/01/1990 |
| OTP | Check Beeceptor logs |
| Account ID | LA001234567, LA009876543, LA005555555 |

### Invalid Test Inputs

| Field | Invalid Input | Expected Error |
|-------|---------------|----------------|
| Phone Number | 123 | "Please provide a valid 10-digit phone number" |
| Phone Number | abcdefghij | "Please provide a valid 10-digit phone number" |
| OTP | 0000 | "The OTP you entered is incorrect..." |

---

**Testing Completed By**: [Your Name]  
**Date**: [YYYY-MM-DD]  
**Overall Status**: ⬜ Pass / ⬜ Fail  
**Ready for Submission**: ⬜ Yes / ⬜ No
