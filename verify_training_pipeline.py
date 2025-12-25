import time
import requests
from fastapi.testclient import TestClient
from backend.main import app
from backend.auth import get_current_user, User
from unittest.mock import patch, MagicMock
import subprocess

# --- Mock Authentication ---
async def mock_consultant_user():
    return User(id="consultant_id", username="consultant", email="consultant@hueme.com", roles=["CONSULTANT", "USER"])

app.dependency_overrides[get_current_user] = mock_consultant_user

# --- Verification Script ---
def verify_training_endpoint():
    print("===========================================")
    print("   HueMe 3.0 Training Pipeline Verification")
    print("===========================================")
    
    # We need to mock subprocess.run so we don't actually trigger a heavy GPU training session
    # just to verify the 'pipeline wiring'. 
    # If the user wants to actually Run training, they can call the endpoint directly, 
    # but for automated verification, we want to ensure the endpoint *attempts* to call the script.
    
    # However, since the endpoint uses BackgroundTasks, capturing the side effect requires a bit of care.
    # The subprocess.run call happens *after* the response is returned.
    
    # We will patch `backend.main.subprocess.run` to intercept the call.
    
    with patch("backend.main.subprocess.run") as mock_subprocess:
        with TestClient(app) as client:
            print("[1/3] Backend initialized. Authenticated as Consultant.")
            
            # 1. Trigger Training
            print("      Triggering POST /train ...")
            response = client.post("/train")
            
            if response.status_code == 200:
                print(f"[PASS] Endpoint responded with 200 OK.")
                print(f"       Response: {response.json()}")
            else:
                print(f"[FAIL] Endpoint error: {response.status_code}")
                print(f"       {response.text}")
                return

            # 2. Verify Background Task Execution
            # In TestClient/Starlette, background tasks are executed immediately after the response is sent 
            # if we are using TestClient.
            
            # Check if subprocess was called
            if mock_subprocess.called:
                args, kwargs = mock_subprocess.call_args
                cmd = args[0]
                print(f"[PASS] Background Task Executed.")
                print(f"       Command intercepted: {' '.join(cmd)}")
                
                if "ml/train_resnet.py" in cmd:
                     print("[SUCCESS] Training pipeline is correctly wired to 'ml/train_resnet.py'")
                else:
                     print("[FAIL] Wrong script called.")
            else:
                print("[FAIL] Background task did not execute subprocess.")

            # 3. Verify Database Save Logic (Static Check)
            # We can't verify the DB save unless we actually run the script, 
            # but we can verify the script exists.
            import os
            if os.path.exists("ml/train_resnet.py"):
                 print("[PASS] Training script 'ml/train_resnet.py' exists.")
            else:
                 print("[FAIL] Training script missing.")

if __name__ == "__main__":
    verify_training_endpoint()
