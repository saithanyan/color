import requests
import os

URL = "http://localhost:8000/images/upload"
IMAGE_PATH = "ml/dataset/train/Bright/Bright-!-0.jpg"

def upload_image():
    if not os.path.exists(IMAGE_PATH):
        print(f"File not found: {IMAGE_PATH}")
        return

    with open(IMAGE_PATH, "rb") as f:
        files = {"file": f}
        data = {"user_id": 1}
        
        try:
            response = requests.post(URL, files=files, data=data)
            print(f"Status Code: {response.status_code}")
            print(f"Response: {response.json()}")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    upload_image()
