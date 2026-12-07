import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import {
  ArrowUp,
  BookOpen,
  ChevronDown,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'

interface ChatMessage {
  id: number
  content: string
  role: 'user'
}

interface Conversation {
  id: number
  title: string
  messages: ChatMessage[]
  updatedAt: number
}

const STORAGE_KEY = 'jingcraft-assistant-conversations'

const suggestedPrompts = [
  {
    icon: BookOpen,
    title: 'Explore ceramic history',
    description: 'Discover the history of Chinese porcelain and its evolution.',
    prompt: 'Explain the history of Chinese porcelain.',
  },
  {
    icon: Search,
    title: 'Understand traditional motifs',
    description: 'Learn about the cultural meaning behind traditional patterns.',
    prompt: 'What are the cultural meanings of traditional Chinese ceramic motifs?',
  },
  {
    icon: MessageSquare,
    title: 'Learn about blue and white porcelain',
    description: 'Explore the iconic cobalt blue decoration technique.',
    prompt: 'Explain the art and history of blue and white porcelain.',
  },
  {
    icon: Plus,
    title: 'Develop a design concept',
    description: 'Explore ideas for your next ceramic artwork.',
    prompt: 'Help me develop a Chinese-inspired ceramic design concept.',
  },
]

function readConversations(): Conversation[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? (JSON.parse(saved) as Conversation[]) : []
  } catch {
    return []
  }
}

function CeramicAIAssistantPage() {
  const { user } = useAuth()

  // Generate initials from the authenticated user's name.
  const userInitials = (user?.name || 'User')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  const [conversations, setConversations] = useState<Conversation[]>(readConversations)
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null)
  const [input, setInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isHistoryOpen, setIsHistoryOpen] = useState(true)

  const conversationEndRef = useRef<HTMLDivElement>(null)

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  )

  const messages = activeConversation?.messages ?? []

  // Persist local conversations so they remain available after refreshing.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
  }, [conversations])

  // Keep the latest message visible when the conversation changes.
  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    })
  }, [messages.length, activeConversationId])

  // Start a new conversation without deleting previous conversations.
  const handleNewChat = () => {
    setActiveConversationId(null)
    setInput('')
  }

  // Save the user's message locally until the real AI API is connected.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const content = input.trim()
    if (!content) return

    const message: ChatMessage = {
      id: Date.now(),
      content,
      role: 'user',
    }

    if (activeConversation) {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === activeConversation.id
            ? {
                ...conversation,
                messages: [...conversation.messages, message],
                updatedAt: Date.now(),
              }
            : conversation,
        ),
      )
    } else {
      const newConversation: Conversation = {
        id: Date.now(),
        title: content.length > 42 ? `${content.slice(0, 42)}...` : content,
        messages: [message],
        updatedAt: Date.now(),
      }

      setConversations((current) => [newConversation, ...current])
      setActiveConversationId(newConversation.id)
    }

    setInput('')
  }

  // Allow Enter to send and Shift + Enter to create a new line.
  const handleComposerKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  // Remove only the selected local conversation.
  const handleDeleteConversation = (
    event: React.MouseEvent<HTMLButtonElement>,
    conversationId: number,
  ) => {
    event.stopPropagation()

    setConversations((current) =>
      current.filter((conversation) => conversation.id !== conversationId),
    )

    if (activeConversationId === conversationId) {
      setActiveConversationId(null)
    }
  }

  const filteredConversations = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <section className="assistant-workspace flex w-full overflow-hidden">
      {/* Local conversation history */}
      <aside
        className={`assistant-history ${
          isHistoryOpen ? 'assistant-history-open' : 'assistant-history-closed'
        }`}
      >
        <div className="assistant-history-header">
          <span className="assistant-history-label">YOUR CONVERSATIONS</span>

          <button
            type="button"
            className="assistant-icon-button"
            onClick={() => setIsHistoryOpen(false)}
            aria-label="Close conversation history"
          >
            <X size={17} />
          </button>
        </div>

        <button
          type="button"
          className="assistant-new-chat"
          onClick={handleNewChat}
        >
          <Plus size={17} strokeWidth={2} />
          <span>New conversation</span>
        </button>

        <div className="assistant-history-search">
          <Search size={16} />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
          />
        </div>

        <div className="assistant-history-list">
          {filteredConversations.length > 0 ? (
            filteredConversations.map((conversation) => (
              <button
                type="button"
                key={conversation.id}
                className={`assistant-history-item ${
                  activeConversationId === conversation.id
                    ? 'assistant-history-item-active'
                    : ''
                }`}
                onClick={() => {
                  setActiveConversationId(conversation.id)
                  setInput('')
                }}
              >
                <MessageSquare size={15} />

                <span className="assistant-history-item-title">
                  {conversation.title}
                </span>

                <span
                  role="button"
                  tabIndex={0}
                  className="assistant-history-delete"
                  aria-label="Delete conversation"
                  onClick={(event) =>
                    handleDeleteConversation(
                      event as unknown as React.MouseEvent<HTMLButtonElement>,
                      conversation.id,
                    )
                  }
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      handleDeleteConversation(
                        event as unknown as React.MouseEvent<HTMLButtonElement>,
                        conversation.id,
                      )
                    }
                  }}
                >
                  <Trash2 size={14} />
                </span>
              </button>
            ))
          ) : (
            <div className="assistant-history-empty">
              <MessageSquare size={20} strokeWidth={1.6} />
              <p>
                {searchQuery
                  ? 'No matching conversations found.'
                  : 'Your conversations will appear here.'}
              </p>
            </div>
          )}
        </div>

        <div className="assistant-history-footer">
          <span className="assistant-status-dot" />
          <span>Conversations are saved in this browser.</span>
        </div>
      </aside>

      {/* Main conversation workspace */}
      <div className="assistant-main min-w-0 flex-1">
        <div className="assistant-topbar">
          <div className="flex items-center gap-3">
            {!isHistoryOpen && (
              <button
                type="button"
                className="assistant-icon-button"
                onClick={() => setIsHistoryOpen(true)}
                aria-label="Open conversation history"
              >
                <Menu size={19} />
              </button>
            )}

            <div>
              <div className="assistant-model-name">
                JingCraft Assistant
                <ChevronDown size={15} />
              </div>
              <p className="assistant-model-caption">
                Chinese Ceramic Knowledge
              </p>
            </div>
          </div>

          <span className="assistant-preview-badge">DESIGN PREVIEW</span>
        </div>

        {/* Only the conversation area scrolls. */}
        <div className="assistant-conversation">
          {messages.length === 0 ? (
            <div className="assistant-welcome">
              <div className="assistant-welcome-eyebrow">
                JINGCRAFT AI CERAMIC KNOWLEDGE
              </div>

              <h1>
                Discover the art
                <br />
                <span>behind every ceramic.</span>
              </h1>

              <p className="assistant-welcome-description">
                Explore Chinese ceramic heritage, understand traditional
                craftsmanship and develop meaningful creative ideas through
                conversation.
              </p>

              <div className="assistant-prompt-heading">
                <span>EXPLORE WHAT YOU CAN ASK</span>
              </div>

              <div className="assistant-prompt-grid">
                {suggestedPrompts.map((item) => {
                  const Icon = item.icon

                  return (
                    <button
                      type="button"
                      key={item.title}
                      className="assistant-prompt-card"
                      onClick={() => setInput(item.prompt)}
                    >
                      <span className="assistant-prompt-icon">
                        <Icon size={18} strokeWidth={1.7} />
                      </span>

                      <span className="assistant-prompt-title">
                        {item.title}
                      </span>

                      <span className="assistant-prompt-description">
                        {item.description}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="assistant-message-list">
              {messages.map((message) => (
                <div className="assistant-conversation-turn" key={message.id}>
                  {/* Keep each user message aligned to the right. */}
                  <div className="assistant-message-row assistant-message-row-user">
                    <div className="assistant-user-message">
                      <p>{message.content}</p>
                    </div>
                    <div className="assistant-user-avatar" aria-label={`User: ${user?.name || "User"}`}>{userInitials}</div>
                  </div>

                  {/* Reserve a separate response area directly below its question. */}
                  <div className="assistant-message-row assistant-message-row-assistant">
                    <div className="assistant-ai-avatar">J</div>
                    <div className="assistant-ai-message">
                      <span className="assistant-ai-message-label">
                        JINGCRAFT ASSISTANT
                      </span>
                      <strong>AI connection not available yet.</strong>
                      <p>
                        Your message is saved locally. An AI-generated response
                        will appear here after the backend integration is complete.
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              <div ref={conversationEndRef} />
            </div>
          )}
        </div>

        {/* Composer stays below the independently scrolling conversation. */}
        <div className="assistant-composer-area">
          <form className="assistant-composer" onSubmit={handleSubmit}>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleComposerKeyDown}
              placeholder="Ask anything about Chinese ceramics..."
              rows={2}
              aria-label="Write your message"
            />

            <div className="assistant-composer-bottom">
              <span className="assistant-composer-hint">
                Shift + Enter for a new line
              </span>

              <button
                type="submit"
                className="assistant-send-button"
                disabled={!input.trim()}
                aria-label="Send message"
              >
                <ArrowUp size={19} strokeWidth={2.2} />
              </button>
            </div>
          </form>

          <p className="assistant-disclaimer">
            Messages are stored locally in this browser. AI responses require
            backend integration.
          </p>
        </div>
      </div>
    </section>
  )
}

export default CeramicAIAssistantPage
