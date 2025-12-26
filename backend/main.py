from fastapi import FastAPI

app = FastAPI(title="Hueme 3.0 API", version="1.0.0")

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", "http://127.0.0.1:3000", 
        "http://localhost:3001", "http://127.0.0.1:3001", 
        "http://localhost:5174", "http://127.0.0.1:5174", # Docker Frontend Port
        "http://20.193.131.18:5174" # Keep remote just in case
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Hueme 3.0 Backend is running!"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from database import get_db

from fastapi import Depends, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.staticfiles import StaticFiles
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from sqlalchemy.future import select
from database import get_db, engine
import models as db_models
import shutil
import os
from pathlib import Path
import uuid

# Mount uploads directory to serve images statically
from auth import get_current_user, get_current_consultant, User

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

import torch
import torch.nn as nn
from torchvision import models, transforms
import cv2
import numpy as np
from PIL import Image

# --- ML Model Management ---
class ModelManager:
    def __init__(self):
        self.model = None
        self.model_version_id = None
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        self.classes = ['Bright', 'Cool', 'Deep', 'Light', 'Muted', 'True_Autumn', 'True_Spring', 'True_Summer', 'True_Winter', 'Warm']

    async def load_active_model(self, db_session: AsyncSession):
        stmt = select(db_models.ModelVersion).where(db_models.ModelVersion.is_active == True)
        result = await db_session.execute(stmt)
        active_version = result.scalars().first()
        
        if not active_version:
            print("WARNING: No active model found in database.")
            return

        # If model is already loaded and same version, skip
        if self.model and self.model_version_id == active_version.id:
            return

        print(f"Loading Active Model: {active_version.version_name} from {active_version.file_path}")
        try:
            # Recreate Architecture (ResNet18)
            model = models.resnet18(weights=None)
            num_ftrs = model.fc.in_features
            model.fc = nn.Linear(num_ftrs, len(self.classes))
            
            # Load Weights
            # Map Windows path if needed, assuming relative execution
            model_path = active_version.file_path
            
            # Handles path differences if stored as "ml/models/..."
            if not os.path.exists(model_path):
                 # Fallback check
                 if os.path.exists(f"../{model_path}"): model_path = f"../{model_path}"
                 elif os.path.exists(os.path.basename(model_path)): model_path = os.path.basename(model_path)
            
            model.load_state_dict(torch.load(model_path, map_location=self.device))
            model.to(self.device)
            model.eval()
            
            self.model = model
            self.model_version_id = active_version.id
            print("Model loaded successfully.")
        except Exception as e:
            print(f"Error loading model: {e}")

    def predict(self, image_path, save_path=None):
        if not self.model:
            raise Exception("Model not loaded")

        # True Color Preprocessing
        # 1. Read with OpenCV for True Color logic
        img = cv2.imread(image_path)
        if img is None:
            raise Exception("Could not read image")
        
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Apply True Color (Gray World + LAB) - INLINED from preprocess.py to avoid dependency hell in backend
        # Gray World
        img_f = img.astype(np.float32)
        avg_r = np.max([np.mean(img_f[:, :, 0]), 1e-5])
        avg_g = np.max([np.mean(img_f[:, :, 1]), 1e-5])
        avg_b = np.max([np.mean(img_f[:, :, 2]), 1e-5])
        avg = (avg_r + avg_g + avg_b) / 3
        img_f[:, :, 0] *= avg / avg_r
        img_f[:, :, 1] *= avg / avg_g
        img_f[:, :, 2] *= avg / avg_b
        balanced = np.clip(img_f, 0, 255).astype(np.uint8)
        
        # LAB
        lab = cv2.cvtColor(balanced, cv2.COLOR_RGB2LAB)
        l, a, b = cv2.split(lab)
        l = cv2.equalizeHist(l)
        lab = cv2.merge((l, a, b))
        true_color_img = cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)

        # Face Detection and ROI Crop (Strict Pipeline)
        try:
            gray = cv2.cvtColor(true_color_img, cv2.COLOR_RGB2GRAY)
            face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
            
            # STEP 2: Face Detection Parameters (User Spec)
            faces = face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(80, 80)
            )
            
            if len(faces) > 0:
                # Pick largest face
                faces = sorted(faces, key=lambda x: x[2]*x[3], reverse=True)
                x, y, w, h = faces[0]
                
                # STEP 3: ROI CROPPING PARAMETERS (Face-Based)
                # target: cheeks & central face area
                
                # Top    : y + 0.15h
                # Bottom : y + 0.75h (Height = 0.60h)
                # Left   : x + 0.15w
                # Right  : x + 0.85w (Width = 0.70w)
                
                roi_y = int(y + 0.15 * h)
                roi_h = int(0.60 * h) 
                roi_x = int(x + 0.15 * w)
                roi_w = int(0.70 * w)
                
                # Boundary Safety Check
                if roi_h > 10 and roi_w > 10:
                     true_color_img = true_color_img[roi_y:roi_y+roi_h, roi_x:roi_x+roi_w]
                     print("Face detected. Applied Skin Zone Crop.")
                else:
                    raise Exception("ROI too small")
            else:
                raise Exception("No faces detected")

        except Exception as e:
            # OPTION 2: CENTER-BASED CROPPING (Fallback)
            print(f"Face detection unavailable ({e}). Applying Center Crop (70%).")
            h, w, _ = true_color_img.shape
            crop_h, crop_w = int(0.7 * h), int(0.7 * w)
            
            start_y = (h - crop_h) // 2
            start_x = (w - crop_w) // 2
            
            true_color_img = true_color_img[start_y:start_y+crop_h, start_x:start_x+crop_w]

        # Transform for PyTorch
        pil_img = Image.fromarray(true_color_img)
        
        # Resize to model input size (224x224)
        pil_img = pil_img.resize((224, 224), Image.Resampling.BILINEAR)

        if save_path:
            # Save the exact input image
            pil_img.save(save_path)

        transform = transforms.Compose([
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
        
        input_tensor = transform(pil_img).unsqueeze(0).to(self.device)
        
        with torch.no_grad():
            outputs = self.model(input_tensor)
            probs = torch.nn.functional.softmax(outputs, dim=1)
            conf, predicted = torch.max(probs, 1)
            
        return self.classes[predicted.item()], conf.item()

model_manager = ModelManager()

@app.on_event("startup")
async def startup_event():
    # 1. Create Test User
    async with AsyncSession(engine) as session:
        result = await session.execute(select(db_models.User).where(db_models.User.email == "test@hueme.com"))
        user = result.scalars().first()
        if not user:
            new_user = db_models.User(username="testuser", email="test@hueme.com", password_hash="dummyhash")
            session.add(new_user)
            await session.commit()
            print("Test user created.")
            
        # 2. Load Active Model
        await model_manager.load_active_model(session)

@app.post("/predict")
async def predict_season(
    image_id: int = Form(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        # Fetch Image Record
        stmt = select(db_models.Image).where(db_models.Image.id == image_id)
        result = await db.execute(stmt)
        db_image = result.scalars().first()
        
        # Verify ownership (Optional, good practice)
        # if db_image.user_id != user.id: ... (Need to map Keycloak ID to Local DB ID, skipping for prototype simplicity)
        
        if not db_image:
            raise HTTPException(status_code=404, detail="Image not found")
            
        if not model_manager.model:
            # Try reloading if missing (e.g. server restart)
            await model_manager.load_active_model(db)
            if not model_manager.model:
                raise HTTPException(status_code=500, detail="No active model available")
        
        # Define path for processed image
        base_name = os.path.basename(db_image.file_path)
        name, ext = os.path.splitext(base_name)
        processed_filename = f"{name}_processed{ext}"
        processed_path = os.path.join(UPLOAD_DIR, processed_filename)

        # Run Prediction
        predicted_class, confidence = model_manager.predict(db_image.file_path, save_path=processed_path)
        
        # Save Prediction to DB
        prediction = db_models.Prediction(
            image_id=image_id,
            model_version_id=model_manager.model_version_id,
            prediction_data={"season": predicted_class, "processed_image": processed_filename},
            confidence_score=confidence
        )
        db.add(prediction)
        await db.commit()
        await db.refresh(prediction)
        
        return {
            "status": "success",
            "prediction_id": prediction.id,
            "season": predicted_class,
            "confidence": f"{confidence*100:.2f}%",
            "processed_url": f"/uploads/{processed_filename}"
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"status": "error", "message": str(e)}

@app.post("/images/upload")
async def upload_image(
    file: UploadFile = File(...), 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        # Generate unique filename
        file_extension = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        # Save file to disk
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # For prototype, we map Keycloak User to ID 1 or find/create
        # Ideally, we should sync Keycloak users to local DB.
        # Here we just use ID 1 for simplicity or lookup email
        # Sync Keycloak user to local DB
        stmt = select(db_models.User).where(db_models.User.email == current_user.email)
        res = await db.execute(stmt)
        local_user = res.scalars().first()
        
        if not local_user:
            local_user = db_models.User(
                username=current_user.username or current_user.email.split('@')[0],
                email=current_user.email,
                password_hash="oauth_provider"
            )
            db.add(local_user)
            await db.commit()
            await db.refresh(local_user)
            
        user_id = local_user.id

        # Save metadata to DB
        db_image = db_models.Image(
            user_id=user_id,
            file_path=file_path,
            original_filename=file.filename
        )
        db.add(db_image)
        await db.commit()
        await db.refresh(db_image)
        
        return {
            "status": "success",
            "image_id": db_image.id,
            "filename": unique_filename,
            "file_path": file_path,
            "url": f"/uploads/{unique_filename}"
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.on_event("startup")
async def run_migrations():
    try:
        async with engine.begin() as conn:
            await conn.execute(text("ALTER TABLE reviews ADD COLUMN IF NOT EXISTS correct_season VARCHAR(50)"))
    except Exception as e:
        print(f"Migration warning: {e}")

@app.post("/review")
async def submit_review(
    prediction_id: int = Form(...),
    rating: int = Form(...), # 1-5
    comment: str = Form(None),
    correct_season: str = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_consultant) # Consultant Only
):
    try:
        # Check if prediction exists
        stmt = select(db_models.Prediction).where(db_models.Prediction.id == prediction_id)
        result = await db.execute(stmt)
        prediction = result.scalars().first()
        
        if not prediction:
            raise HTTPException(status_code=404, detail="Prediction not found")
        
        # Sync Keycloak user to local DB
        stmt = select(db_models.User).where(db_models.User.email == current_user.email)
        res = await db.execute(stmt)
        local_user = res.scalars().first()
        
        if not local_user:
            local_user = db_models.User(
                username=current_user.username or current_user.email.split('@')[0],
                email=current_user.email,
                password_hash="oauth_provider"
            )
            db.add(local_user)
            await db.commit()
            await db.refresh(local_user)
            
        user_id = local_user.id

        review = db_models.Review(
            prediction_id=prediction_id,
            user_id=user_id,
            rating=rating,
            comment=comment,
            correct_season=correct_season
        )
        db.add(review)
        await db.commit()
        await db.refresh(review)
        
        return {
            "status": "success",
            "review_id": review.id
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}

import subprocess

def run_training_script():
    try:
        print("Starting Background Training...")
        # Run the training script via subprocess
        # We use a separate process to avoid blocking the async event loop and to manage GPU resources cleanly
        # We can pass an argument to tell it to mark the new model as INACTIVE by default if we want safety
        # Current script marks ACTIVE. We might want to update script logic later, but for now just running it.
        subprocess.run(["python", "ml/train_resnet.py"], check=True)
        print("Background Training Completed.")
    except Exception as e:
        print(f"Training Failed: {e}")

@app.post("/train")
async def trigger_training(
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_consultant) # Consultant Only
):
    # Trigger training in background
    background_tasks.add_task(run_training_script)
    return {"status": "success", "message": "Training started in background"}

@app.get("/models")
async def list_models(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_consultant) # Consultant Only
):
    result = await db.execute(select(db_models.ModelVersion).order_by(db_models.ModelVersion.created_at.desc()))
    models_list = result.scalars().all()
    return {"status": "success", "models": models_list}

@app.post("/models/activate")
async def activate_model(
    model_version_id: int = Form(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_consultant) # Consultant Only
):
    try:
        # 1. Deactivate all models
        # Note: In async sqlalchemy we should select then update, or use an update statement
        # Using explicit loop for simplicity/safety in this context or UPDATE statement
        await db.execute(
            text("UPDATE model_versions SET is_active = false WHERE is_active = true")
        )
        
        # 2. Activate target model
        stmt = select(db_models.ModelVersion).where(db_models.ModelVersion.id == model_version_id)
        result = await db.execute(stmt)
        target_model = result.scalars().first()
        
        if not target_model:
            await db.rollback()
            raise HTTPException(status_code=404, detail="Model version not found")
            
        target_model.is_active = True
        await db.commit()
        
        # 3. Reload in memory model
        await model_manager.load_active_model(db)
        
        return {"status": "success", "message": f"Model {target_model.version_name} activated"}
    except Exception as e:
        await db.rollback()
        return {"status": "error", "message": str(e)}

@app.post("/models/invalidate")
async def invalidate_model( # Effectively delete or mark as bad. For now, just ensuring it's not active.
    model_version_id: int = Form(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_consultant) # Consultant Only
):
    try:
        stmt = select(db_models.ModelVersion).where(db_models.ModelVersion.id == model_version_id)
        result = await db.execute(stmt)
        target_model = result.scalars().first()
        
        if not target_model:
             raise HTTPException(status_code=404, detail="Model version not found")

        # If it was active, we must warn or fail. For now, we just deactivate it.
        target_model.is_active = False
        target_model.description = (target_model.description or "") + " [INVALIDATED]"
        
        await db.commit()
        
        # Reload manager (will likely find no model or fallback if logic allows, current logic just clears active)
        # But if we invalidated the CURRENT one, we should clear memory
        if model_manager.model_version_id == model_version_id:
             model_manager.model = None
             model_manager.model_version_id = None
             print("Active model invalidated. Predictions will fail until new model activated.")

        return {"status": "success", "message": f"Model {target_model.version_name} invalidated"}
    except Exception as e:
         return {"status": "error", "message": str(e)}

@app.get("/predictions")
async def list_model_predictions(
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_consultant) # Consultant Only
):
    try:
        stmt = select(db_models.Prediction).order_by(db_models.Prediction.created_at.desc()).limit(limit)
        result = await db.execute(stmt)
        predictions = result.scalars().all()
        # In a real app we would join with Image table to get URLs, for now returning raw prediction
        return {"status": "success", "predictions": predictions}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/db-test")
async def test_db_connection(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(text("SELECT 1"))
        return {"status": "success", "result": result.scalar()}
    except Exception as e:
        return {"status": "error", "message": str(e)}

from fastapi.responses import FileResponse
@app.get("/images/{image_id}")
async def get_image_file(image_id: int, db: AsyncSession = Depends(get_db)):
    stmt = select(db_models.Image).where(db_models.Image.id == image_id)
    result = await db.execute(stmt)
    image = result.scalars().first()
    
    if not image or not os.path.exists(image.file_path):
        raise HTTPException(status_code=404, detail="Image not found")
        
    return FileResponse(image.file_path)

@app.get("/predictions/me")
async def list_my_predictions(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        # 1. Sync/Find User in Local DB
        stmt = select(db_models.User).where(db_models.User.email == current_user.email)
        res = await db.execute(stmt)
        local_user = res.scalars().first()
        
        if not local_user:
             # If user never uploaded/interacted, they have no history
             return {"status": "success", "predictions": []}
             
        # 2. Fetch Predictions for User's Images
        # Join Prediction -> Image -> User
        stmt = (
            select(db_models.Prediction)
            .join(db_models.Image)
            .where(db_models.Image.user_id == local_user.id)
            .order_by(db_models.Prediction.created_at.desc())
        )
        result = await db.execute(stmt)
        predictions = result.scalars().all()
        
        return {"status": "success", "predictions": predictions}
    except Exception as e:
        return {"status": "error", "message": str(e)}
