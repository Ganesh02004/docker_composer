import os
from datetime import datetime, timezone
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

MONGO_URI = os.getenv(
    "MONGO_URI",
    "mongodb://admin:qwerty@localhost:27018/studentdb?authSource=admin",
)
DB_NAME = os.getenv("MONGO_DB", "studentdb")
COLLECTION_NAME = os.getenv("MONGO_COLLECTION", "students")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]
students_collection = db[COLLECTION_NAME]


@app.get("/")
def index():
    return send_from_directory(os.path.dirname(__file__), "index.html")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/students")
def list_students():
    students = []
    for doc in students_collection.find().sort("created_at", -1):
        students.append(
            {
                "id": str(doc.get("_id")),
                "name": doc.get("name"),
                "age": doc.get("age"),
                "grade": doc.get("grade"),
                "email": doc.get("email"),
                "created_at": doc.get("created_at"),
            }
        )
    return jsonify(students)


@app.post("/api/students")
def create_student():
    data = request.get_json(silent=True) or {}
    # Prevent clients from injecting Mongo-specific fields.
    data.pop("_id", None)
    name = (data.get("name") or "").strip()
    age = data.get("age")
    grade = (data.get("grade") or "").strip()
    email = (data.get("email") or "").strip()

    if not name or age is None or not grade:
        return jsonify({"error": "name, age, and grade are required"}), 400

    try:
        age = int(age)
    except (TypeError, ValueError):
        return jsonify({"error": "age must be a number"}), 400

    student = {
        "name": name,
        "age": age,
        "grade": grade,
        "email": email,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    # Insert a copy so pymongo doesn't add _id to the response payload.
    result = students_collection.insert_one({**student})
    return (
        jsonify({"id": str(result.inserted_id), **student}),
        201,
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
