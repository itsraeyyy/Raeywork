import "server-only";

import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { isAdminAuthenticated } from "@/lib/server/auth";

export function apiError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function requireStudioApi(): Promise<NextResponse | null> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return apiError("Your studio session has expired. Sign in again to continue.", 401);
  }
  return null;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function firstZodIssue(error: { issues: Array<{ message: string; path: PropertyKey[] }> }): {
  message: string;
  field: string | null;
} {
  const issue = error.issues[0];
  return {
    message: issue?.message || "Some of the submitted fields are invalid.",
    field: issue?.path?.[0] != null ? String(issue.path[0]) : null,
  };
}

export function parseWithSchema<T>(schema: ZodType<T>, data: unknown) {
  const result = schema.safeParse(data);
  if (!result.success) {
    return { ok: false as const, ...firstZodIssue(result.error) };
  }
  return { ok: true as const, data: result.data };
}
