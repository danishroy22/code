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
import time
import sys

app = Flask(__name__)
CORS(app)

# Load CLIP model once at startup
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"\n{'='*70}")
print("🔄 LOADING CLIP MODEL...")
print(f"{'='*70}")
print(f"Device: {device}")
print(f"GPU Available: {torch.cuda.is_available()}")
if torch.cuda.is_available():
    print(f"GPU Name: {torch.cuda.get_device_name(0)}")
    print(f"GPU Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.2f} GB")

start_time = time.time()
model, preprocess = clip.load("ViT-B/32", device=device)
load_time = time.time() - start_time

print(f"✅ CLIP model loaded successfully in {load_time:.2f}s")
print(f"{'='*70}\n")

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
    print("✓ Health check received")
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
    request_start = time.time()
    
    try:
        print("\n" + "="*70)
        print("🔍 SEVERITY ANALYSIS REQUEST")
        print("="*70)
        
        data = request.get_json()
        print(f"📝 Request received at {time.strftime('%H:%M:%S')}")
        print(f"   Data keys: {list(data.keys()) if data else 'None'}")
        
        if not data or 'image' not in data:
            print(f"❌ ERROR: Missing 'image' field")
            return jsonify({"error": "Missing 'image' field"}), 400
        
        image_base64 = data['image']
        image_size_bytes = len(image_base64)
        image_size_mb = image_size_bytes / (1024 * 1024)
        print(f"✓ Image received: {image_size_bytes:,} bytes ({image_size_mb:.2f} MB)")
        
        # Decode base64 image
        print(f"\n📍 STEP 1: Decoding image...")
        decode_start = time.time()
        
        if image_base64.startswith('data:image'):
            image_base64 = image_base64.split(',')[1]
            print(f"   └─ Stripped data URI prefix")
        
        image_data = base64.b64decode(image_base64)
        image = Image.open(io.BytesIO(image_data)).convert("RGB")
        decode_time = time.time() - decode_start
        print(f"   └─ Image decoded in {decode_time:.3f}s")
        print(f"   └─ Image dimensions: {image.size[0]}x{image.size[1]} pixels")
        
        # Preprocess image
        print(f"\n📍 STEP 2: Preprocessing image...")
        preprocess_start = time.time()
        image_input = preprocess(image).unsqueeze(0).to(device)
        preprocess_time = time.time() - preprocess_start
        print(f"   └─ Preprocessing complete in {preprocess_time:.3f}s")
        print(f"   └─ Tensor shape: {image_input.shape}")
        
        # Encode image and text
        print(f"\n📍 STEP 3: Encoding features with CLIP model...")
        encode_start = time.time()
        
        with torch.no_grad():
            print(f"   ├─ Encoding image features...")
            image_encode_start = time.time()
            image_features = model.encode_image(image_input)
            image_encode_time = time.time() - image_encode_start
            print(f"   │  └─ Image encoded in {image_encode_time:.3f}s (shape: {image_features.shape})")
            
            print(f"   ├─ Encoding text features for {len(PROMPTS)} categories...")
            text_encode_start = time.time()
            text_features = model.encode_text(clip.tokenize(PROMPTS).to(device))
            text_encode_time = time.time() - text_encode_start
            print(f"   │  └─ Text encoded in {text_encode_time:.3f}s (shape: {text_features.shape})")
        
        encode_total_time = time.time() - encode_start
        print(f"   └─ Total encoding time: {encode_total_time:.3f}s")
        
        # Normalize features
        print(f"\n📍 STEP 4: Normalizing features...")
        norm_start = time.time()
        image_features /= image_features.norm(dim=-1, keepdim=True)
        text_features /= text_features.norm(dim=-1, keepdim=True)
        norm_time = time.time() - norm_start
        print(f"   └─ Normalization complete in {norm_time:.3f}s")
        
        # Compute similarity
        print(f"\n📍 STEP 5: Computing similarity scores...")
        similarity_start = time.time()
        similarity = (100.0 * image_features @ text_features.T).softmax(dim=-1)
        similarity_time = time.time() - similarity_start
        print(f"   └─ Similarity computed in {similarity_time:.3f}s")
        
        # Get top result
        print(f"\n📍 STEP 6: Selecting top result...")
        values, indices = similarity[0].topk(5)  # Get top 5 for debugging
        top_idx = indices[0].item()
        confidence = values[0].item()
        top_prompt = PROMPTS[top_idx]
        severity = SEVERITY_MAP[top_prompt]
        
        print(f"   Top 5 predictions:")
        for rank, (idx, confidence_val) in enumerate(zip(indices.tolist(), values.tolist()), 1):
            prompt = PROMPTS[idx]
            severity_val = SEVERITY_MAP[prompt]
            print(f"      {rank}. {prompt:25s} | Confidence: {confidence_val:6.1%} | Severity: {severity_val}/5")
        
        request_total_time = time.time() - request_start
        
        print(f"\n✅ ANALYSIS COMPLETE:")
        print(f"   ├─ Selected: {top_prompt}")
        print(f"   ├─ Severity Score: {severity}/5")
        print(f"   ├─ Confidence: {confidence:.1%}")
        print(f"   └─ Total processing time: {request_total_time:.2f}s")
        print("="*70 + "\n")
        
        sys.stdout.flush()  # Force flush to see output immediately
        
        return jsonify({
            "severity_ai": severity,
            "confidence": round(confidence, 3),
            "description": top_prompt,
            "category": top_prompt
        }), 200
    
    except Exception as e:
        error_time = time.time() - request_start
        print(f"\n❌ ERROR during severity analysis ({error_time:.2f}s elapsed):")
        print(f"   {str(e)}")
        import traceback
        traceback.print_exc()
        print("="*70 + "\n")
        sys.stdout.flush()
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
    batch_start = time.time()
    
    try:
        print("\n" + "="*70)
        print("🔍 BATCH SEVERITY ANALYSIS REQUEST")
        print("="*70)
        
        data = request.get_json()
        print(f"📝 Batch request received at {time.strftime('%H:%M:%S')}")
        
        if not data or 'images' not in data:
            print(f"❌ ERROR: Missing 'images' field")
            return jsonify({"error": "Missing 'images' field"}), 400
        
        images_list = data['images']
        print(f"   Processing {len(images_list)} images\n")
        results = []
        
        for idx, img_data in enumerate(images_list, 1):
            item_start = time.time()
            print(f"   [{idx}/{len(images_list)}] Processing image...")
            
            if 'image' not in img_data:
                print(f"       ❌ ERROR: Missing 'image' in item {idx}")
                results.append({"error": "Missing 'image' in item"})
                continue
            
            try:
                image_base64 = img_data['image']
                image_size_mb = len(image_base64) / (1024 * 1024)
                print(f"       ├─ Image size: {len(image_base64):,} bytes ({image_size_mb:.2f} MB)")
                
                # Decode and process
                if image_base64.startswith('data:image'):
                    image_base64 = image_base64.split(',')[1]
                    print(f"       ├─ Stripped data URI prefix")
                
                image_data = base64.b64decode(image_base64)
                image = Image.open(io.BytesIO(image_data)).convert("RGB")
                print(f"       ├─ Dimensions: {image.size[0]}x{image.size[1]} pixels")
                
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
                
                item_time = time.time() - item_start
                print(f"       ├─ Category: {top_prompt}")
                print(f"       ├─ Severity: {severity}/5")
                print(f"       ├─ Confidence: {confidence:.1%}")
                print(f"       └─ Processed in {item_time:.2f}s\n")
                
                results.append({
                    "severity_ai": severity,
                    "confidence": round(confidence, 3),
                    "description": top_prompt,
                    "category": top_prompt
                })
            except Exception as e:
                item_time = time.time() - item_start
                print(f"       ❌ ERROR processing image {idx}: {str(e)}")
                print(f"       └─ Failed after {item_time:.2f}s\n")
                results.append({"error": str(e)})
        
        batch_total_time = time.time() - batch_start
        success_count = len([r for r in results if 'error' not in r])
        error_count = len([r for r in results if 'error' in r])
        
        print(f"✅ BATCH ANALYSIS COMPLETE:")
        print(f"   ├─ Total images: {len(images_list)}")
        print(f"   ├─ Successful: {success_count}")
        print(f"   ├─ Failed: {error_count}")
        print(f"   └─ Total time: {batch_total_time:.2f}s ({batch_total_time/len(images_list):.2f}s per image)")
        print("="*70 + "\n")
        
        sys.stdout.flush()
        
        return jsonify({"results": results}), 200
    
    except Exception as e:
        batch_total_time = time.time() - batch_start
        print(f"\n❌ ERROR in batch analysis ({batch_total_time:.2f}s elapsed):")
        print(f"   {str(e)}")
        import traceback
        traceback.print_exc()
        print("="*70 + "\n")
        sys.stdout.flush()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("\n" + "="*70)
    print("🚀 STARTING CLIP SEVERITY ANALYSIS API")
    print("="*70)
    print(f"Device: {device}")
    print(f"Model: ViT-B/32")
    print(f"Categories: {', '.join(PROMPTS)}")
    print(f"Listening on: http://0.0.0.0:5000")
    print("Endpoints:")
    print("  GET  /health                 - Health check")
    print("  POST /analyze-severity       - Analyze single image")
    print("  POST /analyze-batch          - Analyze multiple images")
    print("="*70 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=False)
