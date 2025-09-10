from flask import Blueprint, request, jsonify
from src.models.session import Session, db
from src.models.exercise import Exercise
from src.models.metric import Metric
from datetime import datetime

sessions_bp = Blueprint('sessions', __name__)

@sessions_bp.route('/sessions', methods=['GET'])
def get_sessions():
    """Get all sessions with summary data"""
    try:
        sessions = Session.query.order_by(Session.date.desc()).all()
        return jsonify([session.to_dict_summary() for session in sessions])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/sessions/<int:session_id>', methods=['GET'])
def get_session(session_id):
    """Get a specific session with full details"""
    try:
        session = Session.query.get_or_404(session_id)
        return jsonify(session.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/sessions', methods=['POST'])
def create_session():
    """Create a new session"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('date'):
            return jsonify({'error': 'Date is required'}), 400
        
        # Create new session
        session = Session(
            date=data['date'],
            notes=data.get('notes', '')
        )
        
        db.session.add(session)
        db.session.commit()
        
        return jsonify(session.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/sessions/<int:session_id>', methods=['PUT'])
def update_session(session_id):
    """Update an existing session"""
    try:
        session = Session.query.get_or_404(session_id)
        data = request.get_json()
        
        if 'date' in data:
            session.date = data['date']
        if 'notes' in data:
            session.notes = data['notes']
        
        db.session.commit()
        return jsonify(session.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/sessions/<int:session_id>', methods=['DELETE'])
def delete_session(session_id):
    """Delete a session and all associated exercises and metrics"""
    try:
        session = Session.query.get_or_404(session_id)
        db.session.delete(session)
        db.session.commit()
        return jsonify({'message': 'Session deleted successfully'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/sessions/<int:session_id>/exercises', methods=['GET'])
def get_session_exercises(session_id):
    """Get all exercises for a specific session"""
    try:
        session = Session.query.get_or_404(session_id)
        exercises = Exercise.query.filter_by(session_id=session_id).all()
        return jsonify([exercise.to_dict() for exercise in exercises])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/sessions/<int:session_id>/exercises', methods=['POST'])
def add_exercise_to_session(session_id):
    """Add an exercise to a session"""
    try:
        session = Session.query.get_or_404(session_id)
        data = request.get_json()
        
        # Validate required fields
        if not data.get('name'):
            return jsonify({'error': 'Exercise name is required'}), 400
        
        exercise = Exercise(
            session_id=session_id,
            name=data['name'],
            weight=data.get('weight'),
            reps=data.get('reps'),
            sets=data.get('sets', 1),
            exercise_notes=data.get('exercise_notes', '')
        )
        
        db.session.add(exercise)
        db.session.commit()
        
        return jsonify(exercise.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/sessions/<int:session_id>/metrics', methods=['GET'])
def get_session_metrics(session_id):
    """Get metrics for a specific session"""
    try:
        session = Session.query.get_or_404(session_id)
        metrics = Metric.query.filter_by(session_id=session_id).all()
        return jsonify([metric.to_dict() for metric in metrics])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/sessions/<int:session_id>/metrics', methods=['POST'])
def add_metrics_to_session(session_id):
    """Add metrics to a session"""
    try:
        session = Session.query.get_or_404(session_id)
        data = request.get_json()
        
        # Delete existing metrics for this session (only one set of metrics per session)
        existing_metrics = Metric.query.filter_by(session_id=session_id).all()
        for metric in existing_metrics:
            db.session.delete(metric)
        
        metric = Metric(
            session_id=session_id,
            clubhead_speed=data.get('clubhead_speed'),
            ball_speed=data.get('ball_speed'),
            carry_distance=data.get('carry_distance'),
            total_distance=data.get('total_distance')
        )
        
        db.session.add(metric)
        db.session.commit()
        
        return jsonify(metric.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

