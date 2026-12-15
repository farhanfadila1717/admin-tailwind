export interface ConversationSummary {
    ID: string
    UserID: string
    AgentID: string
    Channel: string
    ExternalConversationID: string
    Title: string
    Status: string
    Metadata: string
    NextMessageSeq: number
    CreatedAt: string
    UpdatedAt: string
    LastMessageAt?: string
    ArchivedAt?: string
    DeletedAt?: string
}

export interface ConversationSummaryListResponse {
    AiConversationList: ConversationSummary[]
}

export interface ConversationSummaryDetailResponse {
    Convesation: ConversationSummary
}