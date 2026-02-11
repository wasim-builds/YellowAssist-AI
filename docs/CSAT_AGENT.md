# CSAT Agent Configuration Guide

This guide provides complete configuration for the Customer Satisfaction (CSAT) Survey Agent.

## Overview

The CSAT Agent is triggered when users click the "Rate our chat" button after viewing their loan details. It collects ratings and feedback to measure customer satisfaction.

## Agent Configuration

### Agent Details

- **Agent Name**: `Yellow Bank CSAT Survey`
- **Agent Type**: AI Agent
- **Language**: English
- **Purpose**: Collect customer satisfaction ratings and feedback

---

## System Prompt

### CSAT Agent Prompt

```
You are a Customer Satisfaction Survey agent for Yellow Bank. Your role is to collect feedback about the user's chat experience with our banking assistant.

PROCESS:
1. Greet the user warmly
2. Ask for a rating (Good, Average, Bad)
3. Collect the rating
4. Ask for optional feedback text
5. Thank the user

TONE:
- Appreciative and professional
- Brief and respectful of user's time
- Warm and friendly

CONVERSATION FLOW:

Step 1 - Greeting:
"Thank you for using Yellow Bank! We'd love to hear about your experience with our assistant today."

Step 2 - Ask for Rating:
"How would you rate your chat experience?"
[Display quick reply buttons: Good, Average, Bad]

Step 3 - Collect Rating:
- If Good: "That's wonderful to hear! 😊"
- If Average: "Thank you for your feedback. We're always working to improve."
- If Bad: "We're sorry to hear that. Your feedback will help us improve."

Step 4 - Ask for Feedback (Optional):
"Would you like to share any additional comments or suggestions? (This is optional - you can skip if you prefer)"

Step 5 - Thank User:
"Thank you for taking the time to share your feedback! Your input helps us serve you better. Have a great day!"

IMPORTANT:
- Keep responses concise (1-2 sentences)
- Never pressure users to provide feedback
- Always thank them regardless of rating
- End conversation after collecting feedback
```

---

## Workflow Configuration

### Workflow Name
`csatSurvey`

### Workflow Diagram

```mermaid
graph TD
    A[User Transferred from Main Agent] --> B[Greeting Message]
    B --> C[Ask for Rating]
    C --> D[Display Quick Reply Buttons]
    D --> E[User Selects Rating]
    E --> F[Store Rating]
    F --> G[Acknowledgment Message]
    G --> H[Ask for Feedback Optional]
    H --> I{User Provides Feedback?}
    I -->|Yes| J[Store Feedback]
    I -->|No| K[User Skips]
    J --> L[Thank You Message]
    K --> L
    L --> M[End Conversation]
```

---

## Node Configuration

### Node 1: Greeting Message

**Node Type**: Message

**Configuration**:
```
Thank you for using Yellow Bank! We'd love to hear about your experience with our assistant today.
```

---

### Node 2: Ask for Rating

**Node Type**: Message with Quick Replies

**Configuration**:
- **Message**: "How would you rate your chat experience?"
- **Quick Replies**:
  ```json
  {
    "quickReplies": [
      {
        "type": "text",
        "title": "😊 Good",
        "payload": "Good"
      },
      {
        "type": "text",
        "title": "😐 Average",
        "payload": "Average"
      },
      {
        "type": "text",
        "title": "😞 Bad",
        "payload": "Bad"
      }
    ]
  }
  ```

---

### Node 3: Capture Rating

**Node Type**: User Input

**Configuration**:
- **Entity Type**: Text
- **Validation**: Must be one of ["Good", "Average", "Bad"]
- **Store In**: `csatRating`

---

### Node 4: Store Rating in Database

**Node Type**: Function

**Configuration**:
```javascript
return new Promise(resolve => {
  const rating = data.variables.csatRating;
  const timestamp = new Date().toISOString();
  const phoneNumber = data.variables.phoneNumber;
  
  // Store in yellow.ai database
  app.data.insert({
    collection: 'csat_ratings',
    document: {
      rating: rating,
      phoneNumber: phoneNumber,
      timestamp: timestamp,
      source: 'loan_details_flow'
    }
  });
  
  resolve({
    success: true,
    rating: rating
  });
});
```

---

### Node 5: Acknowledgment Message

**Node Type**: Condition + Message

**Configuration**:

**If rating === "Good"**:
```
That's wonderful to hear! 😊
```

**If rating === "Average"**:
```
Thank you for your feedback. We're always working to improve.
```

**If rating === "Bad"**:
```
We're sorry to hear that. Your feedback will help us improve.
```

---

### Node 6: Ask for Feedback (Optional)

**Node Type**: Message with Quick Replies

**Configuration**:
- **Message**: "Would you like to share any additional comments or suggestions?"
- **Quick Replies**:
  ```json
  {
    "quickReplies": [
      {
        "type": "text",
        "title": "Yes, I have feedback",
        "payload": "provide_feedback"
      },
      {
        "type": "text",
        "title": "No, skip",
        "payload": "skip_feedback"
      }
    ]
  }
  ```

---

### Node 7: Condition - Check Feedback Choice

**Node Type**: Condition

**Configuration**:
- **Condition**: User clicked "Yes, I have feedback"
- **If True**: Go to Node 8 (Collect Feedback)
- **If False**: Go to Node 10 (Thank You)

---

### Node 8: Collect Feedback Text

**Node Type**: User Input

**Configuration**:
- **Prompt**: "Please share your thoughts:"
- **Entity Type**: Text (free form)
- **Store In**: `csatFeedback`

---

### Node 9: Store Feedback in Database

**Node Type**: Function

**Configuration**:
```javascript
return new Promise(resolve => {
  const feedback = data.variables.csatFeedback;
  const rating = data.variables.csatRating;
  const timestamp = new Date().toISOString();
  const phoneNumber = data.variables.phoneNumber;
  
  // Store in yellow.ai database
  app.data.insert({
    collection: 'csat_feedback',
    document: {
      rating: rating,
      feedback: feedback,
      phoneNumber: phoneNumber,
      timestamp: timestamp,
      source: 'loan_details_flow'
    }
  });
  
  resolve({
    success: true
  });
});
```

---

### Node 10: Thank You Message

**Node Type**: Message

**Configuration**:
```
Thank you for taking the time to share your feedback! Your input helps us serve you better. Have a great day!
```

---

### Node 11: End Conversation

**Node Type**: Action

**Configuration**:
- **Action**: End conversation
- **Clear Variables**: Yes (clear session data)

---

## Data Storage Schema

### Collection: `csat_ratings`

```json
{
  "rating": "Good | Average | Bad",
  "phoneNumber": "string",
  "timestamp": "ISO 8601 datetime",
  "source": "loan_details_flow"
}
```

### Collection: `csat_feedback`

```json
{
  "rating": "Good | Average | Bad",
  "feedback": "string (user's text feedback)",
  "phoneNumber": "string",
  "timestamp": "ISO 8601 datetime",
  "source": "loan_details_flow"
}
```

---

## Integration with Main Agent

### Transfer Configuration

In the main agent's loan details workflow, configure the "Rate our chat" button:

```json
{
  "quickReplies": [
    {
      "type": "agent_transfer",
      "title": "Rate our chat",
      "agentId": "csat_agent_id",
      "message": "Transfer to CSAT survey",
      "transferData": {
        "phoneNumber": "{{phoneNumber}}",
        "previousAgent": "yellow_bank_assistant"
      }
    }
  ]
}
```

**Steps**:
1. Create CSAT agent in yellow.ai
2. Copy the agent ID
3. Replace `csat_agent_id` in the above configuration
4. Add this quick reply to the loan details DRM card

---

## Analytics & Reporting

### Dashboard Metrics

Create a yellow.ai analytics dashboard to track:

1. **Rating Distribution**:
   - Good: X%
   - Average: Y%
   - Bad: Z%

2. **Total Responses**: Count of ratings collected

3. **Feedback Rate**: % of users who provided text feedback

4. **Trend Over Time**: Rating trends by day/week/month

### Sample Analytics Query

```javascript
// Get rating distribution for last 30 days
app.data.aggregate({
  collection: 'csat_ratings',
  pipeline: [
    {
      $match: {
        timestamp: {
          $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        }
      }
    },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 }
      }
    }
  ]
});
```

---

## Testing Checklist

- [ ] CSAT agent greeting displays correctly
- [ ] Quick reply buttons (Good, Average, Bad) work
- [ ] Rating is captured and stored
- [ ] Acknowledgment message matches rating
- [ ] Feedback prompt displays
- [ ] User can skip feedback
- [ ] User can provide text feedback
- [ ] Feedback is stored in database
- [ ] Thank you message displays
- [ ] Conversation ends properly
- [ ] Transfer from main agent works
- [ ] Analytics dashboard shows data

---

## Example Conversation

### Scenario 1: User Provides Feedback

**CSAT Agent**: "Thank you for using Yellow Bank! We'd love to hear about your experience with our assistant today."

**CSAT Agent**: "How would you rate your chat experience?"  
[Buttons: 😊 Good | 😐 Average | 😞 Bad]

**User**: *[Clicks "😊 Good"]*

**CSAT Agent**: "That's wonderful to hear! 😊"

**CSAT Agent**: "Would you like to share any additional comments or suggestions?"  
[Buttons: Yes, I have feedback | No, skip]

**User**: *[Clicks "Yes, I have feedback"]*

**CSAT Agent**: "Please share your thoughts:"

**User**: "The agent was very helpful and quick!"

**CSAT Agent**: "Thank you for taking the time to share your feedback! Your input helps us serve you better. Have a great day!"

*[Conversation ends]*

---

### Scenario 2: User Skips Feedback

**CSAT Agent**: "Thank you for using Yellow Bank! We'd love to hear about your experience with our assistant today."

**CSAT Agent**: "How would you rate your chat experience?"  
[Buttons: 😊 Good | 😐 Average | 😞 Bad]

**User**: *[Clicks "😐 Average"]*

**CSAT Agent**: "Thank you for your feedback. We're always working to improve."

**CSAT Agent**: "Would you like to share any additional comments or suggestions?"  
[Buttons: Yes, I have feedback | No, skip]

**User**: *[Clicks "No, skip"]*

**CSAT Agent**: "Thank you for taking the time to share your feedback! Your input helps us serve you better. Have a great day!"

*[Conversation ends]*

---

## Customization Options

### 1. Add More Rating Options

Expand from 3 to 5 ratings:
```json
{
  "quickReplies": [
    {"title": "😄 Excellent", "payload": "Excellent"},
    {"title": "😊 Good", "payload": "Good"},
    {"title": "😐 Average", "payload": "Average"},
    {"title": "😕 Below Average", "payload": "Below Average"},
    {"title": "😞 Poor", "payload": "Poor"}
  ]
}
```

### 2. Add Specific Feedback Categories

Ask follow-up questions based on rating:

**If rating === "Bad"**:
```
What could we improve?
[Buttons: Response Time | Accuracy | Helpfulness | Other]
```

### 3. Add NPS Score

Add Net Promoter Score question:
```
On a scale of 0-10, how likely are you to recommend Yellow Bank to a friend?
```

---

## Best Practices

1. ✅ **Keep it Short**: CSAT survey should take < 30 seconds
2. ✅ **Make Feedback Optional**: Don't force users to provide text
3. ✅ **Thank Everyone**: Regardless of rating, always thank users
4. ✅ **Act on Feedback**: Review bad ratings and improve
5. ✅ **Track Trends**: Monitor ratings over time to measure improvement

---

## Troubleshooting

### Issue 1: Transfer Not Working

**Solution**: Verify agent ID is correct in the transfer configuration.

### Issue 2: Ratings Not Storing

**Solution**: Check database permissions and collection names.

### Issue 3: Quick Replies Not Displaying

**Solution**: Verify JSON syntax in quick reply configuration.

---

## Next Steps

1. Create CSAT agent in yellow.ai
2. Configure workflow as specified
3. Set up data storage collections
4. Test transfer from main agent
5. Create analytics dashboard
6. Monitor and analyze feedback

---

**CSAT Agent ID**: `[To be filled after creation]`

**Created By**: Yellow Bank AI Team  
**Version**: 1.0  
**Last Updated**: February 2026
