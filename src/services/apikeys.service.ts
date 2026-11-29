import type { ApiKeySummaryList } from "@/types/apikeys";
import type { DefaultPagination } from "@/types/common";

export async function getApiKeyList(request: DefaultPagination): Promise<ApiKeySummaryList> {
    return {
        item_result_list: [
            {
                id: "api-key-id-1",
                name: "Default",
                key: "our-sercet-key-1",
                author_id: "Farhan",
                expired_at: "2027-01-01",
                created_at: "2026-11-01"
            },
            {
                id: "api-key-id-2",
                name: "Default",
                key: "our-sercet-key-1",
                author_id: "Farhan",
                expired_at: "2027-01-01",
                created_at: "2026-11-01"
            },
            {
                id: "api-key-id-3",
                name: "Default",
                key: "our-sercet-key-1",
                author_id: "Farhan",
                expired_at: "2027-01-01",
                created_at: "2026-11-01"
            },
            {
                id: "api-key-id-4",
                name: "Default",
                key: "our-sercet-key-1",
                author_id: "Farhan",
                expired_at: "2027-01-01",
                created_at: "2026-11-01"
            }
        ]
    }

}