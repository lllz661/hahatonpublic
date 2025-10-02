from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Formula(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)   # Название
    expression = db.Column(db.String(500), nullable=False)  # Формула (LaTeX)
    description = db.Column(db.String(500), nullable=True)  # Пояснение
