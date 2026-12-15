import type { ApiResponse } from "@/types/api"
import type { DefaultPagination } from "@/types/common"
import { api } from "./api"
import type { ConversationSummaryDetailResponse, ConversationSummaryListResponse } from "@/types/conversation"

export async function getConversationList(request: DefaultPagination): Promise<ConversationSummaryListResponse> {
    const response = await api.post<ApiResponse<ConversationSummaryListResponse>>(
        'mccarthy/ai-agent/conversation/list',
        request,
    )

    const data = response.data.data

    return data
}

export async function getDetailConversation(conversationId: string): Promise<ConversationSummaryDetailResponse> {
    const response = await api.post<ApiResponse<ConversationSummaryDetailResponse>>(
        'mccarthy/ai-agent/conversation/detail',
        {
            "ConversationId": conversationId,
        },
    )

    const data = response.data.data

    return data
}

export async function createConversation(payload: Record<string, string>): Promise<ConversationSummaryDetailResponse> {
    const response = await api.post<ApiResponse<ConversationSummaryDetailResponse>>(
        'mccarthy/ai-agent/conversation/create',
        payload,
    )

    const data = response.data.data

    return data
}
