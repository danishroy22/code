"""
Test OpenAI CLIP model for image classification and text-image matching
"""

import torch
import clip
from PIL import Image
import os
from pathlib import Path

# Get the directory where the script is located
script_dir = os.path.dirname(os.path.abspath(__file__))
images_dir = os.path.join(script_dir, "images")

# Check if images folder exists
if not os.path.exists(images_dir):
    print(f"Error: Images folder not found at {images_dir}")
    exit(1)

print(f"Looking for images in: {images_dir}\n")

# Get all image files
image_extensions = ('.jpg', '.jpeg', '.png', '.bmp', '.gif', '.webp')
image_files = [f for f in os.listdir(images_dir) if f.lower().endswith(image_extensions)]

if not image_files:
    print("No images found in the images folder!")
    exit(1)

print(f"Found {len(image_files)} image(s) to process\n")

# Load CLIP model
print("Loading OpenAI CLIP model...")
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Using device: {device}")

model, preprocess = clip.load("ViT-B/32", device=device)
print("Model loaded successfully!\n")

# Define some text prompts for classification with severity scores
prompts = [
    "Clogged Drain",
    "Damaged Water Pipe",
    "Broken Streetlight Pole",
    "Fallen Electrical Wire",
    "Pothole",
    "Road Crack",
    "Littering",
]

# Severity scores for each issue (1=low, 5=critical)
severity_map = {
    "Clogged Drain": 3,
    "Damaged Water Pipe": 3,
    "Broken Streetlight Pole": 1,
    "Fallen Electrical Wire": 5,
    "Pothole": 3,
    "Road Crack": 1,
    "Littering": 3,
}

print("Severity Scores:")
print("-" * 50)
for prompt, severity in severity_map.items():
    print(f"  {prompt:<30} Severity: {severity}/5")
print()

# Process each image
for idx, image_file in enumerate(image_files, 1):
    image_path = os.path.join(images_dir, image_file)
    
    print("=" * 80)
    print(f"Processing Image {idx}/{len(image_files)}: {image_file}")
    print("=" * 80)
    
    try:
        # Load and preprocess the image
        image = Image.open(image_path).convert("RGB")
        print(f"✓ Image loaded successfully! Size: {image.size}")
        
        image_input = preprocess(image).unsqueeze(0).to(device)
        
        # Encode image and text
        print("\nAnalyzing image...")
        with torch.no_grad():
            image_features = model.encode_image(image_input)
            text_features = model.encode_text(clip.tokenize(prompts).to(device))
        
        # Compute similarity scores
        image_features /= image_features.norm(dim=-1, keepdim=True)
        text_features /= text_features.norm(dim=-1, keepdim=True)
        similarity = (100.0 * image_features @ text_features.T).softmax(dim=-1)
        
        # Get top result
        values, indices = similarity[0].topk(1)
        top_prompt = prompts[indices[0].item()]
        top_confidence = values[0].item() * 100
        top_severity = severity_map[top_prompt]
        
        # Display results
        print("\n📋 RESULT:")
        print("-" * 80)
        print(f"  Issue Detected: {top_prompt}")
        print(f"  Confidence: {top_confidence:.2f}%")
        print(f"  Severity Score: {top_severity}/5")
        print("-" * 80)
        print()
        
    except Exception as e:
        print(f"❌ Error processing {image_file}: {str(e)}\n")

print("=" * 80)
print(f"Completed analyzing all {len(image_files)} image(s)!")
print("=" * 80)
