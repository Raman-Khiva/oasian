"use client";
import { useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { useSyncUserMutation } from "@/features/auth/auth.api";
import { useAppDispatch } from "@/store/hooks";
import { setUserId } from "@/store/auth-slice";
export function UserSync() {
    const { isSignedIn, user } = useUser();
    const dispatch = useAppDispatch();
    const [syncUser] = useSyncUserMutation();
    const syncedRef = useRef(null);
    useEffect(() => {
        if (!isSignedIn || !user) {
            if (!isSignedIn) {
                dispatch(setUserId(null));
                syncedRef.current = null;
            }
            return;
        }
        if (syncedRef.current === user.id)
            return;
        syncedRef.current = user.id;
        const email = user.primaryEmailAddress?.emailAddress ||
            user.emailAddresses?.[0]?.emailAddress ||
            "";
        if (!email)
            return;
        syncUser({
            clerkId: user.id,
            email,
            name: user.fullName || null,
            imageUrl: user.imageUrl || null,
        })
            .unwrap()
            .then((data) => {
            if (data?.id)
                dispatch(setUserId(data.id));
        })
            .catch((err) => {
            console.warn("[UserSync] Mongo sync warning:", err);
            syncedRef.current = null;
        });
    }, [isSignedIn, user, syncUser, dispatch]);
    return null;
}
