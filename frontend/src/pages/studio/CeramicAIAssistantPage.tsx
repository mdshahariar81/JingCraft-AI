import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import Avatar from '../../components/ui/Avatar'
import {
  assistantApi,
  type AssistantChatMessage,
} from '../../lib/api'
import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Menu,
  MessageSquare,
  Plus,
  Pencil,
  Search,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface ChatMessage {
  id: number
  content: string
  role: 'user' | 'assistant'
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
  const { user, token } = useAuth()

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
  const [isSending, setIsSending] = useState(false)
  const [apiError, setApiError] = useState('')
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null)
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null)
  const [failedRequest, setFailedRequest] = useState<{
    conversationId: number
    content: string
    history: AssistantChatMessage[]
    assistantMessageId?: number
  } | null>(null)

  const conversationEndRef = useRef<HTMLDivElement>(null)

  // Tracks the active streaming request so the user can stop generation.
  const abortControllerRef = useRef<AbortController | null>(null)

  /**
   * Creates or clears an assistant message, then appends incoming text chunks.
   *
   * The backend streams SSE events from Gemini.
   * Existing assistant messages can be reused for Retry and Regenerate.
   */
  async function streamAssistantResponse(
    conversationId: number,
    content: string,
    history: AssistantChatMessage[],
    assistantMessageId?: number,
  ): Promise<boolean> {
    if (!token) throw new Error('Your session has expired. Please log in again.')

    const controller = new AbortController()
    const messageId = assistantMessageId ?? Date.now()
    abortControllerRef.current = controller

    // Add a placeholder or clear the existing response before streaming.
    setConversations((current) =>
      current.map((conversation) => {
        if (conversation.id !== conversationId) return conversation

        const existingMessage = conversation.messages.some(
          (message) => message.id === messageId,
        )

        const updatedMessages = existingMessage
          ? conversation.messages.map((message) =>
              message.id === messageId
                ? { ...message, content: '' }
                : message,
            )
          : [
              ...conversation.messages,
              { id: messageId, content: '', role: 'assistant' as const },
            ]

        return {
          ...conversation,
          messages: updatedMessages,
          updatedAt: Date.now(),
        }
      }),
    )

    try {
      await assistantApi.streamMessage(
        token,
        content,
        history,
        (chunk) => {
          if (controller.signal.aborted) return

          setConversations((current) =>
            current.map((conversation) =>
              conversation.id === conversationId
                ? {
                    ...conversation,
                    messages: conversation.messages.map((message) =>
                      message.id === messageId
                        ? { ...message, content: message.content + chunk }
                        : message,
                    ),
                    updatedAt: Date.now(),
                  }
                : conversation,
            ),
          )
        },
        controller.signal,
      )

      return true
    } catch (error) {
      if (controller.signal.aborted) return false
      throw error
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
      }
    }
  }

  // Stop reading the current AI response without removing received text.
  function handleStopGeneration() {
    abortControllerRef.current?.abort()
    setApiError('Generation stopped. You can retry to continue.')
  }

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
  }, [messages.length, activeConversationId, isSending])

  // Start a new conversation without deleting previous conversations.
  const handleNewChat = () => {
    setActiveConversationId(null)
    setInput('')
  }

  // Load a user message into the composer for editing.
  function handleEditMessage(message: ChatMessage) {
    if (isSending) return
    setEditingMessageId(message.id)
    setInput(message.content)
    setApiError('')
  }

  // Exit edit mode without changing the saved conversation.
  function handleCancelEdit() {
    setEditingMessageId(null)
    setInput('')
  }

  // Retry an individual user message and discard dependent later turns.
  async function handleRetryUserMessage(message: ChatMessage) {
    if (!token || isSending || !activeConversation) return

    const messageIndex = activeConversation.messages.findIndex(
      (item) => item.id === message.id,
    )

    if (messageIndex < 0) return

    const history: AssistantChatMessage[] = activeConversation.messages
      .slice(0, messageIndex)
      .map(({ role, content }) => ({ role, content }))

    const existingAssistant = activeConversation.messages
      .slice(messageIndex + 1)
      .find((item) => item.role === 'assistant')

    const assistantMessageId = existingAssistant?.id ?? Date.now() + 1

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === activeConversation.id
          ? {
              ...conversation,
              messages: conversation.messages.slice(0, messageIndex + 1),
              updatedAt: Date.now(),
            }
          : conversation,
      ),
    )

    setFailedRequest({
      conversationId: activeConversation.id,
      content: message.content,
      history,
      assistantMessageId,
    })

    setApiError('')
    setIsSending(true)

    try {
      const completed = await streamAssistantResponse(
        activeConversation.id,
        message.content,
        history,
        assistantMessageId,
      )

      if (completed) setFailedRequest(null)
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : 'Unable to retry this message. Please try again.',
      )
    } finally {
      setIsSending(false)
    }
  }

  // Send the user's message to the authenticated Gemini chat endpoint.
  // Send a user message and stream the assistant response into the conversation.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const content = input.trim()
    if (!content || isSending) return

    if (!token) {
      setApiError('Your session has expired. Please log in again.')
      return
    }

    // Editing replaces the selected user message and removes dependent turns.
    if (editingMessageId !== null) {
      if (!activeConversation) {
        setEditingMessageId(null)
        setInput('')
        return
      }

      const messageIndex = activeConversation.messages.findIndex(
        (message) => message.id === editingMessageId && message.role === 'user',
      )

      if (messageIndex < 0) {
        setEditingMessageId(null)
        setInput('')
        return
      }

      const history: AssistantChatMessage[] = activeConversation.messages
        .slice(0, messageIndex)
        .map(({ role, content }) => ({ role, content }))

      const assistantMessageId = Date.now() + 1

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === activeConversation.id
            ? {
                ...conversation,
                title: messageIndex === 0
                  ? (content.length > 42 ? `${content.slice(0, 42)}...` : content)
                  : conversation.title,
                messages: [
                  ...conversation.messages.slice(0, messageIndex),
                  {
                    ...conversation.messages[messageIndex],
                    content,
                  },
                ],
                updatedAt: Date.now(),
              }
            : conversation,
        ),
      )

      setInput('')
      setEditingMessageId(null)
      setApiError('')
      setFailedRequest({
        conversationId: activeConversation.id,
        content,
        history,
        assistantMessageId,
      })
      setIsSending(true)

      try {
        const completed = await streamAssistantResponse(
          activeConversation.id,
          content,
          history,
          assistantMessageId,
        )

        if (completed) setFailedRequest(null)
      } catch (error) {
        setApiError(
          error instanceof Error
            ? error.message
            : 'The AI assistant is temporarily unavailable. Please try again.',
        )
      } finally {
        setIsSending(false)
      }

      return
    }

    const conversationId = activeConversationId ?? Date.now()
    const assistantMessageId = Date.now() + 1

    const message: ChatMessage = {
      id: Date.now(),
      content,
      role: 'user',
    }

    const history: AssistantChatMessage[] = activeConversation
      ? activeConversation.messages.map(({ role, content }) => ({
          role,
          content,
        }))
      : []

    if (activeConversation) {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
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
        id: conversationId,
        title: content.length > 42 ? `${content.slice(0, 42)}...` : content,
        messages: [message],
        updatedAt: Date.now(),
      }

      setConversations((current) => [newConversation, ...current])
      setActiveConversationId(conversationId)
    }

    setInput('')
    setApiError('')
    setFailedRequest({
      conversationId,
      content,
      history,
      assistantMessageId,
    })
    setIsSending(true)

    try {
      const completed = await streamAssistantResponse(
        conversationId,
        content,
        history,
        assistantMessageId,
      )

      if (completed) setFailedRequest(null)
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : 'The AI assistant is temporarily unavailable. Please try again.',
      )
    } finally {
      setIsSending(false)
    }
  }

  // Retry the last failed request without duplicating the user's message.
  // Retry the last failed request without duplicating either message.
  async function handleRetry() {
    if (!failedRequest || !token || isSending) return

    const request = failedRequest
    setIsSending(true)
    setApiError('')

    try {
      const completed = await streamAssistantResponse(
        request.conversationId,
        request.content,
        request.history,
        request.assistantMessageId,
      )

      if (completed) setFailedRequest(null)
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : 'The AI assistant is temporarily unavailable. Please try again.',
      )
    } finally {
      setIsSending(false)
    }
  }

  // Regenerate the latest assistant response using its original user prompt.
  // Regenerate the latest assistant response using its original user prompt.
  async function handleRegenerate(message: ChatMessage) {
    if (!token || isSending || !activeConversation) return

    const messageIndex = activeConversation.messages.findIndex(
      (item) => item.id === message.id,
    )

    if (messageIndex < 1) return

    const previousUserIndex = activeConversation.messages
      .slice(0, messageIndex)
      .findLastIndex((item) => item.role === 'user')

    if (previousUserIndex < 0) return

    const previousUserMessage = activeConversation.messages[previousUserIndex]
    const history: AssistantChatMessage[] =
      activeConversation.messages
        .slice(0, previousUserIndex)
        .map(({ role, content }) => ({ role, content }))

    setFailedRequest({
      conversationId: activeConversation.id,
      content: previousUserMessage.content,
      history,
      assistantMessageId: message.id,
    })

    setIsSending(true)
    setApiError('')

    try {
      const completed = await streamAssistantResponse(
        activeConversation.id,
        previousUserMessage.content,
        history,
        message.id,
      )

      if (completed) setFailedRequest(null)
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : 'Unable to regenerate the response. Please try again.',
      )
    } finally {
      setIsSending(false)
    }
  }

  // Copy an assistant response to the user's clipboard.
  async function handleCopyResponse(message: ChatMessage) {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopiedMessageId(message.id)
      window.setTimeout(() => setCopiedMessageId(null), 1800)
    } catch {
      setApiError('Unable to copy this response. Please try again.')
    }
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
          {apiError && (
            <div
              role="alert"
              className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <p>{apiError}</p>
              {failedRequest && (
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={isSending}
                  className="mt-2 inline-flex items-center gap-2 font-semibold underline disabled:opacity-50"
                >
                  <RefreshCw size={14} />
                  Retry
                </button>
              )}
            </div>
          )}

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
              {messages.map((message, index) => (
                <div className="assistant-conversation-turn" key={message.id}>
                  {message.role === 'user' ? (
                    <div className="assistant-message-row assistant-message-row-user">
                      <div className="assistant-user-message-group">
                        <div className="assistant-user-message">
                          <p>{message.content}</p>
                        </div>

                        <div className="assistant-user-message-actions">
                          <button
                            type="button"
                            onClick={() => handleCopyResponse(message)}
                            aria-label="Copy your message"
                            title="Copy message"
                          >
                            {copiedMessageId === message.id ? (
                              <Check size={14} />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditMessage(message)}
                            disabled={isSending}
                            aria-label="Edit your message"
                            title="Edit message"
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRetryUserMessage(message)}
                            disabled={isSending}
                            aria-label="Retry this message"
                            title="Retry message"
                          >
                            <RefreshCw size={14} />
                          </button>
                        </div>
                      </div>

                      <Avatar
                        src={
                          user?.avatarUrl
                            ? `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${user.avatarUrl}`
                            : undefined
                        }
                        name={user?.name || 'User'}
                        fallback={userInitials}
                        size="sm"
                        className="assistant-user-avatar"
                        alt={`${user?.name || 'User'} profile photo`}
                      />
                    </div>
                  ) : (
                    <div className="assistant-message-row assistant-message-row-assistant">
                      <div className="assistant-ai-avatar">J</div>
                      <div className="assistant-ai-message">
                        <span className="assistant-ai-message-label">
                          JINGCRAFT ASSISTANT
                        </span>
                        <div className="assistant-markdown">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.content}
                          </ReactMarkdown>
                        </div>

                        {isSending && index === messages.length - 1 && (
                          <div className="assistant-stream-status">
                            <span className="assistant-stream-wave" aria-hidden="true">
                              <i />
                              <i />
                              <i />
                              <i />
                              <i />
                            </span>
                            <span>Generating response...</span>
                            <button
                              type="button"
                              onClick={handleStopGeneration}
                              className="assistant-stream-stop"
                              aria-label="Stop generating response"
                            >
                              <X size={13} />
                              Stop
                            </button>
                          </div>
                        )}

                        {!isSending && (
                        <div className="assistant-response-actions">
                          <button
                            type="button"
                            onClick={() => handleCopyResponse(message)}
                            aria-label="Copy assistant response"
                            title="Copy response"
                          >
                            {copiedMessageId === message.id ? (
                              <Check size={14} />
                            ) : (
                              <Copy size={14} />
                            )}
                            <span>
                              {copiedMessageId === message.id ? 'Copied' : 'Copy'}
                            </span>
                          </button>

                          {index === messages.length - 1 && (
                            <button
                              type="button"
                              onClick={() => handleRegenerate(message)}
                              disabled={isSending}
                              aria-label="Regenerate response"
                              title="Regenerate response"
                            >
                              <RefreshCw size={14} />
                              <span>Regenerate</span>
                            </button>
                          )}
                        </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              <div ref={conversationEndRef} />
            </div>
          )}
        </div>

        {/* Composer stays below the independently scrolling conversation. */}
        <div className="assistant-composer-area">
          <form
            className={`assistant-composer${editingMessageId !== null ? ' assistant-composer-editing' : ''}`}
            onSubmit={handleSubmit}
          >
            {editingMessageId !== null && (
              <div className="assistant-editing-indicator">
                <span><Pencil size={13} /> Editing message</span>
                <button type="button" onClick={handleCancelEdit}>
                  <X size={14} /> Cancel
                </button>
              </div>
            )}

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
                disabled={!input.trim() || isSending}
                aria-label="Send message"
              >
                <ArrowUp size={19} strokeWidth={2.2} />
              </button>
            </div>
          </form>

          <p className="assistant-disclaimer">
            AI responses are generated by JingCraft Assistant. Conversations
            are saved locally in this browser.
          </p>
        </div>
      </div>
    </section>
  )
}

export default CeramicAIAssistantPage
