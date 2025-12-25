import requests
import sys

URL = "http://localhost:8000/predict"

def predict(image_id):
    data = {"image_id": image_id}
    
    try:
        response = requests.post(URL, data=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        image_id = sys.argv[1]
    else:
        # Default to ID 1 if we uploaded one earlier
        image_id = 1 
    
    print(f"Requesting prediction for Image ID: {image_id}")
    predict(image_id)
