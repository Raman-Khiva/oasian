type AuthState = {
    userId: string | null;
};
export declare const hydrateUserId: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"auth/hydrateUserId">, setUserId: import("@reduxjs/toolkit").ActionCreatorWithPayload<string | null, "auth/setUserId">;
export declare const authReducer: import("@reduxjs/toolkit").Reducer<AuthState>;
export {};
//# sourceMappingURL=auth-slice.d.ts.map