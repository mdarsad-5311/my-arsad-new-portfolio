import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { ARSAD_SYSTEM_PROMPT, buildPortfolioKnowledgeContext } from "@/lib/arsadKnowledgeBase";

export const runtime = "nodejs";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 15;
const MAX_MESSAGE_LENGTH = 600;
const MAX_HISTORY_MESSAGES = 12;
const MAX_TOTAL_CHARS = 4500;
const PROVIDER_TIMEOUT_MS = 15000;
const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b";

const messageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: z
      .string()
      .trim()
      .min(1, "Message cannot be empty.")
      .max(MAX_MESSAGE_LENGTH, `Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`),
  })
  .strict();

const requestSchema = z
  .object({
    messages: z
      .array(messageSchema)
      .min(1, "Please enter a message.")
      .max(MAX_HISTORY_MESSAGES, `Too many history messages (maximum ${MAX_HISTORY_MESSAGES}).`)
      .refine((msgs) => msgs[msgs.length - 1]?.role === "user", {
        message: "The latest message must be from the user.",
      })
      .refine((msgs) => msgs.reduce((sum, m) => sum + m.content.length, 0) <= MAX_TOTAL_CHARS, {
        message: "Conversation payload exceeds maximum allowed size.",
      }),
  })
  .strict();

// In-memory fallback rate limiter (used when Upstash Redis is not configured or unreachable).
const rateLimitMap = new Map<string, number[]>();

function isRateLimitedInMemory(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    rateLimitMap.set(ip, timestamps);
    return true;
  }

  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);

  if (rateLimitMap.size > 500) {
    for (const [key, times] of rateLimitMap.entries()) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) {
        rateLimitMap.delete(key);
      }
    }
  }

  return false;
}

async function isRateLimited(ip: string): Promise<boolean> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/$/, "");
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!redisUrl || !redisToken) {
    return isRateLimitedInMemory(ip);
  }

  const key = `arsad_ai:rl:${ip}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2000);

  try {
    const res = await fetch(`${redisUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["PEXPIRE", key, RATE_LIMIT_WINDOW_MS, "NX"],
      ]),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Upstash status ${res.status}`);
    }

    const data = (await res.json()) as Array<{ result?: number; error?: string }>;
    if (typeof data?.[0]?.result !== "number") {
      throw new Error(data?.[0]?.error || "Invalid Redis pipeline response");
    }
    return data[0].result > MAX_REQUESTS_PER_WINDOW;
  } catch (err: unknown) {
    console.warn("[Arsad AI] Redis rate-limit fallback:", err instanceof Error ? err.name : "Error");
    return isRateLimitedInMemory(ip);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function POST(req: NextRequest) {
  const forwardedFor = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const rawIp = (forwardedFor ? forwardedFor.split(",")[0] : realIp) || "unknown";
  const clientIp = rawIp.replace(/[^a-zA-Z0-9.:_-]/g, "").slice(0, 100) || "unknown";

  if (await isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        error: "Too many messages sent in a short time. Please wait a few minutes or contact Arsad directly.",
      },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Invalid request payload.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Arsad AI live service is not configured yet. Please set GROQ_API_KEY on the server, or reach out directly via email or WhatsApp.",
        code: "AI_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  const instructions = `${ARSAD_SYSTEM_PROMPT}\n\n${buildPortfolioKnowledgeContext()}`;
  const client = new OpenAI({
    apiKey,
    baseURL: GROQ_BASE_URL,
    timeout: PROVIDER_TIMEOUT_MS,
  });

  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: instructions },
        ...parsed.data.messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ],
      temperature: 0.3,
      max_tokens: 600,
    });

    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) {
      throw new Error("Empty xAI Grok response");
    }

    return NextResponse.json({ reply }, { status: 200 });
  } catch (err: unknown) {
    const status = typeof err === "object" && err !== null && "status" in err ? (err as { status?: number }).status : undefined;
    const isTimeout = err instanceof Error && (err.name === "AbortError" || err.name === "APIConnectionTimeoutError");

    console.error("[Arsad AI] Groq error:", status ?? (err instanceof Error ? err.name : "Unknown"));

    if (status === 401 || status === 403) {
      return NextResponse.json(
        { error: "Arsad AI authentication failed. Please verify GROQ_API_KEY or contact Arsad directly." },
        { status: 502 }
      );
    }

    if (status === 402 || status === 429) {
      return NextResponse.json(
        { error: "Arsad AI is currently busy or out of credits. Please try again later or contact Arsad directly." },
        { status: 429 }
      );
    }

    if (isTimeout) {
      return NextResponse.json(
        { error: "Arsad AI took too long to respond. Please try again or contact Arsad directly." },
        { status: 504 }
      );
    }

    return NextResponse.json(
      { error: "Arsad AI is temporarily unavailable. Please try again shortly or contact Arsad directly." },
      { status: 502 }
    );
  }
}
