import os
import sys
import numpy as np
import cv2
from fastapi.testclient import TestClient
from backend.main import app
from backend.auth import get_current_user, User

# --- Mock Authentication ---
# We override the actual Keycloak dependency to bypass login requirements for this standalone test.
async def mock_get_current_user():
    # Return a dummy user with full roles
    return User(id="test_user_id", username="pipeline_tester", email="test@hueme.com", roles=["CONSULTANT", "USER"])

app.dependency_overrides[get_current_user] = mock_get_current_user

# --- Helper Functions ---
def create_dummy_image(filename):
    """Creates a simple 200x200 image for testing."""
    # Create a solid color image (Soft/Cool colors to trigger detection hopefully)
    img = np.zeros((300, 300, 3), dtype=np.uint8)
    img[:] = [200, 150, 150] # BGR
    
    # Draw a circle to look slightly interesting (simulates a 'face' abstractly for simple resizing tests)
    cv2.circle(img, (150, 150), 50, (100, 100, 255), -1)
    
    cv2.imwrite(filename, img)
    return filename

def run_verification():
    print("===========================================")
    print("   HueMe 3.0 ML Pipeline Verification      ")
    print("===========================================")
    
    img_filename = "temp_test_image.jpg"
    create_dummy_image(img_filename)
    print(f"[1/4] Created dummy test image: {img_filename}")

    # Using TestClient as a context manager triggers @app.on_event("startup")
    # This is CRITICAL for loading the ML model into memory.
    with TestClient(app) as client:
        print("[2/4] Backend initialized (Startup events run)")
        
        # Step A: Upload
        print("      Attempting Image Upload...")
        with open(img_filename, "rb") as f:
            response = client.post("/images/upload", files={"file": f})
        
        if response.status_code != 200:
            print(f"[FAIL] Upload Failed! Status: {response.status_code}")
            print(f"       Response: {response.text}")
            return
            
        data = response.json()
        image_id = data.get("image_id")
        print(f"[PASS] Upload Successful. Image ID: {image_id}")
        
        # Step B: Predict
        print(f"      Requesting Prediction for Image ID {image_id}...")
        pred_response = client.post("/predict", data={"image_id": image_id})
        
        if pred_response.status_code == 200:
            pred_data = pred_response.json()
            print("[PASS] Prediction Successful!")
            print(f"       -----------------------------")
            print(f"       Result: {pred_data.get('season')}")
            print(f"       Confidence: {pred_data.get('confidence')}")
            print(f"       Processed Img: {pred_data.get('processed_url')}")
            print(f"       -----------------------------")
            print("[SUCCESS] ML Pipeline is FULLY OPERATIONAL.")
        else:
            print(f"[FAIL] Prediction Failed! Status: {pred_response.status_code}")
            print(f"       Response: {pred_response.text}")
            if "No active model" in pred_response.text:
                print("\n[TIP] It looks like no Model Version is marked as 'active' in the database.")
                print("      Please go to the Consultant Dashboard > Models and activate a model.")

    # Cleanup
    if os.path.exists(img_filename):
        os.remove(img_filename)
        print("[4/4] Cleaned up temporary files.")

if __name__ == "__main__":
    run_verification()
