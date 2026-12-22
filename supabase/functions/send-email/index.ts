import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) {
      return Response.json({ error: "RESEND_API_KEY not configured" }, { status: 500, headers: corsHeaders });
    }

    const { from, to, subject, body, idempotencyKey } = await req.json();
    if (!from || !to) {
      return Response.json({ error: "from and to are required" }, { status: 400, headers: corsHeaders });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(to) ? to : [to],
        subject: subject || "(No Subject)",
        text: body || "",
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return Response.json({ error: data?.message || "Resend error", details: data }, { status: res.status, headers: corsHeaders });
    }

    return Response.json({ id: data.id }, { status: 200, headers: corsHeaders });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Unknown error" }, { status: 500, headers: corsHeaders });
  }
});
