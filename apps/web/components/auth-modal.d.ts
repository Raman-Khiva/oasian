import { type ReactNode } from "react";
export type AuthMode = "sign-in" | "sign-up";
export declare const POST_AUTH_REDIRECT_KEY = "oasian_post_auth_redirect";
export declare function useAuthModal(): {
    openAuth: (mode: AuthMode) => void;
};
export declare function AuthForm({ initialMode }: {
    initialMode?: AuthMode;
}): import("react").JSX.Element;
export declare function AuthModalProvider({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
//# sourceMappingURL=auth-modal.d.ts.map