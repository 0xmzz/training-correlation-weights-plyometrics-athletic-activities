from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Session(db.Model):
    __tablename__ = 'sessions'
    
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.String(10), nullable=False)  # YYYY-MM-DD format
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f'<Session {self.date}>'

    def to_dict(self):
        from src.models.exercise import Exercise
        from src.models.metric import Metric
        
        exercises = Exercise.query.filter_by(session_id=self.id).all()
        metrics = Metric.query.filter_by(session_id=self.id).all()
        
        return {
            'id': self.id,
            'date': self.date,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'exercises': [exercise.to_dict() for exercise in exercises],
            'metrics': [metric.to_dict() for metric in metrics]
        }

    def to_dict_summary(self):
        """Return a summary without exercises and metrics for list views"""
        from src.models.exercise import Exercise
        from src.models.metric import Metric
        
        exercise_count = Exercise.query.filter_by(session_id=self.id).count()
        metric_count = Metric.query.filter_by(session_id=self.id).count()
        
        return {
            'id': self.id,
            'date': self.date,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'exercise_count': exercise_count,
            'has_metrics': metric_count > 0
        }

