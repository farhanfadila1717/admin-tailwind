
export interface ApiKeySummary {
    id: string
    name: string
    key: string
    expired_at: string
    author_id: string
    created_at: string
}

export interface ApiKeySummaryList {
    item_result_list: ApiKeySummary[]
}

export interface ApiKeyCreateRequest {
    name: string
    expired_at: string
}