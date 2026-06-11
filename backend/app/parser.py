import os
import pdfplumber
from typing import Dict, Any, List
import json
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv

load_dotenv()

class TalentParser:
    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(model="gemini-1.5-flash", temperature=0)
        
    def extract_text_from_pdf(self, pdf_path: str) -> str:
        text = ""
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
        return text

    def parse_resume(self, text: str) -> Dict[str, Any]:
        prompt = ChatPromptTemplate.from_template("""
        You are an expert HR Talent Acquisition Agent. 
        Extract the following information from the resume text and return it as a JSON object:
        - name
        - contact_info (email, phone, linkedin)
        - summary
        - skills (list of technical and soft skills)
        - experience (list of objects with company, role, duration, and key responsibilities)
        - education (list of objects with institution, degree, year)
        - projects (list of notable projects)
        - certification (list)
        
        Resume Text:
        {resume_text}
        
        Return ONLY valid JSON.
        """)
        
        chain = prompt | self.llm
        response = chain.invoke({"resume_text": text})
        
        # Strip markdown code blocks if present
        clean_content = response.content.replace("```json", "").replace("```", "").strip()
        return json.loads(clean_content)

    def parse_job_description(self, text: str) -> Dict[str, Any]:
        prompt = ChatPromptTemplate.from_template("""
        Analyze the following Job Description and extract key requirements as a JSON object:
        - job_title
        - required_skills (list)
        - preferred_skills (list)
        - minimum_experience (years/description)
        - education_requirement
        - key_responsibilities (list)
        
        Job Description Text:
        {jd_text}
        
        Return ONLY valid JSON.
        """)
        
        chain = prompt | self.llm
        response = chain.invoke({"jd_text": text})
        
        clean_content = response.content.replace("```json", "").replace("```", "").strip()
        return json.loads(clean_content)

parser = TalentParser()

