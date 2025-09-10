from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Exercise(db.Model):
    __tablename__ = 'exercises'
    
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.Integer, db.ForeignKey('sessions.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    weight = db.Column(db.Float)  # Optional weight in lbs/kg
    reps = db.Column(db.Integer)  # Number of repetitions
    sets = db.Column(db.Integer, default=1)  # Number of sets
    exercise_notes = db.Column(db.Text)  # Optional notes for this exercise

    def __repr__(self):
        return f'<Exercise {self.name}>'

    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'name': self.name,
            'weight': self.weight,
            'reps': self.reps,
            'sets': self.sets,
            'exercise_notes': self.exercise_notes
        }

