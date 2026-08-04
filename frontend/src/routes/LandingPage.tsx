import * as React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button, Card } from '@/components/ui'
import { LayoutDashboard, CalendarCheck, BookOpen, CheckSquare, Wallet, Calendar, FileText, ClipboardList, BarChart3, ArrowRight, GitBranch } from 'lucide-react'

const features = [
  { icon: LayoutDashboard, title: 'Dashboard', description: 'Your personal command center with an overview of everything that matters.' },
  { icon: CalendarCheck, title: 'Attendance', description: 'Track lecture attendance with beautiful visualizations and predictions.' },
  { icon: BookOpen, title: 'Study Planner', description: 'Plan study sessions, track progress, and achieve your learning goals.' },
  { icon: CheckSquare, title: 'Smart Todo', description: 'Organize tasks with priorities, due dates, and habit tracking.' },
  { icon: Wallet, title: 'Personal Finance', description: 'Manage expenses, budgets, savings, and shared balances with friends.' },
  { icon: Calendar, title: 'Calendar', description: 'Unified view of classes, assignments, exams, and personal events.' },
  { icon: FileText, title: 'Notes', description: 'Rich text notes with tags, search, and organization.' },
  { icon: ClipboardList, title: 'Assignments', description: 'Track assignments, deadlines, and grades in one place.' },
  { icon: BarChart3, title: 'Reports', description: 'Beautiful analytics and insights across all your student data.' },
]

export function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative py-20 md:py-32 lg:py-40 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-light text-primary text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Version 1.0 • Now in Beta
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-text leading-tight mb-6">
              Your Personal{' '}
              <span className="text-primary">StudentOS</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
              A premium personal operating system designed for students. Manage attendance, study plans, todos, finances, and more — all in one beautiful, distraction-free place.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register">
                <Button size="xl" className="w-full sm:w-auto gap-2">
                  Get Started Free
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="xl" className="w-full sm:w-auto gap-2">
                  <GitBranch className="h-5 w-5" aria-hidden="true" />
                  View on GitHub
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="py-20 md:py-28 lg:py-32 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">Everything You Need</h2>
            <p className="text-muted text-lg max-w-2xl mx-auto">Nine powerful modules working together seamlessly</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <Card variant="hover" padding="lg" className="h-full">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-light text-primary mb-4">
                    <feature.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-text mb-2">{feature.title}</h3>
                  <p className="text-muted">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">Ready to Get Organized?</h2>
            <p className="text-muted text-lg max-w-2xl mx-auto mb-8">Join thousands of students who have transformed their academic life with StudentOS.</p>
            <Link to="/register">
              <Button size="xl" className="gap-2">
                Start Your Journey
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}