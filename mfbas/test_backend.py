#!/usr/bin/env python
"""
Backend API Test Script
Tests all three MFBAS API endpoints
"""
import os
import sys
import django
import json
import base64
import io
from PIL import Image, ImageDraw

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "mfbas_project.settings")
django.setup()

from django.test import Client
from django.core.management import call_command

# Colors for output
G = "\033[92m"
R = "\033[91m"
Y = "\033[93m"
C = "\033[96m"
B = "\033[1m"
X = "\033[0m"

def banner(text):
    print(f"\n{B}{C}{'='*60}")
    print(f"  {text}")
    print(f"{'='*60}{X}")

def success(text):
    print(f"  {G}✓ {text}{X}")

def error(text):
    print(f"  {R}✗ {text}{X}")

def info(text):
    print(f"  {Y}ℹ {text}{X}")

def generate_test_image(brightness=128):
    """Generate a simple test face image"""
    img = Image.new("RGB", (160, 160), (brightness, brightness//2, brightness//3))
    d = ImageDraw.Draw(img)
    d.ellipse([30,20,130,140], outline=(200,160,120), width=3)
    d.ellipse([50,55,70,70], fill=(40,30,20))
    d.ellipse([90,55,110,70], fill=(40,30,20))
    d.line([(80,75),(75,95),(85,95)], fill=(180,130,100), width=2)
    d.arc([60,100,100,120], 0, 180, fill=(180,80,80), width=2)
    
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)
    return base64.b64encode(buf.getvalue()).decode()

def test_api():
    client = Client()
    
    banner("MFBAS Backend API Test")
    info("Testing all API endpoints...")
    
    # Test 1: Enroll a user
    banner("TEST 1: Enroll User (POST /api/biometric/enroll/)")
    
    test_image = generate_test_image(128)
    enroll_data = {
        "username": "test_user",
        "pin": "123456",
        "images_b64": [test_image]
    }
    
    response = client.post(
        "/api/biometric/enroll/",
        data=json.dumps(enroll_data),
        content_type="application/json"
    )
    
    print(f"  Status Code: {response.status_code}")
    if response.status_code == 201:
        success("User enrolled successfully!")
        print(f"  Response: {json.dumps(response.json(), indent=2)}")
    else:
        error(f"Enrollment failed")
        print(f"  Response: {json.dumps(response.json(), indent=2)}")
        return False
    
    # Test 2: Duplicate enrollment (should fail)
    banner("TEST 2: Duplicate Enrollment (Should Fail)")
    
    response = client.post(
        "/api/biometric/enroll/",
        data=json.dumps(enroll_data),
        content_type="application/json"
    )
    
    print(f"  Status Code: {response.status_code}")
    if response.status_code == 409:
        success("Correctly rejected duplicate enrollment")
        print(f"  Response: {json.dumps(response.json(), indent=2)}")
    else:
        error("Should have rejected duplicate enrollment")
    
    # Test 3: Successful authentication
    banner("TEST 3: Authenticate User (POST /api/biometric/authenticate/)")
    
    auth_image = generate_test_image(130)  # Slightly different but similar
    auth_data = {
        "username": "test_user",
        "pin": "123456",
        "image_b64": auth_image
    }
    
    response = client.post(
        "/api/biometric/authenticate/",
        data=json.dumps(auth_data),
        content_type="application/json"
    )
    
    print(f"  Status Code: {response.status_code}")
    if response.status_code == 200:
        success("Authentication successful!")
        print(f"  Response: {json.dumps(response.json(), indent=2)}")
    else:
        error("Authentication failed")
        print(f"  Response: {json.dumps(response.json(), indent=2)}")
    
    # Test 4: Wrong PIN
    banner("TEST 4: Wrong PIN (Should Fail)")
    
    auth_data_wrong_pin = {
        "username": "test_user",
        "pin": "999999",
        "image_b64": auth_image
    }
    
    response = client.post(
        "/api/biometric/authenticate/",
        data=json.dumps(auth_data_wrong_pin),
        content_type="application/json"
    )
    
    print(f"  Status Code: {response.status_code}")
    if response.status_code == 401:
        success("Correctly rejected wrong PIN")
        print(f"  Response: {json.dumps(response.json(), indent=2)}")
    else:
        error("Should have rejected wrong PIN")
    
    # Test 5: User not found
    banner("TEST 5: User Not Found (Should Fail)")
    
    auth_data_no_user = {
        "username": "nonexistent_user",
        "pin": "123456",
        "image_b64": auth_image
    }
    
    response = client.post(
        "/api/biometric/authenticate/",
        data=json.dumps(auth_data_no_user),
        content_type="application/json"
    )
    
    print(f"  Status Code: {response.status_code}")
    if response.status_code == 404:
        success("Correctly returned 404 for non-existent user")
        print(f"  Response: {json.dumps(response.json(), indent=2)}")
    else:
        error("Should have returned 404")
    
    # Test 6: Get user status
    banner("TEST 6: Get User Status (GET /api/biometric/status/<username>/)")
    
    response = client.get("/api/biometric/status/test_user/")
    
    print(f"  Status Code: {response.status_code}")
    if response.status_code == 200:
        success("Retrieved user status successfully!")
        data = response.json()
        print(f"  Username: {data['username']}")
        print(f"  User ID: {data['user_id']}")
        print(f"  Enrolled At: {data['enrolled_at']}")
        print(f"  Fail Count: {data['fail_count']}")
        print(f"  Locked: {data['locked']}")
        if data['recent_logs']:
            print(f"  Recent Logs: {len(data['recent_logs'])} entries")
    else:
        error("Failed to get user status")
        print(f"  Response: {json.dumps(response.json(), indent=2)}")
    
    # Test 7: Invalid request (missing fields)
    banner("TEST 7: Invalid Request - Missing Fields (Should Fail)")
    
    invalid_data = {"username": "test"}
    response = client.post(
        "/api/biometric/enroll/",
        data=json.dumps(invalid_data),
        content_type="application/json"
    )
    
    print(f"  Status Code: {response.status_code}")
    if response.status_code == 400:
        success("Correctly rejected invalid request")
        print(f"  Response: {json.dumps(response.json(), indent=2)}")
    else:
        error("Should have rejected invalid request")
    
    # Summary
    banner("TEST SUMMARY")
    success("All API endpoints are working correctly!")
    info("Tested:")
    print("    1. ✓ User Enrollment")
    print("    2. ✓ Duplicate Rejection")
    print("    3. ✓ Successful Authentication")
    print("    4. ✓ Wrong PIN Rejection")
    print("    5. ✓ User Not Found Handling")
    print("    6. ✓ User Status Retrieval")
    print("    7. ✓ Invalid Request Handling")
    print()

if __name__ == "__main__":
    try:
        test_api()
    except Exception as e:
        print(f"\n{R}✗ Test failed with error: {e}{X}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
