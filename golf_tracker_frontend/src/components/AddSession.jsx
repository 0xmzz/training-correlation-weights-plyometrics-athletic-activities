import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Plus, Minus, Save, Dumbbell, Target } from 'lucide-react'

const AddSession = () => {
  const [sessionData, setSessionData] = useState({
    date: new Date().toISOString().split('T')[0],
    notes: ''
  })

  const [exercises, setExercises] = useState([
    { name: '', weight: '', reps: '', sets: 1, exercise_notes: '' }
  ])

  const [metrics, setMetrics] = useState({
    clubhead_speed: '',
    ball_speed: '',
    carry_distance: '',
    total_distance: ''
  })

  const [saving, setSaving] = useState(false)

  const addExercise = () => {
    setExercises([...exercises, { name: '', weight: '', reps: '', sets: 1, exercise_notes: '' }])
  }

  const removeExercise = (index) => {
    if (exercises.length > 1) {
      setExercises(exercises.filter((_, i) => i !== index))
    }
  }

  const updateExercise = (index, field, value) => {
    const updated = exercises.map((exercise, i) => 
      i === index ? { ...exercise, [field]: value } : exercise
    )
    setExercises(updated)
  }

  const updateMetrics = (field, value) => {
    setMetrics({ ...metrics, [field]: value })
  }

  const handleSave = async () => {
    setSaving(true)
    
    // Validate required fields
    const validExercises = exercises.filter(ex => ex.name.trim() !== '')
    if (validExercises.length === 0) {
      alert('Please add at least one exercise')
      setSaving(false)
      return
    }

    // Simulate API call
    setTimeout(() => {
      console.log('Session saved:', {
        session: sessionData,
        exercises: validExercises,
        metrics: metrics
      })
      
      // Reset form
      setSessionData({
        date: new Date().toISOString().split('T')[0],
        notes: ''
      })
      setExercises([{ name: '', weight: '', reps: '', sets: 1, exercise_notes: '' }])
      setMetrics({
        clubhead_speed: '',
        ball_speed: '',
        carry_distance: '',
        total_distance: ''
      })
      
      setSaving(false)
      alert('Session saved successfully!')
    }, 1000)
  }

  const commonExercises = [
    'Hack Squat', 'Deadlift', 'Single-Leg Jumps', 'Medicine Ball Throws',
    'Rotational Throws', 'Cable Rotations', 'Lat Pulldowns', 'Squats'
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Add New Session</h2>
        <p className="text-gray-600">Log your workout and golf performance data</p>
      </div>

      {/* Session Details */}
      <Card>
        <CardHeader>
          <CardTitle>Session Details</CardTitle>
          <CardDescription>Basic information about your training session</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={sessionData.date}
                onChange={(e) => setSessionData({ ...sessionData, date: e.target.value })}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Session Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="How did the session feel? Any observations..."
              value={sessionData.notes}
              onChange={(e) => setSessionData({ ...sessionData, notes: e.target.value })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Exercises */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5" />
                Exercises
              </CardTitle>
              <CardDescription>Add the exercises you performed</CardDescription>
            </div>
            <Button onClick={addExercise} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Exercise
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Common Exercises */}
          <div>
            <Label className="text-sm font-medium">Quick Add:</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {commonExercises.map((exercise) => (
                <Badge
                  key={exercise}
                  variant="outline"
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                  onClick={() => {
                    const emptyIndex = exercises.findIndex(ex => ex.name === '')
                    if (emptyIndex !== -1) {
                      updateExercise(emptyIndex, 'name', exercise)
                    } else {
                      setExercises([...exercises, { name: exercise, weight: '', reps: '', sets: 1, exercise_notes: '' }])
                    }
                  }}
                >
                  {exercise}
                </Badge>
              ))}
            </div>
          </div>

          {/* Exercise Forms */}
          {exercises.map((exercise, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-medium">Exercise {index + 1}</h4>
                {exercises.length > 1 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeExercise(index)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor={`exercise-name-${index}`}>Exercise Name *</Label>
                  <Input
                    id={`exercise-name-${index}`}
                    placeholder="e.g., Hack Squat"
                    value={exercise.name}
                    onChange={(e) => updateExercise(index, 'name', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor={`exercise-weight-${index}`}>Weight (lbs)</Label>
                  <Input
                    id={`exercise-weight-${index}`}
                    type="number"
                    placeholder="Optional"
                    value={exercise.weight}
                    onChange={(e) => updateExercise(index, 'weight', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor={`exercise-reps-${index}`}>Reps</Label>
                  <Input
                    id={`exercise-reps-${index}`}
                    type="number"
                    placeholder="e.g., 8"
                    value={exercise.reps}
                    onChange={(e) => updateExercise(index, 'reps', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor={`exercise-sets-${index}`}>Sets</Label>
                  <Input
                    id={`exercise-sets-${index}`}
                    type="number"
                    placeholder="e.g., 3"
                    value={exercise.sets}
                    onChange={(e) => updateExercise(index, 'sets', e.target.value)}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor={`exercise-notes-${index}`}>Exercise Notes</Label>
                <Input
                  id={`exercise-notes-${index}`}
                  placeholder="e.g., Felt heavy, good form"
                  value={exercise.exercise_notes}
                  onChange={(e) => updateExercise(index, 'exercise_notes', e.target.value)}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Golf Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Golf Performance Metrics
          </CardTitle>
          <CardDescription>Record your golf performance data (all optional)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="clubhead-speed">Clubhead Speed (mph)</Label>
              <Input
                id="clubhead-speed"
                type="number"
                placeholder="e.g., 118"
                value={metrics.clubhead_speed}
                onChange={(e) => updateMetrics('clubhead_speed', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="ball-speed">Ball Speed (mph)</Label>
              <Input
                id="ball-speed"
                type="number"
                placeholder="e.g., 165"
                value={metrics.ball_speed}
                onChange={(e) => updateMetrics('ball_speed', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="carry-distance">Carry Distance (yards)</Label>
              <Input
                id="carry-distance"
                type="number"
                placeholder="e.g., 285"
                value={metrics.carry_distance}
                onChange={(e) => updateMetrics('carry_distance', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="total-distance">Total Distance (yards)</Label>
              <Input
                id="total-distance"
                type="number"
                placeholder="e.g., 310"
                value={metrics.total_distance}
                onChange={(e) => updateMetrics('total_distance', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Saving...' : 'Save Session'}
        </Button>
      </div>
    </div>
  )
}

export default AddSession

