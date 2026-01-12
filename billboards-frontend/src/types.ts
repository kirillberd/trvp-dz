export type BillboardSummary = {
    id: string;
    address: string;
    requestsCount: number;
};

export type AdRequest = {
    id: string;
    billboardId: string;
    advertiserName: string;
    startDate: string; // YYYY-MM-DD
    endDate: string;   // YYYY-MM-DD
};

export type BillboardWithRequests = {
    id: string;
    address: string;
    requests: AdRequest[];
};
