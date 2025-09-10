import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter } from 'recharts'
import { TrendingUp, TrendingDown, BarChart3, Download, AlertCircle } from 'lucide-react'

const Analytics = () => {
  const [correlations, setCorrelations] = useState([])
  const [chartData, setChartData] = useState([])
  const [selectedExercise, setSelectedExercise] = useState('hack_squat')
  const [selectedMetric, setSelectedMetric] = useState('clubhead_speed')
  const [loading, setLoading] = useState(true)

  // Mock data for correlations and charts
  useEffect(() => {
    setTimeout(() => {
      setCorrelations([
        {
          exercise: 'Hack Squat Weight',
          metric: 'Clubhead Speed',
          correlation: 0.78,
          strength: 'Strong Positive',
          sessions: 8
        },
        {
          exercise: 'Deadlift Weight',
          metric: 'Clubhead Speed',
          correlation: 0.65,
          strength: 'Moderate Positive',
          sessions: 6
        },
        {
          exercise: 'Single-Leg Jumps Reps',
          metric: 'Ball Speed',
          correlation: 0.42,
          strength: 'Weak Positive',
          sessions: 5
        },
        {
          exercise: 'Medicine Ball Throws Weight',
          metric: 'Total Distance',
          correlation: 0.71,
          strength: 'Strong Positive',
          sessions: 4
        }
      ])

      setChartData([
        { date: '2024-09-01', hackSquatWeight: 185, clubheadSpeed: 115, ballSpeed: 160, totalDistance: 295 },
        { date: '2024-09-03', hackSquatWeight: 190, clubheadSpeed: 116, ballSpeed: 162, totalDistance: 300 },
        { date: '2024-09-05', hackSquatWeight: 195, clubheadSpeed: 117, ballSpeed: 164, totalDistance: 305 },
        { date: '2024-09-08', hackSquatWeight: 195, clubheadSpeed: 117, ballSpeed: 163, totalDistance: 302 },
        { date: '2024-09-10', hackSquatWeight: 200, clubheadSpeed: 118, ballSpeed: 165, totalDistance: 310 }
      ])

      setLoading(false)
    }, 1000)
  }, [])

  const getCorrelationColor = (correlation) => {
    const abs = Math.abs(correlation)
    if (abs >= 0.7) return 'text-green-600'
    if (abs >= 0.4) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getCorrelationIcon = (correlation) => {
    return correlation > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />
  }

  const exportData = () => {
    // Mock export functionality
    alert('Data export functionality would be implemented here')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Calculating correlations...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics & Correlations</h2>
          <p className="text-gray-600">Discover how your training impacts your golf performance</p>
        </div>
        <Button onClick={exportData} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Data
        </Button>
      </div>

      {/* Correlation Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Correlation Analysis
          </CardTitle>
          <CardDescription>
            Statistical relationships between your exercises and golf performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          {correlations.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-gray-500">
              <div className="text-center">
                <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                <p>Need at least 3-5 sessions to calculate meaningful correlations</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              {correlations.map((corr, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={getCorrelationColor(corr.correlation)}>
                      {getCorrelationIcon(corr.correlation)}
                    </div>
                    <div>
                      <div className="font-medium">
                        {corr.exercise} → {corr.metric}
                      </div>
                      <div className="text-sm text-gray-600">
                        Based on {corr.sessions} sessions
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${getCorrelationColor(corr.correlation)}`}>
                      {corr.correlation > 0 ? '+' : ''}{corr.correlation.toFixed(2)}
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {corr.strength}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trend Charts */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Trends</CardTitle>
          <CardDescription>Track your progress over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Chart Controls */}
            <div className="flex gap-4">
              <div>
                <label className="text-sm font-medium">Exercise:</label>
                <Select value={selectedExercise} onValueChange={setSelectedExercise}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hack_squat">Hack Squat Weight</SelectItem>
                    <SelectItem value="deadlift">Deadlift Weight</SelectItem>
                    <SelectItem value="single_leg_jumps">Single-Leg Jumps</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Golf Metric:</label>
                <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="clubhead_speed">Clubhead Speed</SelectItem>
                    <SelectItem value="ball_speed">Ball Speed</SelectItem>
                    <SelectItem value="total_distance">Total Distance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Line Chart */}
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="hackSquatWeight" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    name="Hack Squat Weight (lbs)"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="clubheadSpeed" 
                    stroke="#82ca9d" 
                    strokeWidth={2}
                    name="Clubhead Speed (mph)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scatter Plot */}
      <Card>
        <CardHeader>
          <CardTitle>Correlation Visualization</CardTitle>
          <CardDescription>Scatter plot showing the relationship between exercise and performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="hackSquatWeight" 
                  name="Hack Squat Weight"
                  unit="lbs"
                />
                <YAxis 
                  dataKey="clubheadSpeed" 
                  name="Clubhead Speed"
                  unit="mph"
                />
                <Tooltip 
                  formatter={(value, name) => [value, name]}
                  labelFormatter={() => ''}
                />
                <Scatter 
                  dataKey="clubheadSpeed" 
                  fill="#8884d8"
                  name="Clubhead Speed vs Hack Squat Weight"
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Key Insights</CardTitle>
          <CardDescription>AI-powered recommendations based on your data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="font-medium text-green-800">Strong Correlation Found</div>
              <div className="text-sm text-green-700">
                Your Hack Squat weight shows a strong positive correlation (0.78) with clubhead speed. 
                Continue focusing on this exercise for maximum impact.
              </div>
            </div>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="font-medium text-blue-800">Trend Analysis</div>
              <div className="text-sm text-blue-700">
                Your clubhead speed has increased by 3 mph over the last 5 sessions. 
                Keep up the consistent training!
              </div>
            </div>
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="font-medium text-yellow-800">Recommendation</div>
              <div className="text-sm text-yellow-700">
                Consider adding more rotational exercises to improve ball speed correlation.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Analytics

