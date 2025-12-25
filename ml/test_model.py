import os
import torch
import torch.nn as nn
import numpy as np
import preprocess
import cv2
import random

# Configuration
MODEL_PATH = "models/model_v1.pth"
IMG_SIZE = (224, 224)

# Re-define model structure (Must match training)
class SimpleCNN(nn.Module):
    def __init__(self, num_classes):
        super(SimpleCNN, self).__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
            
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
            
            nn.Conv2d(64, 64, kernel_size=3, padding=1),
            nn.ReLU(),
            nn.Flatten()
        )
        self.classifier = nn.Sequential(
            nn.Linear(64 * 56 * 56, 64),
            nn.ReLU(),
            nn.Linear(64, num_classes)
        )

    def forward(self, x):
        x = self.features(x)
        x = self.classifier(x)
        return x

def get_classes(data_dir):
    return sorted([d for d in os.listdir(data_dir) if os.path.isdir(os.path.join(data_dir, d))])

def predict_image(model, image_path, classes, device):
    # Use the same preprocessing chain
    img = preprocess.preprocess_image(image_path, IMG_SIZE)
    if img is None:
        return "Error loading image"
    
    # Preprocess returns (H, W, C), PyTorch needs (C, H, W) and Batch dimension
    img = np.transpose(img, (2, 0, 1)) # C, H, W
    img = torch.tensor(img, dtype=torch.float32).unsqueeze(0).to(device) # Add batch dim
    
    with torch.no_grad():
        outputs = model(img)
        probabilities = torch.nn.functional.softmax(outputs, dim=1)
        confidence, predicted = torch.max(probabilities, 1)
        
    predicted_class = classes[predicted.item()]
    conf = confidence.item() * 100
    return predicted_class, conf

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    train_dir = os.path.join(base_dir, "dataset", "train")
    val_dir = os.path.join(base_dir, "dataset", "val")
    model_path = os.path.join(base_dir, MODEL_PATH)
    
    # Device config
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")
    
    # detailed check
    if not os.path.exists(model_path):
        print(f"Model not found at {model_path}")
        exit(1)
        
    classes = get_classes(train_dir)
    num_classes = len(classes)
    print(f"Classes: {classes}")
    
    # Load Model
    model = SimpleCNN(num_classes).to(device)
    model.load_state_dict(torch.load(model_path, map_location=device))
    model.eval()
    print("Model loaded successfully.")
    
    # Pick random samples from validation set
    print("\n--- Running Predictions ---")
    
    # Collect some files
    samples = []
    for cls in classes:
        cls_dir = os.path.join(val_dir, cls)
        files = [os.path.join(cls_dir, f) for f in os.listdir(cls_dir)[:2]] # Take first 2 of each class
        for f in files:
            samples.append((f, cls))
            
    # Shuffle and pick 5
    random.shuffle(samples)
    test_samples = samples[:5]
    
    for img_path, true_label in test_samples:
        pred_label, confidence = predict_image(model, img_path, classes, device)
        status = "✅" if pred_label == true_label else "❌"
        print(f"Image: {os.path.basename(img_path)}")
        print(f"  True: {true_label}")
        print(f"  Pred: {pred_label} ({confidence:.2f}%) {status}")
        print("-" * 30)
