import cv2
import numpy as np
import os
from glob import glob

def gray_world(image):
    """
    Applies Gray World assumption validation for White Balance.
    """
    img = image.astype(np.float32)
    avg_r = np.mean(img[:, :, 0])
    avg_g = np.mean(img[:, :, 1])
    avg_b = np.mean(img[:, :, 2])
    
    # Avoid division by zero
    if avg_r == 0: avg_r = 1e-5
    if avg_g == 0: avg_g = 1e-5
    if avg_b == 0: avg_b = 1e-5
    
    avg = (avg_r + avg_g + avg_b) / 3

    img[:, :, 0] *= avg / avg_r
    img[:, :, 1] *= avg / avg_g
    img[:, :, 2] *= avg / avg_b

    return np.clip(img, 0, 255).astype(np.uint8)

def apply_true_color(image_rgb):
    """
    Applies White Balance and LAB Lightness equalization.
    """
    # 1. White Balance
    balanced = gray_world(image_rgb)
    
    # 2. LAB Color Space & Lightness Normalization
    lab = cv2.cvtColor(balanced, cv2.COLOR_RGB2LAB)
    l, a, b = cv2.split(lab)
    l = cv2.equalizeHist(l)
    lab = cv2.merge((l, a, b))
    true_color_img = cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)
    
    return true_color_img

def preprocess_image(image_path, target_size=(224, 224), use_true_color=False):
    """
    Reads an image, optionally applies True Color correction, resizes, and normalizes.
    
    Args:
        image_path (str): Path to image.
        target_size (tuple): (width, height).
        use_true_color (bool): If True, applies White Balance and LAB equalization. 
                               Use False for training if data is already curated.
                               Use True for user uploads/camera images.
    """
    # 1. Read Image
    img = cv2.imread(image_path)
    if img is None:
        return None
    
    # 2. Convert BGR to RGB
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    
    # 3. Apply True Color Correction (Only if requested)
    if use_true_color:
        img = apply_true_color(img)
    
    # 4. Resize
    img = cv2.resize(img, target_size)
    
    # 5. Normalize
    img = img.astype(np.float32) / 255.0
    
    return img

def data_generator(data_dir, batch_size=32, target_size=(224, 224)):
    """
    Yields batches of (images, labels) from the directory.
    Assumes structure: data_dir/class_name/image_file
    """
    classes = sorted([d for d in os.listdir(data_dir) if os.path.isdir(os.path.join(data_dir, d))])
    class_to_idx = {cls_name: i for i, cls_name in enumerate(classes)}
    
    all_files = []
    all_labels = []
    
    for cls_name in classes:
        cls_dir = os.path.join(data_dir, cls_name)
        files = glob(os.path.join(cls_dir, "*")) # matches all files
        # Filter for image extensions if necessary, keeping simple for now
        all_files.extend(files)
        all_labels.extend([class_to_idx[cls_name]] * len(files))
        
    all_files = np.array(all_files)
    all_labels = np.array(all_labels)
    
    num_samples = len(all_files)
    indices = np.arange(num_samples)
    np.random.shuffle(indices)
    
    for start_idx in range(0, num_samples, batch_size):
        batch_indices = indices[start_idx : start_idx + batch_size]
        batch_files = all_files[batch_indices]
        batch_labels = all_labels[batch_indices]
        
        batch_images = []
        valid_labels = []
        
        for i, fpath in enumerate(batch_files):
            img = preprocess_image(fpath, target_size)
            if img is not None:
                batch_images.append(img)
                valid_labels.append(batch_labels[i])
        
        if batch_images:
            yield np.array(batch_images), np.array(valid_labels)

if __name__ == "__main__":
    # Test the preprocessing on the train dataset
    train_dir = os.path.join("ml", "dataset", "train")
    print(f"Processing data from: {train_dir}")
    
    gen = data_generator(train_dir, batch_size=5)
    
    try:
        X_batch, y_batch = next(gen)
        print(f"Successfully generated a batch.")
        print(f"Batch X shape: {X_batch.shape}")
        print(f"Batch y shape: {y_batch.shape}")
        print(f"Sample pixel value range: {X_batch.min()} - {X_batch.max()}")
        print("Data is model-ready.")
    except StopIteration:
        print("No data found to process.")
    except Exception as e:
        print(f"Error during processing: {e}")
