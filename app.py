from flask import Flask, send_from_directory, request, jsonify
import sqlite3
import os

app = Flask(__name__, static_folder='.', static_url_path='')

def init_db():
    conn = sqlite3.connect('school.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS applications 
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  name TEXT NOT NULL,
                  class_name TEXT NOT NULL,
                  aadhar TEXT NOT NULL,
                  mobile TEXT NOT NULL,
                  date_submitted TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    conn.commit()
    conn.close()

init_db()

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/admin')
def admin():
    return send_from_directory('.', 'admin.html')

@app.route('/apply', methods=['POST'])
def apply():
    try:
        data = request.json
        name = data.get('name')
        class_name = data.get('class')
        aadhar = data.get('aadhar')
        mobile = data.get('mobile')
        
        if not all([name, class_name, aadhar, mobile]):
            return jsonify({"success": False, "error": "Missing fields"}), 400
            
        conn = sqlite3.connect('school.db')
        c = conn.cursor()
        c.execute("INSERT INTO applications (name, class_name, aadhar, mobile) VALUES (?, ?, ?, ?)",
                  (name, class_name, aadhar, mobile))
        conn.commit()
        conn.close()
        
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/admin/submissions')
def get_submissions():
    conn = sqlite3.connect('school.db')
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    c.execute("SELECT * FROM applications ORDER BY date_submitted DESC")
    rows = c.fetchall()
    conn.close()
    return jsonify([dict(ix) for ix in rows])

@app.route('/admin/upload', methods=['POST'])
def upload_image():
    if 'image' not in request.files:
         return jsonify({"success": False, "error": "No file part"}), 400
    file = request.files['image']
    image_index = request.form.get('index', '1')
    if file.filename == '':
        return jsonify({"success": False, "error": "No selected file"}), 400
    if file:
        filename = f"hero_{image_index}.png"
        file.save(os.path.join('assets', filename))
        return jsonify({"success": True})

@app.route('/config')
def get_config():
    # Returns the list of background images (timestamp added to bust browser cache if updated)
    return jsonify({
        "images": [
            f"assets/hero_1.png",
            f"assets/hero_2.png",
            f"assets/hero_3.png",
            f"assets/hero_4.png",
        ]
    })

if __name__ == '__main__':
    app.run(port=8080)
