
from fastapi.testclient import TestClient
from backend.main import app
from backend.auth import get_current_user, get_current_consultant
import os
import shutil
import warnings

# Suppress Pydantic warnings
warnings.filterwarnings("ignore")

# --- Mocks ---
async def mock_get_current_user():
    return type('User', (), {
        'id': 'test_user_id',
        'email': 'test@hueme.com',
        'username': 'tester',
        'roles': ['CONSULTANT'] 
    })

async def mock_get_current_consultant():
    return type('User', (), {
        'id': 'test_user_id',
        'email': 'test@hueme.com',
        'username': 'tester',
        'roles': ['CONSULTANT']
    })

app.dependency_overrides[get_current_user] = mock_get_current_user
app.dependency_overrides[get_current_consultant] = mock_get_current_consultant

def test_prediction_flow():
    print("\n--- Starting Prediction Flow Test ---")
    
    # 1. Create a dummy image
    os.makedirs("temp_test", exist_ok=True)
    dummy_image_path = os.path.abspath("temp_test/test_img.jpg")
    
    # Create a simple blank image using PIL
    from PIL import Image
    img = Image.new('RGB', (100, 100), color = 'red')
    img.save(dummy_image_path)
    
    with TestClient(app) as client:
        try:
            # 2. Upload Image
            print("Uploading Image...")
            with open(dummy_image_path, "rb") as f:
                response = client.post(
                    "/images/upload",
                    files={"file": ("test_img.jpg", f, "image/jpeg")}
                )
            
            print(f"Upload Status: {response.status_code}")
            print(f"Upload Response: {response.json()}")
            
            if response.status_code != 200:
                print(f"FAILED: Upload failed: {response.text}")
                return

            upload_data = response.json()
            image_id = upload_data.get("image_id")
            saved_file_path = upload_data.get("file_path")
            
            print(f"Got Image ID: {image_id}")
            print(f"Saved File Path: {saved_file_path}")
            
            # Verify file exists where backend says it is
            if saved_file_path and os.path.exists(saved_file_path):
                 print(f"File confirmed to exist at: {saved_file_path}")
            else:
                 print(f"WARNING: File NOT found at: {saved_file_path}")
                 # Try to check relative
                 if os.path.exists(os.path.join(os.getcwd(), saved_file_path)):
                     print(f"But found at relative path: {os.path.join(os.getcwd(), saved_file_path)}")

            # 3. Predict
            print(f"Predicting for Image ID: {image_id}...")
            response = client.post(
                "/predict",
                data={"image_id": image_id}
            )
            
            print(f"Predict Status: {response.status_code}")
            print(f"Predict Response: {response.json()}")
            
            if response.status_code != 200:
                print("FAILED: Prediction failed")
                return

            data = response.json()
            season = data.get("season")
            confidence = data.get("confidence")
            
            print(f"\nVerifying Output:")
            print(f"Season: '{season}' (Type: {type(season)})")
            print(f"Confidence: '{confidence}' (Type: {type(confidence)})")
            
            if season is not None:
                print("SUCCESS: Season returned.")
            else:
                print("FAILED: Missing season.")

        finally:
            if os.path.exists("temp_test"):
                try:
                    shutil.rmtree("temp_test")
                except:
                    pass

if __name__ == '__main__': test_prediction_flow()
