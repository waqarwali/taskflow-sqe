import json
import urllib.request
import urllib.error

URL = "http://127.0.0.1:5000/api/v1/auth/token"

tests = [
    ("WB-01", "Missing JSON", None, 400),
    ("WB-02", "Missing email", {"password": "user123"}, 400),
    ("WB-03", "Missing password", {"email": "charan@taskflow.com"}, 400),
    ("WB-04", "Unknown user", {"email": "unknown@example.com", "password": "user123"}, 401),
    ("WB-05", "Wrong password", {"email": "charan@taskflow.com", "password": "wrongpassword"}, 401),
    ("WB-06", "Valid credentials", {"email": "charan@taskflow.com", "password": "user123"}, 200)
]

print("\n========== WHITE-BOX PATH TESTING ==========\n")

for test_id, description, body, expected in tests:
    payload = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(
        URL, data=payload,
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urllib.request.urlopen(req) as response:
            actual = response.status
            result = response.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        actual = e.code
        result = e.read().decode("utf-8")

    print(f"{test_id}: {description}")
    print(f"Expected: {expected} | Actual: {actual}")
    print("Result:", "PASS" if actual == expected else "FAIL")
    print("Response:", result if test_id != "WB-06" else "JWT token returned")
    print("-" * 45)

print("\n========== TESTING FINISHED ==========")
