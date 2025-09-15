from db import db

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    memberships = db.relationship("Membership", back_populates="user", cascade="all, delete-orphan")

class ChatMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    group_id = db.Column(db.String(6), db.ForeignKey("group.id"))
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"))
    message = db.Column(db.String(1000))
    timestamp = db.Column(db.DateTime, default=db.func.current_timestamp())

    group = db.relationship("Group", back_populates="chat_messages")
    user = db.relationship("User")

# Add the relationship in Group model:
class Group(db.Model):
    id = db.Column(db.String(6), primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    description = db.Column(db.String(300))
    owner_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)

    members = db.relationship("Membership", back_populates="group", cascade="all, delete-orphan")
    notes = db.relationship("Note", back_populates="group", cascade="all, delete-orphan")
    chat_messages = db.relationship("ChatMessage", back_populates="group", cascade="all, delete-orphan")

class Membership(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"))
    group_id = db.Column(db.String(6), db.ForeignKey("group.id"))
    user = db.relationship("User", back_populates="memberships")
    group = db.relationship("Group", back_populates="members")

class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200))
    details = db.Column(db.String(1000))
    filename = db.Column(db.String(300))  # stored filename
    group_id = db.Column(db.String(6), db.ForeignKey("group.id"))
    group = db.relationship("Group", back_populates="notes")