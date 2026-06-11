from typing import List, Dict, Any
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

class TalentMatcher:
    def __init__(self):
        # Using a light model for local semantic comparison
        self.model = SentenceTransformer("all-MiniLM-L6-v2")
        
    def calculate_score(self, resume_data: Dict[str, Any], jd_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculates a compatibility score between a resume and a job description.
        Includes keyword matching and semantic similarity.
        """
        # 1. Skill Matching (Weighted 50%)
        resume_skills = " ".join(resume_data.get("skills", []))
        required_skills = " ".join(jd_data.get("required_skills", []))
        
        # Semantic similarity
        embeddings = self.model.encode([resume_skills, required_skills])
        skill_similarity = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
        
        # 2. Role/Title Matching (Weighted 30%)
        resume_roles = " ".join([exp.get("role", "") for exp in resume_data.get("experience", [])])
        jd_title = jd_data.get("job_title", "")
        
        role_embeddings = self.model.encode([resume_roles, jd_title])
        role_similarity = cosine_similarity([role_embeddings[0]], [role_embeddings[1]])[0][0]
        
        # 3. Overall Profile Match (Weighted 20%)
        # Simple weighted average
        total_score = (skill_similarity * 0.6) + (role_similarity * 0.4)
        
        return {
            "overall_score": round(total_score * 100, 2),
            "skill_match": round(skill_similarity * 100, 2),
            "role_match": round(role_similarity * 100, 2),
            "top_matching_skills": list(set(resume_data.get("skills", [])) & set(jd_data.get("required_skills", [])))
        }

matcher = TalentMatcher()

