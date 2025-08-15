'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import CodeEditor from 'react-simple-code-editor'
import { highlight, languages } from 'prismjs'
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-css'
import 'prismjs/components/prism-markup'
import 'prismjs/components/prism-sql'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-yaml'
import 'prismjs/components/prism-markdown'
import 'prismjs/themes/prism.css'

interface PresenceUser {
  id: string
  email: string
  joined_at: number
}

interface Session {
  id: string
  name: string
  content: string
  language: string
  owner_id: string
}

interface AIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function SessionPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params.id as string
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState<any>(null)
  const [isTyping, setIsTyping] = useState(false)
  const [cursorPosition, setCursorPosition] = useState(0)
  const [activeUsers, setActiveUsers] = useState<PresenceUser[]>([])
  const [showLanguageSelect, setShowLanguageSelect] = useState(false)
  const [showAIPanel, setShowAIPanel] = useState(false)
  const [selectedCode, setSelectedCode] = useState('')
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([])
  const [aiInput, setAiInput] = useState('')
  const [isAiLoading, setIsAiLoading] = useState(false)
  const lastUpdateRef = useRef<string>('')
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const editorRef = useRef<any>(null)
  const isLocalChangeRef = useRef(false)
  const presenceChannelRef = useRef<any>(null)
  const aiPanelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Check authentication
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)
    }

    checkAuth()
  }, [router])

  useEffect(() => {
    if (!sessionId || !user) return

    // Fetch initial session data
    const fetchSession = async () => {
      try {
        const { data, error } = await supabase
          .from('sessions')
          .select('*')
          .eq('id', sessionId)
          .single()

        if (error) throw error
        setSession(data)
        lastUpdateRef.current = data.content || ''
      } catch (error: any) {
        setError('Session not found')
        console.error('Error fetching session:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSession()

    // Set up presence channel
    const presenceChannel = supabase.channel(`session-presence:${sessionId}`, {
      config: {
        presence: {
          key: user.id,
        },
      },
    })

    // Track presence
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const presenceState = presenceChannel.presenceState()
        const users: PresenceUser[] = Object.values(presenceState).map((presence: any) => ({
          id: presence[0].user_id,
          email: presence[0].email,
          joined_at: presence[0].joined_at
        }))
        setActiveUsers(users)
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', newPresences)
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', leftPresences)
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            user_id: user.id,
            email: user.email,
            joined_at: Date.now()
          })
        }
      })

    presenceChannelRef.current = presenceChannel

    // Subscribe to real-time changes
    const dataChannel = supabase
      .channel(`session-data:${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'sessions',
          filter: `id=eq.${sessionId}`,
        },
        (payload) => {
          const newContent = payload.new.content
          const newLanguage = payload.new.language
          // Only update if it's not a local change and content is different
          if (newContent !== lastUpdateRef.current && !isLocalChangeRef.current) {
            setSession(prev => prev ? { ...prev, content: newContent, language: newLanguage } : null)
            lastUpdateRef.current = newContent
          }
        }
      )
      .subscribe()

    return () => {
      // Cleanup presence
      if (presenceChannelRef.current) {
        presenceChannelRef.current.untrack()
        supabase.removeChannel(presenceChannelRef.current)
      }
      // Cleanup data channel
      supabase.removeChannel(dataChannel)
    }
  }, [sessionId, user])

  // Debounced update function
  const updateSession = useCallback(async (newContent: string) => {
    // Clear existing timeout
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current)
    }

    // Set typing state
    setIsTyping(true)
    isLocalChangeRef.current = true

    const timeout = setTimeout(async () => {
      try {
        const { error } = await supabase
          .from('sessions')
          .update({ content: newContent })
          .eq('id', sessionId)

        if (error) throw error
        lastUpdateRef.current = newContent
      } catch (error) {
        console.error('Error updating session:', error)
      } finally {
        setIsTyping(false)
        // Small delay to prevent race conditions
        setTimeout(() => {
          isLocalChangeRef.current = false
        }, 100)
      }
    }, 800) // Increased debounce to 800ms for better stability

    updateTimeoutRef.current = timeout
  }, [sessionId])

  const handleCodeChange = useCallback((code: string) => {
    if (session) {
      setSession(prev => prev ? { ...prev, content: code } : null)
      updateSession(code)
    }
  }, [updateSession, session])

  const handleLanguageChange = async (newLanguage: string) => {
    if (!session) return

    try {
      const { error } = await supabase
        .from('sessions')
        .update({ language: newLanguage })
        .eq('id', sessionId)

      if (error) throw error
      setSession(prev => prev ? { ...prev, language: newLanguage } : null)
      setShowLanguageSelect(false)
    } catch (error) {
      console.error('Error updating language:', error)
    }
  }

  const downloadCode = () => {
    if (!session) return

    const blob = new Blob([session.content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${session.name || 'code'}.${getFileExtension(session.language)}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getFileExtension = (language: string) => {
    const extensions: { [key: string]: string } = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      csharp: 'cs',
      php: 'php',
      ruby: 'rb',
      go: 'go',
      rust: 'rs',
      css: 'css',
      html: 'html',
      sql: 'sql',
      json: 'json',
      yaml: 'yml',
      markdown: 'md'
    }
    return extensions[language] || 'txt'
  }

  const getLanguageDisplayName = (language: string) => {
    const names: { [key: string]: string } = {
      javascript: 'JavaScript',
      typescript: 'TypeScript',
      python: 'Python',
      java: 'Java',
      cpp: 'C++',
      csharp: 'C#',
      php: 'PHP',
      ruby: 'Ruby',
      go: 'Go',
      rust: 'Rust',
      css: 'CSS',
      html: 'HTML',
      sql: 'SQL',
      json: 'JSON',
      yaml: 'YAML',
      markdown: 'Markdown'
    }
    return names[language] || language
  }

  const getSupportedLanguages = () => {
    return ['javascript', 'typescript', 'python', 'css', 'html', 'sql', 'json', 'yaml', 'markdown']
  }

  const highlightCode = (code: string, language: string) => {
    try {
      // Map language to Prism.js language key
      const languageMap: { [key: string]: string } = {
        javascript: 'javascript',
        typescript: 'typescript',
        python: 'python',
        css: 'css',
        html: 'markup',
        sql: 'sql',
        json: 'json',
        yaml: 'yaml',
        markdown: 'markdown'
      }
      
      const prismLanguage = languageMap[language] || 'javascript'
      return highlight(code, languages[prismLanguage as keyof typeof languages] || languages.javascript, prismLanguage)
    } catch (error) {
      console.error('Syntax highlighting error:', error)
      return code
    }
  }

  // AI Assistant Functions
  const sendAIMessage = async (message: string, selectedCode?: string) => {
    if (!message.trim()) return

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    }

    setAiMessages(prev => [...prev, userMessage])
    setAiInput('')
    setIsAiLoading(true)

    try {
      // Simulate AI response (replace with actual API call)
      const response = await simulateAIResponse(message, selectedCode)
      
      const aiMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      }

      setAiMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('AI response error:', error)
      const errorMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }
      setAiMessages(prev => [...prev, errorMessage])
    } finally {
      setIsAiLoading(false)
    }
  }

  const simulateAIResponse = async (message: string, selectedCode?: string): Promise<string> => {
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          selectedCode,
          language: session?.language || 'javascript',
          context: session?.content || ''
        }),
      });

      if (!response.ok) {
        throw new Error('AI service error');
      }

      const data = await response.json();
      return data.response;
    } catch (error) {
      console.error('AI API error:', error);
      return 'Sorry, I encountered an error connecting to the AI service. Please check your API key and try again.';
    }
  }

  const explainSelectedCode = () => {
    if (selectedCode.trim()) {
      sendAIMessage('Please explain this code:', selectedCode)
    } else {
      alert('Please select some code first!')
    }
  }

  const refactorSelectedCode = () => {
    if (selectedCode.trim()) {
      sendAIMessage('Please refactor this code to be more efficient and readable:', selectedCode)
    } else {
      alert('Please select some code first!')
    }
  }

  const handleBackToHome = () => {
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading session...</div>
      </div>
    )
  }

  if (error || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">{error || 'Session not found'}</div>
          <button
            onClick={handleBackToHome}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded"
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 flex">
      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 relative">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <h1 className="text-white text-lg font-semibold">
                {session.name} - Session {sessionId.slice(0, 8)}...
              </h1>
              <div className="text-green-400 text-sm">● Live</div>
              {isTyping && (
                <div className="text-yellow-400 text-sm">● Saving...</div>
              )}
              {/* Language Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowLanguageSelect(!showLanguageSelect)}
                  className="text-blue-400 text-sm hover:text-blue-300 border border-blue-400 rounded px-2 py-1 transition-colors"
                >
                  {getLanguageDisplayName(session.language)}
                </button>
                {showLanguageSelect && (
                  <div className="absolute top-full left-0 mt-2 bg-gray-700 rounded-lg p-2 min-w-[150px] z-50 border border-gray-600 shadow-xl">
                    {getSupportedLanguages().map((lang) => (
                      <button
                        key={lang}
                        onClick={() => handleLanguageChange(lang)}
                        className={`block w-full text-left px-3 py-1 rounded text-sm hover:bg-gray-600 ${
                          session.language === lang ? 'text-blue-400 bg-gray-600' : 'text-gray-300'
                        }`}
                      >
                        {getLanguageDisplayName(lang)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {/* User Presence Display */}
              <div className="flex items-center space-x-2">
                <div className="text-blue-400 text-sm">
                  👥 {activeUsers.length} active
                </div>
                {activeUsers.length > 0 && (
                  <div className="relative group">
                    <button className="text-blue-400 text-sm hover:text-blue-300 border border-blue-400 rounded px-2 py-1 transition-colors">
                      View users
                    </button>
                    <div className="absolute top-full left-0 mt-2 hidden group-hover:block bg-gray-700 rounded-lg p-3 min-w-[250px] z-50 border border-gray-600 shadow-xl">
                      <div className="text-white text-sm font-semibold mb-2">
                        Active Users ({activeUsers.length})
                      </div>
                      {activeUsers.map((user) => (
                        <div key={user.id} className="text-gray-300 text-sm flex items-center space-x-2 py-1">
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                          <span className="truncate">{user.email}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowAIPanel(!showAIPanel)}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  showAIPanel 
                    ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                    : 'bg-purple-500 hover:bg-purple-600 text-white'
                }`}
              >
                🤖 AI Assistant
              </button>
              <button
                onClick={downloadCode}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
              >
                Download Code
              </button>
              <button
                onClick={handleBackToHome}
                className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm"
              >
                Back to Home
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href)
                  alert('Session URL copied to clipboard!')
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded text-sm"
              >
                Share URL
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 flex-1">
          <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 h-full">
            <CodeEditor
              ref={editorRef}
              value={session.content}
              onValueChange={handleCodeChange}
              highlight={(code) => highlightCode(code, session.language)}
              padding={20}
              style={{
                fontFamily: '"Fira code", "Fira Mono", monospace',
                fontSize: 14,
                backgroundColor: '#1f2937',
                color: '#f9fafb',
                height: '100%',
                minHeight: '70vh',
              }}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* AI Assistant Panel */}
      {showAIPanel && (
        <div className="w-96 bg-gray-800 border-l border-gray-700 flex flex-col">
          <div className="p-4 border-b border-gray-700">
            <h3 className="text-white font-semibold mb-2">🤖 AI Code Assistant</h3>
            <p className="text-gray-400 text-sm mb-3">
              Get help with code explanation, refactoring, and debugging
            </p>
            <div className="flex space-x-2">
              <button
                onClick={explainSelectedCode}
                disabled={!selectedCode.trim()}
                className="flex-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white text-xs rounded"
              >
                Explain Code
              </button>
              <button
                onClick={refactorSelectedCode}
                disabled={!selectedCode.trim()}
                className="flex-1 px-2 py-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white text-xs rounded"
              >
                Refactor Code
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={aiPanelRef}>
            {aiMessages.length === 0 ? (
              <div className="text-gray-400 text-sm text-center mt-8">
                <p>👋 Hi! I'm your AI coding assistant.</p>
                <p className="mt-2">Select some code and ask me to:</p>
                <ul className="mt-2 text-left list-disc list-inside space-y-1">
                  <li>Explain the code</li>
                  <li>Refactor it for better readability</li>
                  <li>Help debug issues</li>
                  <li>Suggest improvements</li>
                </ul>
              </div>
            ) : (
              aiMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-3 py-2 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-200'
                    }`}
                  >
                    <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                    <div className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))
            )}
            {isAiLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-700 text-gray-200 px-3 py-2 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span className="text-sm">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-gray-700">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendAIMessage(aiInput)
              }}
              className="flex space-x-2"
            >
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ask me anything about your code..."
                className="flex-1 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
                disabled={isAiLoading}
              />
              <button
                type="submit"
                disabled={!aiInput.trim() || isAiLoading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
