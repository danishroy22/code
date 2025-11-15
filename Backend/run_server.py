#!/usr/bin/env python
"""
Wrapper script to run CLIP API directly using the venv Python
"""
import sys
import os

# Add the Backend directory to path
backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, backend_dir)

# Import and run the Flask app
from clip_api import app

if __name__ == '__main__':
    print("\n" + "="*70)
    print("🚀 STARTING CLIP SEVERITY ANALYSIS API")
    print("="*70)
    print("Listening on: http://0.0.0.0:5000")
    print("Press CTRL+C to stop the server")
    print("="*70 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=False)
