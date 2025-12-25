import os
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import pandas as pd
from tqdm import tqdm

# Configuration
MODEL_PATH = "models/model_resnet18_v2.pth"
IMG_SIZE = (224, 224)
OUTPUT_CSV = "model_evaluation_results.csv"

def get_classes(data_dir):
    return sorted([d for d in os.listdir(data_dir) if os.path.isdir(os.path.join(data_dir, d))])

def load_model(num_classes, device):
    model = models.resnet18(weights=None)
    num_ftrs = model.fc.in_features
    model.fc = nn.Linear(num_ftrs, num_classes)
    model.load_state_dict(torch.load(os.path.join("ml", MODEL_PATH), map_location=device))
    model.to(device)
    model.eval()
    return model

def get_transform():
    return transforms.Compose([
        transforms.Resize(IMG_SIZE),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    train_dir = os.path.join(base_dir, "dataset", "train")
    val_dir = os.path.join(base_dir, "dataset", "val")
    
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")
    
    classes = get_classes(train_dir)
    print(f"Classes: {classes}")
    
    model = load_model(len(classes), device)
    transform = get_transform()
    
    results = []
    
    # Process both Train and Val datasets
    for dataset_name, data_dir in [("Train", train_dir), ("Validation", val_dir)]:
        print(f"Evaluatin {dataset_name} set...")
        
        for cls_name in classes:
            cls_dir = os.path.join(data_dir, cls_name)
            if not os.path.exists(cls_dir):
                continue
                
            files = [f for f in os.listdir(cls_dir) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
            
            for f in tqdm(files, desc=f"{dataset_name} - {cls_name}"):
                img_path = os.path.join(cls_dir, f)
                
                try:
                    image = Image.open(img_path).convert('RGB')
                    input_tensor = transform(image).unsqueeze(0).to(device)
                    
                    with torch.no_grad():
                        outputs = model(input_tensor)
                        _, predicted = torch.max(outputs, 1)
                        probs = torch.nn.functional.softmax(outputs, dim=1)
                        conf = torch.max(probs).item() * 100
                        
                    pred_class = classes[predicted.item()]
                    is_correct = (pred_class == cls_name)
                    
                    results.append({
                        "Dataset": dataset_name,
                        "Image Name": f,
                        "Original Class": cls_name,
                        "Predicted Class": pred_class,
                        "Confidence (%)": f"{conf:.2f}",
                        "Correct": "Yes" if is_correct else "No",
                        "Status": 1 if is_correct else 0
                    })
                except Exception as e:
                    print(f"Error processing {f}: {e}")

    # Calculate Overall Accuracy
    df = pd.DataFrame(results)
    
    total_samples = len(df)
    correct_samples = df["Status"].sum()
    overall_accuracy = (correct_samples / total_samples) * 100 if total_samples > 0 else 0
    
    print(f"\nOverall Accuracy: {overall_accuracy:.2f}%")
    
    # Add summary row
    summary_row = {
        "Dataset": "OVERALL SUMMARY",
        "Image Name": f"Total: {total_samples}",
        "Original Class": "-",
        "Predicted Class": "-",
        "Confidence (%)": "-",
        "Correct": f"Accuracy: {overall_accuracy:.2f}%",
        "Status": "-"
    }
    
    df = pd.concat([df, pd.DataFrame([summary_row])], ignore_index=True)
    
    # Save to CSV (Excel compatible)
    output_path = os.path.join(base_dir, OUTPUT_CSV)
    df.drop(columns=["Status"], inplace=True) # Remove helper column
    df.to_csv(output_path, index=False)
    
    print(f"Results saved to {output_path}")
