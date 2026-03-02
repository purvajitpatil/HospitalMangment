from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import logging
import json

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="HMS AI Microservice", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI models
try:
    summarizer = pipeline("summarization", model="facebook/bart-large-cnn")
    logger.info("Summarization model loaded successfully")
except Exception as e:
    logger.error(f"Failed to load summarization model: {e}")
    summarizer = None

# Data models
class ChatMessage(BaseModel):
    message: str

class SummarizeRequest(BaseModel):
    text: str

class AppointmentSuggestionRequest(BaseModel):
    patient_id: int
    preferred_specialization: str = None
    preferred_time: str = None
    urgency: str = "normal"  # low, normal, high, emergency

# Mock data for demonstration
DOCTORS_DATA = [
    {"id": 1, "name": "Dr. Soham Patil", "specialization": "Cardiology", "availability": "morning"},
    {"id": 2, "name": "Dr. vijay kadam", "specialization": "Neurology", "availability": "afternoon"},
    {"id": 3, "name": "Dr. Rohan Singh", "specialization": "Pediatrics", "availability": "morning"},
    {"id": 4, "name": "Dr. Mayuri Mhatre", "specialization": "Orthopedics", "availability": "evening"},
    {"id": 5, "name": "Dr. Priya Patil", "specialization": "Dermatology", "availability": "afternoon"}
]

FAQ_RESPONSES = {
    "appointment": "To book an appointment, go to the Appointments section and click 'Book New Appointment'. Select your preferred doctor and available time slot.",
    "payment": "You can view and pay your bills in the Bills section. We accept credit cards, debit cards, and online banking.",
    "medical records": "Your medical records are available in the Medical Records section. You can view your history and download reports there.",
    "contact": "You can reach us at: Phone: +1234567890, Email: info@hospital.com, Address: 123 Hospital Street, Medical City",
    "doctors": "You can view all available doctors in the Doctors section. Filter by specialization to find the right doctor for your needs.",
    "emergency": "For emergencies, please call 911 immediately or visit our Emergency Department. For non-emergencies, you can book an appointment online.",
    "hours": "Our hospital is open 24/7. Regular clinic hours are Monday-Friday 8AM-6PM, Saturday 9AM-4PM. Emergency services are available 24/7.",
    "insurance": "We accept most major insurance plans. Please bring your insurance card to your appointment. You can verify coverage by calling your insurance provider."
}

@app.get("/")
async def root():
    return {"message": "HMS AI Microservice is running", "version": "1.0.0"}

@app.post("/chat")
async def chat_with_bot(request: ChatMessage):
    """
    AI-powered chatbot for answering common hospital-related questions
    """
    try:
        message = request.message.lower().strip()
        
        # Check for specific keywords and return appropriate responses
        for keyword, response in FAQ_RESPONSES.items():
            if keyword in message:
                return {
                    "response": response,
                    "confidence": 0.95,
                    "type": "faq"
                }
        
        # Handle greetings
        if any(greeting in message for greeting in ["hello", "hi", "hey", "good morning", "good afternoon"]):
            return {
                "response": "Hello! I'm your HMS AI Assistant. How can I help you with your healthcare needs today?",
                "confidence": 0.9,
                "type": "greeting"
            }
        
        # Handle thanks
        if any(thanks in message for thanks in ["thank", "thanks"]):
            return {
                "response": "You're welcome! Is there anything else I can help you with today?",
                "confidence": 0.9,
                "type": "gratitude"
            }
        
        # Default response with suggestions
        return {
            "response": "I can help you with information about appointments, payments, medical records, doctors, emergency services, hospital hours, and insurance. What would you like to know?",
            "confidence": 0.7,
            "type": "default",
            "suggestions": ["Book appointment", "Payment info", "Doctor availability", "Emergency contact"]
        }
        
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@app.post("/summarize")
async def summarize_report(request: SummarizeRequest):
    """
    AI-powered medical report summarization
    """
    try:
        if not summarizer:
            # Fallback to rule-based summarization if model is not available
            sentences = request.text.split('. ')
            if len(sentences) <= 3:
                summary = request.text
            else:
                # Take first sentence, middle sentence, and last sentence
                summary = f"{sentences[0]}. {sentences[len(sentences)//2]}. {sentences[-1]}"
            
            return {
                "original_length": len(request.text),
                "summary": summary,
                "summary_length": len(summary),
                "method": "rule_based"
            }
        
        # Use AI model for summarization
        if len(request.text) < 50:
            return {
                "original_length": len(request.text),
                "summary": request.text,
                "summary_length": len(request.text),
                "method": "no_summary_needed"
            }
        
        # Generate summary using AI model
        summary_result = summarizer(request.text, max_length=150, min_length=30, do_sample=False)
        summary = summary_result[0]['summary_text']
        
        return {
            "original_length": len(request.text),
            "summary": summary,
            "summary_length": len(summary),
            "method": "ai_model"
        }
        
    except Exception as e:
        logger.error(f"Error in summarize endpoint: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate summary")

@app.post("/suggest-appointments")
async def suggest_appointments(request: AppointmentSuggestionRequest):
    """
    AI-powered smart appointment scheduling suggestions
    """
    try:
        suggestions = []
        
        # Filter doctors by specialization if specified
        available_doctors = DOCTORS_DATA
        if request.preferred_specialization:
            available_doctors = [
                doc for doc in DOCTORS_DATA 
                if request.preferred_specialization.lower() in doc["specialization"].lower()
            ]
        
        # Generate time slots for the next 7 days
        current_date = datetime.now()
        
        for doctor in available_doctors[:3]:  # Limit to top 3 suggestions
            for day_offset in range(1, 8):  # Next 7 days
                appointment_date = current_date + timedelta(days=day_offset)
                
                # Skip weekends for regular appointments
                if appointment_date.weekday() >= 5 and request.urgency == "normal":
                    continue
                
                # Generate time slots based on doctor availability
                if doctor["availability"] == "morning":
                    time_slots = ["09:00", "10:00", "11:00"]
                elif doctor["availability"] == "afternoon":
                    time_slots = ["14:00", "15:00", "16:00"]
                else:  # evening
                    time_slots = ["17:00", "18:00", "19:00"]
                
                for time_slot in time_slots:
                    appointment_datetime = f"{appointment_date.strftime('%Y-%m-%d')} {time_slot}"
                    
                    # Calculate priority score based on urgency and availability
                    priority_score = 1.0
                    if request.urgency == "high":
                        priority_score += 0.5
                    elif request.urgency == "emergency":
                        priority_score += 1.0
                    
                    if day_offset <= 2:  # Sooner appointments get higher priority
                        priority_score += 0.3
                    
                    suggestions.append({
                        "doctor_id": doctor["id"],
                        "doctor_name": doctor["name"],
                        "specialization": doctor["specialization"],
                        "appointment_datetime": appointment_datetime,
                        "priority_score": priority_score,
                        "availability_confidence": 0.85
                    })
        
        # Sort by priority score and return top 10
        suggestions.sort(key=lambda x: x["priority_score"], reverse=True)
        
        return {
            "suggestions": suggestions[:10],
            "total_suggestions": len(suggestions),
            "criteria_used": {
                "specialization": request.preferred_specialization,
                "urgency": request.urgency,
                "preferred_time": request.preferred_time
            }
        }
        
    except Exception as e:
        logger.error(f"Error in suggest-appointments endpoint: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate appointment suggestions")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "models_loaded": {
            "summarizer": summarizer is not None
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)