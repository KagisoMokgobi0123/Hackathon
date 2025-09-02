from flask import Flask, request, jsonify
from flask_cors import CORS
from db import get_connection
import hashlib

app = Flask(__name__)
CORS(app)

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

@app.route('/signup', methods=['POST'])
def signup():
    data = request.json
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'message': 'Username and password are required'}), 400
    if len(password) < 6:
        return jsonify({'message': 'Password must be at least 6 characters'}), 400

    hashed_password = hash_password(password)

    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (username, password) VALUES (%s, %s)",
            (username, hashed_password)
        )
        conn.commit()
        return jsonify({'message': 'Signup successful'}), 201
    except mysql.connector.IntegrityError:
        return jsonify({'message': 'Username already exists'}), 400
    finally:
        cursor.close()
        conn.close()

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'message': 'Username and password are required'}), 400

    hashed_password = hash_password(password)

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute(
        "SELECT id, username, is_admin FROM users WHERE username = %s AND password = %s",
        (username, hashed_password)
    )
    user = cursor.fetchone()
    cursor.close()
    conn.close()

    if user:
        return jsonify({
            'message': 'Login successful',
            'user_id': user['id'],
            'username': user['username'],
            'is_admin': user['is_admin']
        }), 200
    else:
        return jsonify({'message': 'Invalid credentials'}), 401
# -----------------------
# FLASHCARDS API SECTION
# -----------------------

# Get all flashcards for a user
@app.route('/flashcards/<int:user_id>', methods=['GET'])
def get_flashcards(user_id):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM flashcards WHERE user_id = %s", (user_id,))
    cards = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(cards), 200

# Create new flashcard
@app.route('/flashcards', methods=['POST'])
def create_flashcard():
    data = request.json
    user_id = data.get('user_id')
    question = data.get('question', '').strip()
    answer = data.get('answer', '').strip()

    if not question or not answer:
        return jsonify({'message': 'Question and answer required'}), 400

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO flashcards (user_id, question, answer) VALUES (%s, %s, %s)",
        (user_id, question, answer)
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'Flashcard created'}), 201

# Update a flashcard
@app.route('/flashcards/<int:card_id>', methods=['PUT'])
def update_flashcard(card_id):
    data = request.json
    question = data.get('question', '').strip()
    answer = data.get('answer', '').strip()

    if not question or not answer:
        return jsonify({'message': 'Question and answer required'}), 400

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE flashcards SET question = %s, answer = %s WHERE id = %s",
        (question, answer, card_id)
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'Flashcard updated'}), 200

# Delete a flashcard
@app.route('/flashcards/<int:card_id>', methods=['DELETE'])
def delete_flashcard(card_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM flashcards WHERE id = %s", (card_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'Flashcard deleted'}), 200

if __name__ == '__main__':
    app.run(debug=True)
