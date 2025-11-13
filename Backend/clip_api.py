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

# All prompts with severity mapping
PROMPTS = [
    "Clogged Drain",
    "Damaged Water Pipe",
    "Broken Streetlight Pole",
    "Fallen Electrical Wire",
    "Pothole",
    "Road Crack",
    "Littering",
]

# Severity scores for each issue (1=low, 5=critical)
SEVERITY_MAP = {
    "Clogged Drain": 3,
    "Damaged Water Pipe": 3,
    "Broken Streetlight Pole": 1,
    "Fallen Electrical Wire": 5,
    "Pothole": 3,
    "Road Crack": 1,
    "Littering": 3,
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
        print(f"📝 Request received. Data keys: {list(data.keys()) if data else 'None'}")
        
        if not data or 'image' not in data:
            print(f"❌ Error: Missing 'image' field")
            return jsonify({"error": "Missing 'image' field"}), 400
        
        image_base64 = data['image']
        print(f"✓ Image size: {len(image_base64)} bytes")
        
        # Decode base64 image
        if image_base64.startswith('data:image'):
            image_base64 = image_base64.split(',')[1]
        
        image_data = base64.b64decode(image_base64)
        image = Image.open(io.BytesIO(image_data)).convert("RGB")
        print(f"✓ Image decoded: {image.size}")
        
        # Preprocess image
        image_input = preprocess(image).unsqueeze(0).to(device)
        
        # Encode image and text
        with torch.no_grad():
            image_features = model.encode_image(image_input)
            text_features = model.encode_text(clip.tokenize(PROMPTS).to(device))
        
        # Normalize features
        image_features /= image_features.norm(dim=-1, keepdim=True)
        text_features /= text_features.norm(dim=-1, keepdim=True)
        
        # Compute similarity
        similarity = (100.0 * image_features @ text_features.T).softmax(dim=-1)
        
        # Get top result
        values, indices = similarity[0].topk(1)
        top_idx = indices[0].item()
        confidence = values[0].item()
        top_prompt = PROMPTS[top_idx]
        severity = SEVERITY_MAP[top_prompt]
        
        print(f"✅ {top_prompt} (Severity: {severity}/5, Confidence: {confidence:.1%})")
        
        return jsonify({
            "severity_ai": severity,
            "confidence": round(confidence, 3),
            "description": top_prompt,
            "category": top_prompt
        }), 200
    
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/analyze-batch', methods=['POST'])
def analyze_batch():
    """
    Analyze multiple images
    Expected JSON: {
        "images": [
            {"image": "base64_1"},
            {"image": "base64_2"}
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
            if 'image' not in img_data:
                results.append({"error": "Missing 'image' in item"})
                continue
            
            try:
                image_base64 = img_data['image']
                
                # Decode and process
                if image_base64.startswith('data:image'):
                    image_base64 = image_base64.split(',')[1]
                
                image_data = base64.b64decode(image_base64)
                image = Image.open(io.BytesIO(image_data)).convert("RGB")
                image_input = preprocess(image).unsqueeze(0).to(device)
                
                with torch.no_grad():
                    image_features = model.encode_image(image_input)
                    text_features = model.encode_text(clip.tokenize(PROMPTS).to(device))
                
                image_features /= image_features.norm(dim=-1, keepdim=True)
                text_features /= text_features.norm(dim=-1, keepdim=True)
                similarity = (100.0 * image_features @ text_features.T).softmax(dim=-1)
                
                values, indices = similarity[0].topk(1)
                top_idx = indices[0].item()
                confidence = values[0].item()
                top_prompt = PROMPTS[top_idx]
                severity = SEVERITY_MAP[top_prompt]
                
                results.append({
                    "severity_ai": severity,
                    "confidence": round(confidence, 3),
                    "description": top_prompt,
                    "category": top_prompt
                })
            except Exception as e:
                results.append({"error": str(e)})
        
        return jsonify({"results": results}), 200
    
    except Exception as e:
        print(f"Error in analyze_batch: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
