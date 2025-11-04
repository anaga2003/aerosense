# 🤖 AeroSense AI Chatbot Setup

## Gemini API Configuration

### Step 1: Get Your Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key

### Step 2: Configure Environment Variables
1. Open the `.env` file in the project root
2. Replace `your_gemini_api_key_here` with your actual API key:
   ```
   REACT_APP_GEMINI_API_KEY=AIzaSyC-your-actual-api-key-here
   ```

### Step 3: Restart Development Server
```bash
npm run dev
```

## Chatbot Features

### Aviation-Specific Queries
- ✈️ **Aircraft Status**: "Show me maintenance status for AIR_101"
- 🔧 **Maintenance Planning**: "Which aircraft need A Check this month?"
- ⚠️ **Safety Alerts**: "What are the critical alerts right now?"
- 📊 **Fleet Analytics**: "Compare fuel efficiency across all aircraft"
- 💰 **Cost Analysis**: "Calculate maintenance costs for Q4"

### Example Conversations

**User**: "Which aircraft need immediate attention?"
**AI**: "Based on current data, AIR_102 has an overdue A Check and shows elevated wear rate at 75%. I recommend scheduling maintenance within 48 hours to ensure safety compliance."

**User**: "Show me fuel consumption trends"
**AI**: "Your fleet averages 2,450L per flight. AIR_100 is most efficient at 2,200L, while AIR_102 consumes 15% more fuel, likely due to pending maintenance."

### Technical Details
- **Model**: Google Gemini Pro
- **Context**: Real-time fleet data integration
- **Response Time**: ~2-3 seconds
- **Offline Fallback**: Basic fleet statistics
- **Security**: API key stored in environment variables

### Troubleshooting

**"API Error" Messages**:
1. Check your API key in `.env` file
2. Verify internet connection
3. Ensure API quota isn't exceeded

**"Technical Difficulties" Response**:
- Chatbot will show basic fleet stats as fallback
- Check browser console for detailed error logs

### Cost Considerations
- Gemini Pro: ~$0.0005 per 1K characters
- Average query: ~$0.002
- Monthly usage (100 queries/day): ~$6

## Usage Tips
1. **Be Specific**: "Show A Check schedule for Boeing 737s" vs "Show maintenance"
2. **Ask Follow-ups**: AI remembers context within conversation
3. **Use Aviation Terms**: AI understands industry terminology
4. **Request Analysis**: Ask for insights, not just data retrieval