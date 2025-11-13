"""
Flask API for CLIP model severity analysis
"""

import torch
import clip
from PIL import Image
import io
import base64
from flask import Flask, request, jsonify
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)

# Load CLIP model once at startup
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Loading CLIP model on {device}...")
model, preprocess = clip.load("ViT-B/32", device=device)
print("✓ CLIP model loaded successfully!")

# Category-specific prompts and severity mapping
CATEGORY_PROMPTS = {
    "Pothole": {
        "prompts": [
            "A perfectly intact road surface",
            "A small pothole with minor damage",
            "A medium pothole with moderate damage",
            "A large pothole with significant damage",
            "A severe pothole with critical damage"
        ],
        "severity_map": [1, 2, 3, 4, 5]
    },
    "Water": {
        "prompts": [
            "A dry, working water system",
            "A minor water leak",
            "A moderate water leak with some flooding",
            "A major water leak with significant flooding",
            "A critical water leak with severe flooding"
        ],
        "severity_map": [1, 2, 3, 4, 5]
    },
    "Electricity": {
        "prompts": [
            "A safe, working electrical system",
            "A minor electrical issue",
            "A moderate electrical hazard",
            "A major electrical hazard",
            "A critical electrical hazard with exposed wires"
        ],
        "severity_map": [1, 2, 3, 4, 5]
    }
}

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "device": device}), 200

@app.route('/analyze-severity', methods=['POST'])
def analyze_severity():
    """
    Analyze a single image and return severity score
    Expected JSON: {
        "image": "base64_encoded_image",
        "category": "Pothole|Water|Electricity"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'image' not in data or 'category' not in data:
            return jsonify({"error": "Missing 'image' or 'category' field"}), 400
        
        image_base64 = data['image']
        category = data['category']
        
        # Validate category
        if category not in CATEGORY_PROMPTS:
            return jsonify({"error": f"Invalid category. Must be one of: {list(CATEGORY_PROMPTS.keys())}"}), 400
        
        # Decode base64 image
        if image_base64.startswith('data:image'):
            image_base64 = image_base64.split(',')[1]
        
        image_data = base64.b64decode(image_base64)
        image = Image.open(io.BytesIO(image_data)).convert("RGB")
        
        # Preprocess image
        image_input = preprocess(image).unsqueeze(0).to(device)
        
        # Get prompts for category
        prompts_list = CATEGORY_PROMPTS[category]["prompts"]
        severity_map = CATEGORY_PROMPTS[category]["severity_map"]
        
        # Encode image and text
        with torch.no_grad():
            image_features = model.encode_image(image_input)
            text_features = model.encode_text(clip.tokenize(prompts_list).to(device))
        
        # Normalize features
        image_features /= image_features.norm(dim=-1, keepdim=True)
        text_features /= text_features.norm(dim=-1, keepdim=True)
        
        # Compute similarity
        similarity = (100.0 * image_features @ text_features.T).softmax(dim=-1)
        
        # Get top result
        values, indices = similarity[0].topk(1)
        top_idx = indices[0].item()
        confidence = values[0].item()
        severity = severity_map[top_idx]
        description = prompts_list[top_idx]
        
        return jsonify({
            "severity_ai": severity,
            "confidence": round(confidence, 3),
            "description": description,
            "category": category
        }), 200
    
    except Exception as e:
        print(f"Error in analyze_severity: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/analyze-batch', methods=['POST'])
def analyze_batch():
    """
    Analyze multiple images
    Expected JSON: {
        "images": [
            {"image": "base64_1", "category": "Pothole"},
            {"image": "base64_2", "category": "Water"}
        ]
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'images' not in data:
            return jsonify({"error": "Missing 'images' field"}), 400
        
        images_list = data['images']
        results = []
        
        for img_data in images_list:
            if 'image' not in img_data or 'category' not in img_data:
                results.append({"error": "Missing 'image' or 'category' in item"})
                continue
            
            try:
                image_base64 = img_data['image']
                category = img_data['category']
                
                if category not in CATEGORY_PROMPTS:
                    results.append({"error": f"Invalid category: {category}"})
                    continue
                
                # Decode and process
                if image_base64.startswith('data:image'):
                    image_base64 = image_base64.split(',')[1]
                
                image_data = base64.b64decode(image_base64)
                image = Image.open(io.BytesIO(image_data)).convert("RGB")
                image_input = preprocess(image).unsqueeze(0).to(device)
                
                prompts_list = CATEGORY_PROMPTS[category]["prompts"]
                severity_map = CATEGORY_PROMPTS[category]["severity_map"]
                
                with torch.no_grad():
                    image_features = model.encode_image(image_input)
                    text_features = model.encode_text(clip.tokenize(prompts_list).to(device))
                
                image_features /= image_features.norm(dim=-1, keepdim=True)
                text_features /= text_features.norm(dim=-1, keepdim=True)
                similarity = (100.0 * image_features @ text_features.T).softmax(dim=-1)
                
                values, indices = similarity[0].topk(1)
                top_idx = indices[0].item()
                confidence = values[0].item()
                severity = severity_map[top_idx]
                description = prompts_list[top_idx]
                
                results.append({
                    "severity_ai": severity,
                    "confidence": round(confidence, 3),
                    "description": description,
                    "category": category
                })
            except Exception as e:
                results.append({"error": str(e)})
        
        return jsonify({"results": results}), 200
    
    except Exception as e:
        print(f"Error in analyze_batch: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
