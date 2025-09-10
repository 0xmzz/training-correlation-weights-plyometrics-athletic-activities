from flask import Blueprint, request, jsonify
from src.models.metric import Metric, db

metrics_bp = Blueprint('metrics', __name__)

@metrics_bp.route('/metrics/<int:metric_id>', methods=['GET'])
def get_metric(metric_id):
    """Get a specific metric"""
    try:
        metric = Metric.query.get_or_404(metric_id)
        return jsonify(metric.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@metrics_bp.route('/metrics/<int:metric_id>', methods=['PUT'])
def update_metric(metric_id):
    """Update an existing metric"""
    try:
        metric = Metric.query.get_or_404(metric_id)
        data = request.get_json()
        
        if 'clubhead_speed' in data:
            metric.clubhead_speed = data['clubhead_speed']
        if 'ball_speed' in data:
            metric.ball_speed = data['ball_speed']
        if 'carry_distance' in data:
            metric.carry_distance = data['carry_distance']
        if 'total_distance' in data:
            metric.total_distance = data['total_distance']
        
        db.session.commit()
        return jsonify(metric.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@metrics_bp.route('/metrics/<int:metric_id>', methods=['DELETE'])
def delete_metric(metric_id):
    """Delete a metric"""
    try:
        metric = Metric.query.get_or_404(metric_id)
        db.session.delete(metric)
        db.session.commit()
        return jsonify({'message': 'Metric deleted successfully'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

