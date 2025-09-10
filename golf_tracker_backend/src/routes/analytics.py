from flask import Blueprint, request, jsonify, make_response
import csv
import io
import numpy as np
from scipy.stats import pearsonr
from src.models.session import Session, db
from src.models.exercise import Exercise
from src.models.metric import Metric

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/correlations', methods=['GET'])
def calculate_correlations():
    """Calculate correlations between exercises and golf metrics"""
    try:
        # Get all sessions with exercises and metrics
        sessions = Session.query.all()
        
        if len(sessions) < 3:
            return jsonify({
                'error': 'Need at least 3 sessions to calculate meaningful correlations',
                'sessions_count': len(sessions)
            }), 400
        
        correlations = []
        
        # Get unique exercise names
        exercise_names = db.session.query(Exercise.name).distinct().all()
        exercise_names = [name[0] for name in exercise_names]
        
        metric_fields = ['clubhead_speed', 'ball_speed', 'carry_distance', 'total_distance']
        metric_labels = ['Clubhead Speed', 'Ball Speed', 'Carry Distance', 'Total Distance']
        
        for exercise_name in exercise_names:
            # Get exercise data for this exercise type
            exercise_data = []
            metric_data = {field: [] for field in metric_fields}
            
            for session in sessions:
                # Get exercise data for this session
                exercise = Exercise.query.filter_by(
                    session_id=session.id, 
                    name=exercise_name
                ).first()
                
                # Get metrics for this session
                metric = Metric.query.filter_by(session_id=session.id).first()
                
                if exercise and metric:
                    # Use weight if available, otherwise use reps
                    exercise_value = exercise.weight if exercise.weight else exercise.reps
                    if exercise_value:
                        exercise_data.append(float(exercise_value))
                        
                        for field in metric_fields:
                            metric_value = getattr(metric, field)
                            metric_data[field].append(float(metric_value) if metric_value else None)
            
            # Calculate correlations for each metric
            if len(exercise_data) >= 3:
                for i, field in enumerate(metric_fields):
                    valid_pairs = []
                    for j in range(len(exercise_data)):
                        if metric_data[field][j] is not None:
                            valid_pairs.append((exercise_data[j], metric_data[field][j]))
                    
                    if len(valid_pairs) >= 3:
                        x_vals = [pair[0] for pair in valid_pairs]
                        y_vals = [pair[1] for pair in valid_pairs]
                        
                        correlation, p_value = pearsonr(x_vals, y_vals)
                        
                        # Determine correlation strength
                        abs_corr = abs(correlation)
                        if abs_corr >= 0.7:
                            strength = 'Strong Positive' if correlation > 0 else 'Strong Negative'
                        elif abs_corr >= 0.4:
                            strength = 'Moderate Positive' if correlation > 0 else 'Moderate Negative'
                        else:
                            strength = 'Weak Positive' if correlation > 0 else 'Weak Negative'
                        
                        correlations.append({
                            'exercise': f"{exercise_name} {'Weight' if any(ex.weight for ex in Exercise.query.filter_by(name=exercise_name).all()) else 'Reps'}",
                            'metric': metric_labels[i],
                            'correlation': round(correlation, 3),
                            'strength': strength,
                            'sessions': len(valid_pairs),
                            'p_value': round(p_value, 3)
                        })
        
        # Sort by absolute correlation value
        correlations.sort(key=lambda x: abs(x['correlation']), reverse=True)
        
        return jsonify(correlations)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/trends', methods=['GET'])
def get_trends():
    """Get trend data for charts"""
    try:
        exercise_name = request.args.get('exercise', 'Hack Squat')
        metric_field = request.args.get('metric', 'clubhead_speed')
        
        # Get sessions ordered by date
        sessions = Session.query.order_by(Session.date).all()
        
        trend_data = []
        for session in sessions:
            exercise = Exercise.query.filter_by(
                session_id=session.id,
                name=exercise_name
            ).first()
            
            metric = Metric.query.filter_by(session_id=session.id).first()
            
            if exercise and metric:
                exercise_value = exercise.weight if exercise.weight else exercise.reps
                metric_value = getattr(metric, metric_field)
                
                if exercise_value and metric_value:
                    trend_data.append({
                        'date': session.date,
                        'exercise_value': float(exercise_value),
                        'metric_value': float(metric_value),
                        'exercise_name': exercise_name,
                        'metric_name': metric_field.replace('_', ' ').title()
                    })
        
        return jsonify(trend_data)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/export', methods=['GET'])
def export_data():
    """Export all data to CSV format"""
    try:
        format_type = request.args.get('format', 'csv')
        
        if format_type != 'csv':
            return jsonify({'error': 'Only CSV format is currently supported'}), 400
        
        # Create CSV data
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write headers
        headers = [
            'Session Date', 'Session Notes', 'Exercise Name', 'Weight (lbs)', 
            'Reps', 'Sets', 'Exercise Notes', 'Clubhead Speed (mph)', 
            'Ball Speed (mph)', 'Carry Distance (yards)', 'Total Distance (yards)'
        ]
        writer.writerow(headers)
        
        # Get all sessions
        sessions = Session.query.order_by(Session.date).all()
        
        for session in sessions:
            exercises = Exercise.query.filter_by(session_id=session.id).all()
            metrics = Metric.query.filter_by(session_id=session.id).all()
            
            # Get first metric (assuming one metric per session)
            metric = metrics[0] if metrics else None
            
            if exercises:
                for exercise in exercises:
                    row = [
                        session.date,
                        session.notes or '',
                        exercise.name,
                        exercise.weight or '',
                        exercise.reps or '',
                        exercise.sets or 1,
                        exercise.exercise_notes or '',
                        metric.clubhead_speed if metric else '',
                        metric.ball_speed if metric else '',
                        metric.carry_distance if metric else '',
                        metric.total_distance if metric else ''
                    ]
                    writer.writerow(row)
            else:
                # Session with no exercises but possibly metrics
                row = [
                    session.date,
                    session.notes or '',
                    '', '', '', '', '',  # Empty exercise fields
                    metric.clubhead_speed if metric else '',
                    metric.ball_speed if metric else '',
                    metric.carry_distance if metric else '',
                    metric.total_distance if metric else ''
                ]
                writer.writerow(row)
        
        # Create response
        output.seek(0)
        response = make_response(output.getvalue())
        response.headers['Content-Type'] = 'text/csv'
        response.headers['Content-Disposition'] = 'attachment; filename=golf_tracker_data.csv'
        
        return response
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@analytics_bp.route('/insights', methods=['GET'])
def get_insights():
    """Generate AI-powered insights based on user data"""
    try:
        sessions = Session.query.all()
        
        if len(sessions) < 3:
            return jsonify({
                'insights': [],
                'message': 'Need more data to generate insights'
            })
        
        insights = []
        
        # Calculate correlations for insights
        correlations_response = calculate_correlations()
        if correlations_response[1] == 200:  # Success
            correlations = correlations_response[0].get_json()
            
            # Find strongest correlation
            if correlations:
                strongest = max(correlations, key=lambda x: abs(x['correlation']))
                if abs(strongest['correlation']) >= 0.7:
                    insights.append({
                        'type': 'strong_correlation',
                        'title': 'Strong Correlation Found',
                        'message': f"Your {strongest['exercise']} shows a strong {'positive' if strongest['correlation'] > 0 else 'negative'} correlation ({strongest['correlation']}) with {strongest['metric']}. {'Continue focusing on this exercise for maximum impact.' if strongest['correlation'] > 0 else 'Consider adjusting this exercise approach.'}",
                        'color': 'green' if strongest['correlation'] > 0 else 'red'
                    })
        
        # Analyze trends
        recent_sessions = Session.query.order_by(Session.date.desc()).limit(5).all()
        if len(recent_sessions) >= 3:
            clubhead_speeds = []
            for session in reversed(recent_sessions):
                metric = Metric.query.filter_by(session_id=session.id).first()
                if metric and metric.clubhead_speed:
                    clubhead_speeds.append(metric.clubhead_speed)
            
            if len(clubhead_speeds) >= 3:
                speed_change = clubhead_speeds[-1] - clubhead_speeds[0]
                if speed_change > 1:
                    insights.append({
                        'type': 'trend_analysis',
                        'title': 'Trend Analysis',
                        'message': f"Your clubhead speed has increased by {speed_change:.1f} mph over the last {len(clubhead_speeds)} sessions. Keep up the consistent training!",
                        'color': 'blue'
                    })
                elif speed_change < -1:
                    insights.append({
                        'type': 'trend_analysis',
                        'title': 'Trend Analysis',
                        'message': f"Your clubhead speed has decreased by {abs(speed_change):.1f} mph over the last {len(clubhead_speeds)} sessions. Consider reviewing your training approach.",
                        'color': 'yellow'
                    })
        
        # General recommendations
        exercise_variety = db.session.query(Exercise.name).distinct().count()
        if exercise_variety < 3:
            insights.append({
                'type': 'recommendation',
                'title': 'Recommendation',
                'message': 'Consider adding more exercise variety to your routine. Different exercises can target various aspects of golf performance.',
                'color': 'yellow'
            })
        
        return jsonify({'insights': insights})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

