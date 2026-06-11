from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
import os
from .parser import parser
from .matcher import matcher
from pydantic import BaseModel

app = FastAPI(title="HireLogic AI Agent API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for demo purposes (should be replaced with DB later)
PROJECT_DATA = {
    "resumes": [],
    "jobs": [],
    "matches": []
}

DATA_DIR = "E:/Projects/santhosh projects/HIRE LOGIC  an app for hrs/data"

@app.get("/")
def read_root():
    return {"status": "ok", "message": "HireLogic Backend is running"}

@app.post("/api/process-all")
async def process_all_files():
    """Scan the data folders, parse everything, and calculate matches."""
    try:
        # 1. Parse Job Descriptions
        jd_files = os.listdir(os.path.join(DATA_DIR, "jobs"))
        parsed_jds = []
        for file in jd_files:
            if file.endswith(".pdf"):
                text = parser.extract_text_from_pdf(os.path.join(DATA_DIR, "jobs", file))
                data = parser.parse_job_description(text)
                data["filename"] = file
                parsed_jds.append(data)
        
        # 2. Parse Resumes
        resume_files = os.listdir(os.path.join(DATA_DIR, "resumes"))
        parsed_resumes = []
        for file in resume_files:
            if file.endswith(".pdf"):
                text = parser.extract_text_from_pdf(os.path.join(DATA_DIR, "resumes", file))
                data = parser.parse_resume(text)
                data["filename"] = file
                parsed_resumes.append(data)
        
        # 3. Calculate Matches (against the first JD for now)
        matches = []
        if parsed_jds and parsed_resumes:
            target_jd = parsed_jds[0]
            for res in parsed_resumes:
                scores = matcher.calculate_score(res, target_jd)
                matches.append({
                    "candidate_name": res.get("name", "Unknown"),
                    "filename": res.get("filename"),
                    "scores": scores,
                    "summary": res.get("summary", ""),
                    "parsed_data": res
                })
        
        # Sort matches by overall score
        matches.sort(key=lambda x: x["scores"]["overall_score"], reverse=True)
        
        PROJECT_DATA["jobs"] = parsed_jds
        PROJECT_DATA["resumes"] = parsed_resumes
        PROJECT_DATA["matches"] = matches
        
        return {
            "status": "success",
            "message": f"Processed {len(parsed_resumes)} resumes against {len(parsed_jds)} JDs.",
            "match_count": len(matches)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/matches")
def get_matches():
    return PROJECT_DATA["matches"]

@app.get("/api/dashboard-stats")
def get_stats():
    return {
        "total_resumes": len(PROJECT_DATA["resumes"]),
        "total_jds": len(PROJECT_DATA["jobs"]),
        "top_match_score": PROJECT_DATA["matches"][0]["scores"]["overall_score"] if PROJECT_DATA["matches"] else 0
    }

