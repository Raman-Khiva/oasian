import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { headers } from "next/headers";
const API_URL = process.env.NEXT_PUBLIC_API_URL;
export async function POST(req) {
    if (!API_URL) {
        return NextResponse.json({ error: "NEXT_PUBLIC_API_URL is not configured" }, { status: 500 });
    }
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
    const headerPayload = await headers();
    const svix_id = headerPayload.get("svix-id");
    const svix_timestamp = headerPayload.get("svix-timestamp");
    const svix_signature = headerPayload.get("svix-signature");
    const payload = await req.json();
    const body = JSON.stringify(payload);
    let evt = payload;
    if (WEBHOOK_SECRET) {
        if (!svix_id || !svix_timestamp || !svix_signature) {
            return NextResponse.json({ error: "Missing required svix headers for webhook verification" }, { status: 400 });
        }
        const wh = new Webhook(WEBHOOK_SECRET);
        try {
            evt = wh.verify(body, {
                "svix-id": svix_id,
                "svix-timestamp": svix_timestamp,
                "svix-signature": svix_signature,
            });
        }
        catch (err) {
            console.error("[Clerk Webhook] Signature verification failed:", err);
            return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
        }
    }
    else {
        console.warn("[Clerk Webhook] CLERK_WEBHOOK_SECRET is not set. Forwarding without verification.");
    }
    try {
        const upstream = await fetch(`${API_URL}/v1/webhooks/clerk`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(svix_id ? { "svix-id": svix_id } : {}),
                ...(svix_timestamp ? { "svix-timestamp": svix_timestamp } : {}),
                ...(svix_signature ? { "svix-signature": svix_signature } : {}),
            },
            body: JSON.stringify(evt),
        });
        const data = await upstream.json().catch(() => ({ ok: upstream.ok }));
        return NextResponse.json(data, { status: upstream.status });
    }
    catch (error) {
        console.error("[Clerk Webhook] Failed to reach Express API:", error);
        return NextResponse.json({ error: "Failed to sync user with API", details: error.message }, { status: 502 });
    }
}
