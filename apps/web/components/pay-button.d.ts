type RazorpayInstance = {
    open: () => void;
    on: (event: string, handler: () => void) => void;
};
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;
declare global {
    interface Window {
        Razorpay?: RazorpayCtor;
    }
}
export declare function PayButton({ className, onSuccess, compact, }: {
    className?: string;
    onSuccess?: () => void;
    /** Short navbar-style label: "Premium" instead of "Buy Premium — ₹99" */
    compact?: boolean;
}): import("react").JSX.Element;
export {};
//# sourceMappingURL=pay-button.d.ts.map