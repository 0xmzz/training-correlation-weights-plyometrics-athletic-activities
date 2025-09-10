from flask import Blueprint, request, jsonify
from src.models.exercise import Exercise, db

exercises_bp = Blueprint('exercises', __name__)

@exercises_bp.route('/exercises/<int:exercise_id>', methods=['GET'])
def get_exercise(exercise_id):
    """Get a specific exercise"""
    try:
        exercise = Exercise.query.get_or_404(exercise_id)
        return jsonify(exercise.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@exercises_bp.route('/exercises/<int:exercise_id>', methods=['PUT'])
def update_exercise(exercise_id):
    """Update an existing exercise"""
    try:
        exercise = Exercise.query.get_or_404(exercise_id)
        data = request.get_json()
        
        if 'name' in data:
            exercise.name = data['name']
        if 'weight' in data:
            exercise.weight = data['weight']
        if 'reps' in data:
            exercise.reps = data['reps']
        if 'sets' in data:
            exercise.sets = data['sets']
        if 'exercise_notes' in data:
            exercise.exercise_notes = data['exercise_notes']
        
        db.session.commit()
        return jsonify(exercise.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@exercises_bp.route('/exercises/<int:exercise_id>', methods=['DELETE'])
def delete_exercise(exercise_id):
    """Delete an exercise"""
    try:
        exercise = Exercise.query.get_or_404(exercise_id)
        db.session.delete(exercise)
        db.session.commit()
        return jsonify({'message': 'Exercise deleted successfully'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

