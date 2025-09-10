from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Metric(db.Model):
    __tablename__ = 'metrics'
    
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.Integer, db.ForeignKey('sessions.id'), nullable=False)
    clubhead_speed = db.Column(db.Float)  # mph
    ball_speed = db.Column(db.Float)  # mph
    carry_distance = db.Column(db.Float)  # yards
    total_distance = db.Column(db.Float)  # yards

    def __repr__(self):
        return f'<Metric Session {self.session_id}>'

    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'clubhead_speed': self.clubhead_speed,
            'ball_speed': self.ball_speed,
            'carry_distance': self.carry_distance,
            'total_distance': self.total_distance
        }

