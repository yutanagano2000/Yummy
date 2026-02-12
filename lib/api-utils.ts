import { NextRequest, NextResponse } from "next/server";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

type ApiHandler<T> = () => Promise<T>;
type AuthenticatedHandler<T> = (user: User) => Promise<NextResponse<T>>;
type AuthenticatedRequestHandler<T> = (user: User, request: NextRequest) => Promise<NextResponse<T>>;

interface ApiErrorOptions {
  status?: number;
  logError?: boolean;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function handleApiError(
  error: unknown,
  defaultMessage: string,
  options: ApiErrorOptions = {}
): NextResponse {
  const { status = 500, logError = true } = options;

  if (logError && process.env.NODE_ENV === "development") {
    console.error(`API Error: ${defaultMessage}`, error);
  }

  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status }
    );
  }

  return NextResponse.json({ error: defaultMessage }, { status });
}

export async function withApiHandler<T>(
  handler: ApiHandler<T>,
  errorMessage: string
): Promise<NextResponse> {
  try {
    const result = await handler();
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, errorMessage);
  }
}

export function unauthorized(message = "認証が必要です"): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function notFound(message = "リソースが見つかりません"): NextResponse {
  return NextResponse.json({ error: message }, { status: 404 });
}

export function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function success<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function created<T>(data: T): NextResponse {
  return NextResponse.json(data, { status: 201 });
}

/**
 * 認証付きAPIハンドラーラッパー
 * 認証チェックを行い、認証済みユーザーをハンドラーに渡す
 */
export function withAuth<T>(
  handler: AuthenticatedHandler<T>,
  errorMessage: string
) {
  return async (): Promise<NextResponse> => {
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return unauthorized();
      }

      return await handler(user);
    } catch (error) {
      return handleApiError(error, errorMessage);
    }
  };
}

/**
 * 認証付きAPIハンドラーラッパー（リクエスト付き）
 * 認証チェックを行い、認証済みユーザーとリクエストをハンドラーに渡す
 */
export function withAuthRequest<T>(
  handler: AuthenticatedRequestHandler<T>,
  errorMessage: string
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return unauthorized();
      }

      return await handler(user, request);
    } catch (error) {
      return handleApiError(error, errorMessage);
    }
  };
}
