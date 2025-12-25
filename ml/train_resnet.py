import os
import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import models, transforms
from torch.utils.data import Dataset, DataLoader
from PIL import Image
import psycopg2
from datetime import datetime

# Configuration
BATCH_SIZE = 32
EPOCHS = 30  # Increased epochs for 90%+ target
IMG_SIZE = (224, 224)
# Generate timestamp for unique versioning
timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
MODEL_FILENAME = f"model_resnet18_{timestamp}.pth"
MODEL_SAVE_PATH = os.path.join("models", MODEL_FILENAME)

# 1. Custom Dataset Class (Better than raw generator for PyTorch)
class SeasonDataset(Dataset):
    def __init__(self, root_dir, transform=None):
        self.root_dir = root_dir
        self.transform = transform
        self.classes = sorted([d for d in os.listdir(root_dir) if os.path.isdir(os.path.join(root_dir, d))])
        self.class_to_idx = {cls_name: i for i, cls_name in enumerate(self.classes)}
        self.samples = []
        
        for cls_name in self.classes:
            cls_dir = os.path.join(root_dir, cls_name)
            for f in os.listdir(cls_dir):
                if f.lower().endswith(('.png', '.jpg', '.jpeg')):
                    self.samples.append((os.path.join(cls_dir, f), self.class_to_idx[cls_name]))

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        img_path, label = self.samples[idx]
        image = Image.open(img_path).convert('RGB') # Load as PIL
        
        if self.transform:
            image = self.transform(image)
            
        return image, label

def get_transforms(is_train=True):
    if is_train:
        return transforms.Compose([
            transforms.Resize(IMG_SIZE),
            transforms.RandomHorizontalFlip(),
            transforms.RandomRotation(10),
            transforms.ColorJitter(brightness=0.1, contrast=0.1, saturation=0.1, hue=0.1),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]) # ImageNet stats
        ])
    else:
        return transforms.Compose([
            transforms.Resize(IMG_SIZE),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

def save_metadata_to_db(acc):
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
        
        version_name = f"v2.0-resnet18-{timestamp}"
        
        # Insert new model
        cur.execute("""
            INSERT INTO model_versions (version_name, description, file_path, is_active)
            VALUES (%s, %s, %s, %s)
        """, (version_name, f'ResNet18 Transfer Learning (Acc: {acc:.2f}%)', f'ml/{MODEL_SAVE_PATH}', True))
        
        conn.commit()
        cur.close()
        conn.close()
        print(f"Model metadata saved to database: {version_name}")
    except Exception as e:
        print(f"Error saving to DB: {e}")

if __name__ == "__main__":
    # Device config
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")
    
    base_dir = os.path.dirname(os.path.abspath(__file__))
    train_dir = os.path.join(base_dir, "dataset", "train")
    val_dir = os.path.join(base_dir, "dataset", "val")
    
    # Datasets
    train_dataset = SeasonDataset(train_dir, transform=get_transforms(is_train=True))
    val_dataset = SeasonDataset(val_dir, transform=get_transforms(is_train=False))
    
    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=0) # workers=0 for Windows compatibility
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)
    
    num_classes = len(train_dataset.classes)
    print(f"Found {num_classes} classes.")
    print(f"Training on {len(train_dataset)} images, Validating on {len(val_dataset)} images.")
    
    # 2. Load Pre-trained ResNet18
    model = models.resnet18(weights=models.ResNet18_Weights.IMAGENET1K_V1)
    
    # Unfreeze all layers for Full Fine-Tuning
    for param in model.parameters():
        param.requires_grad = True
        
    # Replace final layer
    num_ftrs = model.fc.in_features
    model.fc = nn.Linear(num_ftrs, num_classes)
    
    model = model.to(device)
    
    criterion = nn.CrossEntropyLoss()
    # Use a lower learning rate for fine-tuning
    optimizer = optim.Adam(model.parameters(), lr=1e-4)
    
    # Training Loop
    best_acc = 0.0
    
    for epoch in range(EPOCHS):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        
        for images, labels in train_loader:
            images = images.to(device)
            labels = labels.to(device)
            
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            
            running_loss += loss.item() * images.size(0)
            _, predicted = torch.max(outputs.data, 1)
            total += labels.size(0)
            correct += (predicted == labels).sum().item()
            
        epoch_loss = running_loss / total
        epoch_acc = 100 * correct / total
        
        print(f"Epoch [{epoch+1}/{EPOCHS}] Train Loss: {epoch_loss:.4f}, Train Acc: {epoch_acc:.2f}%")
        
        # Validation
        model.eval()
        val_correct = 0
        val_total = 0
        
        with torch.no_grad():
            for images, labels in val_loader:
                images = images.to(device)
                labels = labels.to(device)
                
                outputs = model(images)
                _, predicted = torch.max(outputs.data, 1)
                val_total += labels.size(0)
                val_correct += (predicted == labels).sum().item()
        
        if val_total > 0:
            val_acc = 100 * val_correct / val_total
            print(f"Validation Acc: {val_acc:.2f}%")
            
            if val_acc > best_acc:
                best_acc = val_acc
                torch.save(model.state_dict(), os.path.join(base_dir, MODEL_SAVE_PATH))
                print("-> Model Saved (Best Accuracy)")
        else:
            print("Validation Acc: N/A")

    print(f"Training Complete. Best Validation Accuracy: {best_acc:.2f}%")
    save_metadata_to_db(best_acc)
