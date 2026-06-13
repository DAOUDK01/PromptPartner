export declare function searchInContexts(query: string, contexts: Array<{
    id: string;
    title: string;
    content: string;
}>): Array<{
    id: string;
    title: string;
    relevance: number;
}>;
