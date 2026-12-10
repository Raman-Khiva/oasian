import "@/features/auth/auth.api";
import "@/features/profile/profile.api";
import "@/features/analyses/analyses.api";
import "@/features/jobs/jobs.api";
import "@/features/applications/applications.api";
import "@/features/payments/payments.api";
export declare const store: import("@reduxjs/toolkit").EnhancedStore<{
    auth: unknown;
}, import("@reduxjs/toolkit").UnknownAction, import("@reduxjs/toolkit").Tuple<[import("@reduxjs/toolkit").StoreEnhancer<{
    dispatch: import("@reduxjs/toolkit").ThunkDispatch<{
        auth: unknown;
    }, undefined, import("@reduxjs/toolkit").UnknownAction>;
}>, import("@reduxjs/toolkit").StoreEnhancer]>>;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
//# sourceMappingURL=store.d.ts.map