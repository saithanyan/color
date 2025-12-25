import os
import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np
import preprocess
import psycopg2
from datetime import datetime

# Configuration
BATCH_SIZE = 32
EPOCHS = 5
IMG_SIZE = (224, 224)
MODEL_SAVE_PATH = "models/model_v1.pth"

# 1. Define Model (CNN)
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
        
        # Compute input features for linear layer
        # 224 -> 112 -> 56. 64 channels. 56*56*64
        self.classifier = nn.Sequential(
            nn.Linear(64 * 56 * 56, 64),
            nn.ReLU(),
            nn.Linear(64, num_classes)
        )

    def forward(self, x):
        x = self.features(x)
        x = self.classifier(x)
        return x

def get_num_classes(data_dir):
    return len([d for d in os.listdir(data_dir) if os.path.isdir(os.path.join(data_dir, d))])

def save_metadata_to_db():
    try:
        conn = psycopg2.connect(
            host="localhost",
            database="hueme_db",
            user="admin",
            password="password123",
            port="5433"
        )
        cur = conn.cursor()
        
        # Deactivate previous models
        cur.execute("UPDATE model_versions SET is_active = FALSE")
        
        # Insert new model
        cur.execute("""
            INSERT INTO model_versions (version_name, description, file_path, is_active)
            VALUES (%s, %s, %s, %s)
        """, ('v1.0-torch', 'Base CNN Model (PyTorch) trained on initial dataset', f'ml/{MODEL_SAVE_PATH}', True))
        
        conn.commit()
        cur.close()
        conn.close()
        print("Model metadata saved to database.")
    except Exception as e:
        print(f"Error saving to DB: {e}")

if __name__ == "__main__":
    # Device config
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")
    
    base_dir = os.path.dirname(os.path.abspath(__file__))
    train_dir = os.path.join(base_dir, "dataset", "train")
    val_dir = os.path.join(base_dir, "dataset", "val")
    
    num_classes = get_num_classes(train_dir)
    print(f"Found {num_classes} classes.")
    
    model = SimpleCNN(num_classes).to(device)
    
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)
    
    for epoch in range(EPOCHS):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        
        # Train Loop
        # Note: preprocess.data_generator yields (images, labels)
        # images: (B, 224, 224, 3) -> Need (B, 3, 224, 224)
        for i, (images, labels) in enumerate(preprocess.data_generator(train_dir, BATCH_SIZE, IMG_SIZE)):
            # Transpose: NHWC -> NCHW
            images = np.transpose(images, (0, 3, 1, 2))
            
            inputs = torch.tensor(images, dtype=torch.float32).to(device)
            targets = torch.tensor(labels, dtype=torch.long).to(device)
            
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, targets)
            loss.backward()
            optimizer.step()
            
            running_loss += loss.item()
            _, predicted = torch.max(outputs.data, 1)
            total += targets.size(0)
            correct += (predicted == targets).sum().item()
            
            if i % 10 == 0:
                print(f"Epoch [{epoch+1}/{EPOCHS}], Step [{i+1}], Loss: {loss.item():.4f}")
        
        train_acc = 100 * correct / total
        print(f"Epoch [{epoch+1}/{EPOCHS}] Complete. Train Loss: {running_loss:.4f}, Train Acc: {train_acc:.2f}%")
        
        # Validation Loop
        model.eval()
        val_correct = 0
        val_total = 0
        with torch.no_grad():
            for images, labels in preprocess.data_generator(val_dir, BATCH_SIZE, IMG_SIZE):
                images = np.transpose(images, (0, 3, 1, 2))
                inputs = torch.tensor(images, dtype=torch.float32).to(device)
                targets = torch.tensor(labels, dtype=torch.long).to(device)
                
                outputs = model(inputs)
                _, predicted = torch.max(outputs.data, 1)
                val_total += targets.size(0)
                val_correct += (predicted == targets).sum().item()
        
        if val_total > 0:
            val_acc = 100 * val_correct / val_total
            print(f"Validation Acc: {val_acc:.2f}%")
        else:
            print("Validation Acc: N/A (No val data)")

    # Save Model
    torch.save(model.state_dict(), os.path.join(base_dir, MODEL_SAVE_PATH))
    print(f"Model saved to {MODEL_SAVE_PATH}")
    
    save_metadata_to_db()
