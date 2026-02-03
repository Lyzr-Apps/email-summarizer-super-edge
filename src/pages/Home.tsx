import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import {
  Mail,
  RefreshCw,
  Clock,
  User,
  FileText,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ChevronDown,
  ChevronUp,
  Calendar,
  Inbox
} from 'lucide-react'

// Agent Configuration
const AGENT_ID = "6981a6f91232615655494357"

// TypeScript Interfaces from actual_test_response
interface EmailItem {
  sender: string
  subject: string
  date: string
  key_points: string[]
  action_items: string[]
  summary: string
}

interface EmailSummaryResult {
  emails: EmailItem[]
  total_count: number
  fetch_timestamp: string
}

interface HistoryItem {
  id: string
  timestamp: string
  response: NormalizedAgentResponse
  emailCount: number
}

// Helper function to format date
function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  } catch {
    return dateString
  }
}

// Helper function to format relative time
function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
    return formatDate(dateString)
  } catch {
    return dateString
  }
}

// Email Card Component
function EmailCard({ email }: { email: EmailItem }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card className="mb-4 border-blue-100 hover:border-blue-200 transition-colors">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-2">
              <Mail className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span className="truncate">{email.subject}</span>
            </CardTitle>
            <CardDescription className="flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                {email.sender}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatRelativeTime(email.date)}
              </span>
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="flex-shrink-0"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary - Always Visible */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-blue-600" />
            Summary
          </h4>
          <p className="text-sm text-gray-600 leading-relaxed">{email.summary}</p>
        </div>

        {/* Expanded Details */}
        {expanded && (
          <>
            <Separator />

            {/* Key Points */}
            {email.key_points && email.key_points.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  Key Points
                </h4>
                <ul className="space-y-1.5">
                  {email.key_points.map((point, i) => (
                    <li key={i} className="text-sm text-gray-600 flex gap-2">
                      <span className="text-blue-400 mt-1 flex-shrink-0">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Items */}
            {email.action_items && email.action_items.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-orange-600" />
                  Action Items
                </h4>
                <ul className="space-y-1.5">
                  {email.action_items.map((action, i) => (
                    <li key={i} className="text-sm text-gray-600 flex gap-2">
                      <span className="text-orange-400 mt-1 flex-shrink-0">→</span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

// Loading Skeleton Component
function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-blue-600">
        <RefreshCw className="w-5 h-5 animate-spin" />
        <span className="text-sm font-medium">Fetching and summarizing emails...</span>
      </div>
      {[1, 2, 3].map((i) => (
        <Card key={i} className="border-blue-100">
          <CardHeader>
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-5/6" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// Empty State Component
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
        <Inbox className="w-12 h-12 text-blue-500" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        No Summaries Yet
      </h3>
      <p className="text-gray-500 max-w-md">
        Click the "Summarize Latest Emails" button above to fetch and summarize your latest emails
      </p>
    </div>
  )
}

// History Item Component
function HistoryItemCard({ item, onClick }: { item: HistoryItem; onClick: () => void }) {
  const result = item.response.result as EmailSummaryResult
  const firstEmail = result.emails?.[0]

  return (
    <button
      onClick={onClick}
      className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-blue-600">
          {item.emailCount} email{item.emailCount !== 1 ? 's' : ''}
        </span>
        <span className="text-xs text-gray-500 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {formatRelativeTime(item.timestamp)}
        </span>
      </div>
      {firstEmail && (
        <p className="text-sm text-gray-700 line-clamp-2 mb-1">
          {firstEmail.subject}
        </p>
      )}
      <p className="text-xs text-gray-500 line-clamp-1">
        {firstEmail?.sender || 'No emails'}
      </p>
    </button>
  )
}

// Main Component
export default function Home() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentResponse, setCurrentResponse] = useState<NormalizedAgentResponse | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('email-summarizer-history')
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory))
      } catch (e) {
        console.error('Failed to load history:', e)
      }
    }
  }, [])

  // Save history to localStorage whenever it changes
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('email-summarizer-history', JSON.stringify(history))
    }
  }, [history])

  const fetchEmails = async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await callAIAgent(
        "Please fetch and summarize my latest 3 emails from Gmail",
        AGENT_ID
      )

      if (result.success && result.response.status === 'success') {
        setCurrentResponse(result.response)

        // Add to history
        const emailResult = result.response.result as EmailSummaryResult
        const newHistoryItem: HistoryItem = {
          id: `${Date.now()}-${Math.random()}`,
          timestamp: new Date().toISOString(),
          response: result.response,
          emailCount: emailResult.total_count || emailResult.emails?.length || 0
        }

        setHistory(prev => [newHistoryItem, ...prev].slice(0, 10)) // Keep last 10
      } else {
        setError(result.response.message || result.error || 'Failed to fetch emails')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }

  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem('email-summarizer-history')
  }

  const loadHistoryItem = (item: HistoryItem) => {
    setCurrentResponse(item.response)
    setError(null)
  }

  const emailResult = currentResponse?.result as EmailSummaryResult | undefined

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Email Summarizer</h1>
                <p className="text-sm text-gray-500">AI-powered email insights</p>
              </div>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
              Gmail Connected
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area - 70% */}
          <div className="lg:col-span-2 space-y-6">
            {/* Action Button */}
            <div className="flex items-center gap-3">
              <Button
                onClick={fetchEmails}
                disabled={loading}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Summarizing...
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5 mr-2" />
                    Summarize Latest Emails
                  </>
                )}
              </Button>

              {emailResult && (
                <div className="text-sm text-gray-600 flex items-center gap-2">
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                    {emailResult.total_count} email{emailResult.total_count !== 1 ? 's' : ''}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    Last updated: {formatRelativeTime(emailResult.fetch_timestamp)}
                  </span>
                </div>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Loading State */}
            {loading && <LoadingSkeleton />}

            {/* Email Summaries */}
            {!loading && emailResult && emailResult.emails && emailResult.emails.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Latest Email Summaries
                  </h2>
                  <Badge className="bg-blue-600 text-white">
                    {emailResult.total_count} total
                  </Badge>
                </div>
                {emailResult.emails.map((email, index) => (
                  <EmailCard key={index} email={email} />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && !emailResult && !error && <EmptyState />}
          </div>

          {/* Sidebar - 30% */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6 border-gray-200 shadow-md">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-gray-600" />
                    History
                  </CardTitle>
                  {history.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearHistory}
                      className="text-gray-500 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <CardDescription>
                  Past summarization sessions
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Separator />
                <ScrollArea className="h-[600px]">
                  {history.length === 0 ? (
                    <div className="p-6 text-center text-sm text-gray-500">
                      <Clock className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      No history yet
                    </div>
                  ) : (
                    <div className="p-4 space-y-2">
                      {history.map((item) => (
                        <HistoryItemCard
                          key={item.id}
                          item={item}
                          onClick={() => loadHistoryItem(item)}
                        />
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
