import os
import tempfile
from typing import Optional
from fastapi import UploadFile, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.resume import Resume
from ai_agents.resume_analyzer import ResumeAnalyzer

class ResumeService:
    def __init__(self):
        self.analyzer = ResumeAnalyzer()
        self.upload_dir = "uploads/resumes"
        os.makedirs(self.upload_dir, exist_ok=True)
    
    async def extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file."""
        try:
            with open(file_path, 'rb') as file:
                reader = PdfReader(file)
                text = ""
                for page in reader.pages:
                    text += page.extract_text()
                return text
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error reading PDF: {str(e)}")
    
    async def extract_text_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file."""
        try:
            doc = Document(file_path)
            text = ""
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
            return text
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error reading DOCX: {str(e)}")
    
    async def extract_text(self, file_path: str, file_extension: str) -> str:
        """Extract text based on file type."""
        if file_extension.lower() == '.pdf':
            return await self.extract_text_from_pdf(file_path)
        elif file_extension.lower() in ['.docx', '.doc']:
            return await self.extract_text_from_docx(file_path)
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload PDF or DOCX files.")
    
    async def save_uploaded_file(self, file: UploadFile, user_id: int) -> tuple[str, str]:
        """Save uploaded file and return file path and filename."""
        # Generate unique filename
        file_extension = os.path.splitext(file.filename)[1]
        safe_filename = f"user_{user_id}_{file.filename}"
        file_path = os.path.join(self.upload_dir, safe_filename)
        
        # Save file
        try:
            with open(file_path, "wb") as buffer:
                content = await file.read()
                buffer.write(content)
            return file_path, safe_filename
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error saving file: {str(e)}")
    
    async def process_resume(self, file: UploadFile, user_id: int, db: Session) -> Resume:
        """Process uploaded resume and save to database."""
        # Validate file type
        file_extension = os.path.splitext(file.filename)[1].lower()
        if file_extension not in ['.pdf', '.docx', '.doc']:
            raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")
        
        # Save file
        file_path, filename = await self.save_uploaded_file(file, user_id)
        
        # Extract text
        extracted_text = await self.extract_text(file_path, file_extension)
        
        # Analyze resume
        analysis_result = self.analyzer.analyze_resume(extracted_text)
        
        # Save to database
        db_resume = Resume(
            user_id=user_id,
            filename=filename,
            file_path=file_path,
            extracted_text=extracted_text,
            analysis_result=analysis_result.dict(),
            score=analysis_result.score
        )
        
        db.add(db_resume)
        db.commit()
        db.refresh(db_resume)
        
        return db_resume
    
    def get_user_resumes(self, user_id: int, db: Session) -> list[Resume]:
        """Get all resumes for a user."""
        return db.query(Resume).filter(Resume.user_id == user_id).all()
    
    def get_resume_by_id(self, resume_id: int, user_id: int, db: Session) -> Optional[Resume]:
        """Get a specific resume by ID."""
        return db.query(Resume).filter(
            Resume.id == resume_id,
            Resume.user_id == user_id
        ).first()
