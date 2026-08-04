import * as React from 'react'
import { motion } from 'framer-motion'
import { Card, CardHeader, CardTitle, CardContent, EmptyState, Button } from '@/components/ui'
import { TrendingUp, Download, Filter, BookOpen, CheckSquare, Wallet, Clock } from 'lucide-react'

export function ReportsPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text">Reports</h1>
          <p className="text-muted mt-1">Beautiful analytics and insights across all your student data.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="primary" size="lg">
            <Download className="h-5 w-5" aria-hidden="true" />
            Export Report
          </Button>
          <Button variant="outline" size="lg">
            <Filter className="h-5 w-5" aria-hidden="true" />
            Customize
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-text">Overall Progress</span>
                <span className="text-muted">—</span>
              </div>
              <div className="h-3 bg-border-light rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: '0%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-text">Productivity Score</span>
                <span className="text-muted">—</span>
              </div>
              <div className="h-3 bg-border-light rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: '0%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-text">Consistency</span>
                <span className="text-muted">—</span>
              </div>
              <div className="h-3 bg-border-light rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: '0%' }} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle>Key Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl bg-border-light text-center">
              <p className="text-4xl font-bold text-text">0</p>
              <p className="text-sm text-muted">Days Tracked</p>
            </div>
            <div className="p-4 rounded-xl bg-border-light text-center">
              <p className="text-4xl font-bold text-text">0</p>
              <p className="text-sm text-muted">Total Hours</p>
            </div>
            <div className="p-4 rounded-xl bg-border-light text-center">
              <p className="text-4xl font-bold text-text">0</p>
              <p className="text-sm text-muted">Tasks Done</p>
            </div>
            <div className="p-4 rounded-xl bg-border-light text-center">
              <p className="text-4xl font-bold text-text">0</p>
              <p className="text-sm text-muted">Saved</p>
            </div>
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle>Quick Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 rounded-xl bg-primary-light border border-primary/20">
              <p className="text-sm text-primary">Start tracking to see insights</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-light border border-blue-200">
              <p className="text-sm text-blue-700">Add study sessions for productivity trends</p>
            </div>
            <div className="p-3 rounded-xl bg-green-light border border-green-200">
              <p className="text-sm text-green-700">Mark attendance for prediction accuracy</p>
            </div>
            <div className="p-3 rounded-xl bg-orange-light border border-orange-200">
              <p className="text-sm text-orange-700">Log expenses for budget analysis</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle>Attendance Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><TrendingUp className="h-8 w-8 text-muted" /></div>}
              title="No attendance data"
              description="Mark attendance to see weekly/monthly trends and predictions."
            />
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle>Study Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><BookOpen className="h-8 w-8 text-muted" /></div>}
              title="No study data"
              description="Log study sessions to see subject breakdown, peak hours, and streaks."
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle>Task Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><CheckSquare className="h-8 w-8 text-muted" /></div>}
              title="No task data"
              description="Complete tasks to see completion rates, velocity, and patterns."
            />
          </CardContent>
        </Card>

        <Card variant="hover" padding="lg">
          <CardHeader>
            <CardTitle>Financial Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><Wallet className="h-8 w-8 text-muted" /></div>}
              title="No financial data"
              description="Track expenses to see spending patterns, category breakdown, and savings rate."
            />
          </CardContent>
        </Card>
      </div>

      <Card variant="hover" padding="lg">
        <CardHeader>
          <CardTitle>Time Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={<div className="w-16 h-16 rounded-2xl bg-border-light flex items-center justify-center"><Clock className="h-8 w-8 text-muted" /></div>}
            title="No time data"
            description="See how you spend your time across classes, study, and activities."
          />
        </CardContent>
      </Card>
    </motion.div>
  )
}
