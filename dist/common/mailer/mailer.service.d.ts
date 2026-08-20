export declare class MailerService {
    private readonly logger;
    send(to: string, subject: string, body: string): Promise<void>;
}
