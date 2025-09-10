import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Calendar, Dumbbell, Target, Trash2, Edit } from 'lucide-react'

const Dashboard = () => {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedSession, setSelectedSession] = useState(null)

  // Mock data for now - will be replaced with API calls
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setSessions([
        {
          id: 1,
          date: '2024-09-10',
          notes: 'Great workout session',
          exercise_count: 3,
          has_metrics: true,
          exercises: [
            { name: 'Hack Squat', weight: 200, reps: 8, sets: 3 },
            { name: 'Single-Leg Jumps', weight: null, reps: 10, sets: 2 },
            { name: 'Deadlift', weight: 185, reps: 5, sets: 3 }
          ],
          metrics: [
            { clubhead_speed: 118, ball_speed: 165, carry_distance: 285, total_distance: 310 }
          ]
        },
        {
          id: 2,
          date: '2024-09-08',
          notes: 'Focus on form',
          exercise_count: 2,
          has_metrics: false,
          exercises: [
            { name: 'Hack Squat', weight: 195, reps: 10, sets: 3 },
            { name: 'Medicine Ball Throws', weight: 15, reps: 12, sets: 3 }
          ],
          metrics: []
        }
      ])
      setLoading(false)
    }, 1000)
  }, [])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading sessions...</div>
      </div>
    )
  }

  if (sessions.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center h-64">
          <Calendar className="h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No sessions yet</h3>
          <p className="text-gray-600 text-center mb-4">
            Start tracking your workouts and golf performance by adding your first session.
          </p>
          <Button>Add Your First Session</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Your Sessions</h2>
        <Badge variant="secondary">{sessions.length} sessions</Badge>
      </div>

      <div className="grid gap-4">
        {sessions.map((session) => (
          <Card key={session.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    {formatDate(session.date)}
                  </CardTitle>
                  <CardDescription>{session.notes || 'No notes'}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Exercises Summary */}
                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-2">
                    <Dumbbell className="h-4 w-4" />
                    Exercises ({session.exercise_count})
                  </h4>
                  {session.exercises && session.exercises.length > 0 ? (
                    <div className="space-y-1">
                      {session.exercises.map((exercise, idx) => (
                        <div key={idx} className="text-sm text-gray-600">
                          {exercise.name}: {exercise.weight ? `${exercise.weight}lbs` : 'bodyweight'} × {exercise.reps} reps
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">No exercises recorded</div>
                  )}
                </div>

                {/* Metrics Summary */}
                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-2">
                    <Target className="h-4 w-4" />
                    Golf Metrics
                  </h4>
                  {session.has_metrics && session.metrics && session.metrics.length > 0 ? (
                    <div className="space-y-1">
                      {session.metrics.map((metric, idx) => (
                        <div key={idx} className="text-sm space-y-1">
                          {metric.clubhead_speed && (
                            <div className="text-gray-600">
                              Clubhead Speed: <span className="font-medium">{metric.clubhead_speed} mph</span>
                            </div>
                          )}
                          {metric.ball_speed && (
                            <div className="text-gray-600">
                              Ball Speed: <span className="font-medium">{metric.ball_speed} mph</span>
                            </div>
                          )}
                          {metric.total_distance && (
                            <div className="text-gray-600">
                              Total Distance: <span className="font-medium">{metric.total_distance} yards</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">No metrics recorded</div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default Dashboard

