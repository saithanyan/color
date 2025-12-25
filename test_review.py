import requests
import sys

URL = "http://localhost:8000/review"

def submit_review(prediction_id):
    data = {
        "prediction_id": prediction_id,
        "rating": 5,
        "comment": "Accurate prediction! Good job.",
        "user_id": 1
    }
    
    try:
        response = requests.post(URL, data=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        pred_id = sys.argv[1]
    else:
        # Default to ID 1 if we predicted earlier
        pred_id = 1 
    
    print(f"Submitting review for Prediction ID: {pred_id}")
    submit_review(pred_id)
