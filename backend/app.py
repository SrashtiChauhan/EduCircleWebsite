import os, uuid
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from db import db
from models import User, Group, Membership, Note, ChatMessage


UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__)
CORS(app)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///data.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
db.init_app(app)

def group_to_dict(group):
    return {
        "id": group.id,
        "name": group.name,
        "description": group.description,
        "owner_id": group.owner_id,
        "members": [{"id": m.user.id, "username": m.user.username} for m in group.members],
        "notes": [
            {
                "id": n.id,
                "title": n.title,
                "details": n.details,
                "filename": n.filename,
                "file_url": request.host_url.rstrip("/") + "/uploads/" + n.filename
            } for n in group.notes
        ]
    }

with app.app_context():
    db.create_all()

# ---------- auth ----------
@app.route("/api/register", methods=["POST"])
def register():
    data = request.json or {}
    username = data.get("username", "").strip()
    password = data.get("password", "")
    if not username or not password:
        return jsonify({"error": "username/password required"}), 400
    if User.query.filter_by(username=username).first():
        return jsonify({"error": "User exists"}), 400
    u = User(username=username, password=password)
    db.session.add(u)
    db.session.commit()
    return jsonify({"success": True, "user_id": u.id, "username": u.username})

@app.route("/api/login", methods=["POST"])
def login():
    data = request.json or {}
    username = data.get("username", "")
    password = data.get("password", "")
    user = User.query.filter_by(username=username, password=password).first()
    if not user:
        return jsonify({"error": "Invalid credentials"}), 401
    return jsonify({"success": True, "user_id": user.id, "username": user.username})

# ---------- create group ----------
def generate_group_key():
    # create hex-based 6 char key and ensure unique
    for _ in range(10):
        gk = uuid.uuid4().hex[:6].upper()
        if not Group.query.get(gk):
            return gk
    # fallback rare: loop until find unique
    while True:
        gk = uuid.uuid4().hex[:6].upper()
        if not Group.query.get(gk):
            return gk

@app.route("/api/groups/create", methods=["POST"])
def create_group():
    data = request.json or {}
    user_id = data.get("user_id")
    name = data.get("name", "").strip()
    description = data.get("description", "")
    if not user_id or not name:
        return jsonify({"error": "user_id and name required"}), 400
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "invalid user"}), 400
    gid = generate_group_key()
    group = Group(id=gid, name=name, description=description, owner_id=user.id)
    db.session.add(group)
    # add membership
    membership = Membership(user_id=user.id, group_id=gid)
    db.session.add(membership)
    db.session.commit()
    return jsonify({"success": True, "group_id": gid, "group": group_to_dict(group)})

# ---------- join group ----------
@app.route("/api/groups/join", methods=["POST"])
def join_group():
    data = request.json or {}
    user_id = data.get("user_id")
    group_id = (data.get("group_id") or "").strip().upper()
    if not user_id or not group_id:
        return jsonify({"error": "user_id and group_id required"}), 400
    user = User.query.get(user_id)
    group = Group.query.get(group_id)
    if not group:
        return jsonify({"error": "Invalid group key"}), 400
    # check membership
    if Membership.query.filter_by(user_id=user_id, group_id=group_id).first():
        return jsonify({"error": "Already in group"}), 400
    m = Membership(user_id=user_id, group_id=group_id)
    db.session.add(m)
    db.session.commit()
    return jsonify({"success": True, "group": group_to_dict(group)})

# ---------- get single group ----------
@app.route("/api/groups/<group_id>", methods=["GET"])
def get_group(group_id):
    gid = group_id.strip().upper()
    group = Group.query.get(gid)
    if not group:
        return jsonify({"error": "Group not found"}), 404
    return jsonify({"group": group_to_dict(group)})

# ---------- get user's groups ----------
@app.route("/api/users/<int:user_id>/groups", methods=["GET"])
def user_groups(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "user not found"}), 404
    groups = []
    for m in user.memberships:
        g = Group.query.get(m.group_id)
        if g:
            groups.append({
                "id": g.id,
                "name": g.name,
                "description": g.description,
                "owner_id": g.owner_id
            })
    return jsonify({"groups": groups})

# ---------- delete group ----------
@app.route("/api/groups/<group_id>", methods=["DELETE"])
def delete_group(group_id):
    data = request.get_json(force=True) or {}
    user_id = data.get("user_id")
    gid = group_id.strip().upper()
    group = Group.query.filter_by(id=gid, owner_id=user_id).first()
    if not group:
        return jsonify({"error": "Unauthorized or group not found"}), 403
    # delete files
    for n in group.notes:
        try:
            os.remove(os.path.join(app.config["UPLOAD_FOLDER"], n.filename))
        except Exception:
            pass
    # delete DB objects
    Note.query.filter_by(group_id=gid).delete()
    Membership.query.filter_by(group_id=gid).delete()
    db.session.delete(group)
    db.session.commit()
    return jsonify({"success": True})

# ---------- remove member (owner only) ----------
@app.route("/api/groups/<group_id>/remove-member", methods=["POST"])
def remove_member(group_id):
    data = request.json or {}
    user_id = data.get("user_id")        # requester (must be owner)
    member_id = data.get("member_id")    # member to remove
    gid = group_id.strip().upper()
    group = Group.query.get(gid)
    if not group or group.owner_id != user_id:
        return jsonify({"error": "Unauthorized"}), 403
    # remove membership
    m = Membership.query.filter_by(user_id=member_id, group_id=gid).first()
    if not m:
        return jsonify({"error": "Member not in group"}), 400
    db.session.delete(m)
    db.session.commit()
    return jsonify({"success": True})

# ---------- upload note ----------
@app.route("/api/groups/<group_id>/notes", methods=["POST"])
def upload_note(group_id):
    gid = group_id.strip().upper()
    group = Group.query.get(gid)
    if not group:
        return jsonify({"error": "Group not found"}), 404

    title = request.form.get("title", "")
    details = request.form.get("details", "")
    file = request.files.get("file")

    if not file:
        return jsonify({"error": "file required"}), 400

    unique_name = uuid.uuid4().hex + "_" + file.filename
    path = os.path.join(app.config["UPLOAD_FOLDER"], unique_name)
    file.save(path)

    note = Note(title=title, details=details, filename=unique_name, group_id=gid)
    db.session.add(note)
    db.session.commit()

    return jsonify({
        "success": True,
        "note": {
            "id": note.id,
            "title": note.title,
            "details": note.details,
            "filename": note.filename,
            "file_url": request.host_url.rstrip("/") + "/uploads/" + note.filename
        }
    })


# ---------- delete note ----------
@app.route("/api/groups/<group_id>/notes/<int:note_id>", methods=["DELETE"])
def delete_note(group_id, note_id):
    gid = group_id.strip().upper()
    note = Note.query.filter_by(id=note_id, group_id=gid).first()
    if not note:
        return jsonify({"error": "Note not found"}), 404
    try:
        os.remove(os.path.join(app.config["UPLOAD_FOLDER"], note.filename))
    except Exception:
        pass
    db.session.delete(note)
    db.session.commit()
    return jsonify({"success": True})



@app.route("/api/groups/<group_id>/chat", methods=["GET"])
def get_messages(group_id):
    gid = group_id.strip().upper()
    group = Group.query.get(gid)
    if not group:
        return jsonify({"error": "Group not found"}), 404
    messages = [{
        "id": msg.id,
        "user_id": msg.user.id,
        "username": msg.user.username,
        "message": msg.message,
        "timestamp": msg.timestamp.isoformat()
    } for msg in group.chat_messages]
    return jsonify({"messages": messages})

@app.route("/api/groups/<group_id>/chat", methods=["POST"])
def send_message(group_id):
    data = request.json or {}
    user_id = data.get("user_id")
    message = data.get("message", "").strip()
    gid = group_id.strip().upper()
    
    if not user_id or not message:
        return jsonify({"error": "user_id and message required"}), 400
    
    group = Group.query.get(gid)
    user = User.query.get(user_id)
    if not group or not user:
        return jsonify({"error": "Invalid group or user"}), 400
    
    membership = Membership.query.filter_by(user_id=user_id, group_id=gid).first()
    if not membership:
        return jsonify({"error": "User not a member of the group"}), 403
    
    chat_msg = ChatMessage(group_id=gid, user_id=user_id, message=message)
    db.session.add(chat_msg)
    db.session.commit()
    
    return jsonify({
        "success": True,
        "message": {
            "id": chat_msg.id,
            "user_id": user.id,
            "username": user.username,
            "message": chat_msg.message,
            "timestamp": chat_msg.timestamp.isoformat()
        }
    })

# ---------- serve uploaded files ----------
@app.route("/uploads/<path:filename>", methods=["GET"])
def serve_upload(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename, as_attachment=False)
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)