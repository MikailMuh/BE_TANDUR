export declare const RATE_LIMITS: {
    readonly AUTH: {
        readonly limit: 10;
        readonly ttl: 60000;
    };
    readonly UPLOAD: {
        readonly limit: 30;
        readonly ttl: number;
    };
    readonly CREATE_QUESTION: {
        readonly limit: 5;
        readonly ttl: number;
    };
    readonly CREATE_REPLY: {
        readonly limit: 20;
        readonly ttl: number;
    };
    readonly VOTE: {
        readonly limit: 100;
        readonly ttl: number;
    };
};
