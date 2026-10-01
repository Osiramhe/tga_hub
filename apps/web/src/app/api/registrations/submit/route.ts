import type { SubmitRegistrationInput, SubmitRegistrationResponse } from "@gah/types";
import { NextResponse } from "next/server";

import { env } from "@/env";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SubmitRegistrationInput;
    const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/public/registrations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });

    const json = (await response.json()) as SubmitRegistrationResponse & {
      message?: string | string[];
      error?: string;
    };

    const errorMessage =
      typeof json.message === "string"
        ? json.message
        : Array.isArray(json.message)
          ? json.message[0]
          : json.error;

    if (response.status === 409) {
      return NextResponse.json(
        {
          success: false,
          error: errorMessage ?? "It looks like you may already be registered.",
          code: "ALREADY_REGISTERED",
        },
        { status: 409 },
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: errorMessage ?? "Registration failed" },
        { status: response.status },
      );
    }

    return NextResponse.json(json);
  } catch {
    return NextResponse.json({ success: false, error: "Registration failed" }, { status: 500 });
  }
}
