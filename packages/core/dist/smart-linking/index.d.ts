export declare function findSimilarContexts(text: string, savedContexts: Array<{
    id: string;
    content: string;
}>, threshold?: number): Array<{
    id: string;
    similarity: number;
}>;
