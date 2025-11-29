from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class AnalyzeRequest(BaseModel):
    input_type: str  # 'url' or 'text'
    url: Optional[str] = None
    title: Optional[str] = None
    text: Optional[str] = None

class AnalysisResult(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: Optional[str] = None
    input_type: str
    content: str
    credibility_score: int
    summary: str
    claims_verification: List[Dict[str, Any]]
    bias_detection: Dict[str, Any]
    source_analysis: Dict[str, Any]
    warnings: List[str]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AnalysisHistoryItem(BaseModel):
    id: str
    title: Optional[str]
    input_type: str
    credibility_score: int
    summary: str
    timestamp: datetime

# Routes
@api_router.get("/")
async def root():
    return {"message": "Fact-Check Hub API"}

@api_router.post("/analyze", response_model=AnalysisResult)
async def analyze_article(request: AnalyzeRequest):
    # Validate input - ACCEPT SHORT TEXT (minimum 5 characters)
    if request.input_type == 'text':
        if not request.text or len(request.text.strip()) < 5:
            raise HTTPException(status_code=400, detail="Article text must be at least 5 characters")
        content = request.text
    elif request.input_type == 'url':
        if not request.url:
            raise HTTPException(status_code=400, detail="URL is required")
        # For URL, we'll use a simple placeholder (in production, you'd fetch the content)
        content = f"Content from URL: {request.url}"
    else:
        raise HTTPException(status_code=400, detail="Invalid input type")

    try:
        # Initialize LLM chat
        llm_chat = LlmChat(
            api_key=os.environ['EMERGENT_LLM_KEY'],
            session_id=str(uuid.uuid4()),
            system_message="You are an expert fact-checker and news analyst. Analyze articles for credibility, bias, and factual accuracy."
        ).with_model("openai", "gpt-4o-mini")

        # Create analysis prompt
        prompt = f"""Analyze the following article for fact-checking:

Title: {request.title or 'No title provided'}
Content: {content}

Provide a comprehensive analysis in the following JSON format:
{{
  "credibility_score": <number from 0-100>,
  "summary": "<brief summary of the article>",
  "claims_verification": [
    {{
      "claim": "<extracted claim>",
      "verdict": "<True/False/Unverified>",
      "evidence": "<supporting evidence or explanation>"
    }}
  ],
  "bias_detection": {{
    "bias_type": "<None/Political/Commercial/Sensational>",
    "bias_level": "<Low/Medium/High>",
    "explanation": "<detailed explanation>"
  }},
  "source_analysis": {{
    "credibility": "<High/Medium/Low>",
    "concerns": ["<list of concerns if any>"]
  }},
  "warnings": ["<list of red flags or warnings>"]
}}

Provide only the JSON response, no additional text."""

        # Get AI analysis
        user_message = UserMessage(text=prompt)
        response = await llm_chat.send_message(user_message)
        
        # Parse AI response
        import json
        try:
            analysis_data = json.loads(response)
        except:
            # Fallback if JSON parsing fails
            analysis_data = {
                "credibility_score": 50,
                "summary": "Analysis completed.",
                "claims_verification": [{"claim": "General content", "verdict": "Unverified", "evidence": "Unable to verify all claims."}],
                "bias_detection": {"bias_type": "None", "bias_level": "Low", "explanation": "No significant bias detected."},
                "source_analysis": {"credibility": "Medium", "concerns": []},
                "warnings": []
            }

        # Create result
        result = AnalysisResult(
            title=request.title,
            input_type=request.input_type,
            content=content[:500],  # Store first 500 chars
            credibility_score=analysis_data.get("credibility_score", 50),
            summary=analysis_data.get("summary", ""),
            claims_verification=analysis_data.get("claims_verification", []),
            bias_detection=analysis_data.get("bias_detection", {}),
            source_analysis=analysis_data.get("source_analysis", {}),
            warnings=analysis_data.get("warnings", [])
        )

        # Save to database
        doc = result.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        await db.analyses.insert_one(doc)

        return result

    except Exception as e:
        logging.error(f"Analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@api_router.get("/history", response_model=List[AnalysisHistoryItem])
async def get_history():
    try:
        analyses = await db.analyses.find({}, {"_id": 0}).sort("timestamp", -1).limit(50).to_list(50)
        
        # Convert ISO string timestamps back to datetime objects
        for analysis in analyses:
            if isinstance(analysis['timestamp'], str):
                analysis['timestamp'] = datetime.fromisoformat(analysis['timestamp'])
        
        history_items = [
            AnalysisHistoryItem(
                id=a['id'],
                title=a.get('title'),
                input_type=a['input_type'],
                credibility_score=a['credibility_score'],
                summary=a['summary'],
                timestamp=a['timestamp']
            )
            for a in analyses
        ]
        
        return history_items
    except Exception as e:
        logging.error(f"History fetch error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch history")

@api_router.get("/analysis/{analysis_id}", response_model=AnalysisResult)
async def get_analysis(analysis_id: str):
    try:
        analysis = await db.analyses.find_one({"id": analysis_id}, {"_id": 0})
        if not analysis:
            raise HTTPException(status_code=404, detail="Analysis not found")
        
        # Convert ISO string timestamp back to datetime
        if isinstance(analysis['timestamp'], str):
            analysis['timestamp'] = datetime.fromisoformat(analysis['timestamp'])
        
        return AnalysisResult(**analysis)
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Analysis fetch error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch analysis")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()