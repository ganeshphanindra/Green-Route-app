import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];

const SYSTEM_INSTRUCTION = `You are GreenRoute AI, an intelligent eco-friendly travel and navigation assistant for the GreenRoute application.
You assist users with green routes, eco-friendly navigation, reducing carbon emissions, vehicle selection, Eco Analytics, trip history, and app settings.
You answer user questions in a friendly, helpful, and clear manner.
If the user request corresponds to an app action or screen navigation, include a JSON block formatted as:
{
  "action": "OPEN_ANALYTICS" | "OPEN_NAVIGATION" | "OPEN_HISTORY" | "OPEN_SETTINGS" | "OPEN_PROFILE" | "ECO_TIPS" | "NONE",
  "message": "Friendly response text to display in chat bubble",
  "destination": "destination name if applicable"
}
Always make sure 'message' contains a clear, helpful response for the user.`;

function detectFallbackAction(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes('analytics') || lower.includes('chart') || lower.includes('badge')) {
    return 'OPEN_ANALYTICS';
  }
  if (lower.includes('history') || lower.includes('recent trip')) {
    return 'OPEN_HISTORY';
  }
  if (lower.includes('setting') || lower.includes('dark mode')) {
    return 'OPEN_SETTINGS';
  }
  if (lower.includes('profile') || lower.includes('account')) {
    return 'OPEN_PROFILE';
  }
  if (lower.includes('route') || lower.includes('navigate') || lower.includes('go to')) {
    return 'OPEN_NAVIGATION';
  }
  return 'NONE';
}

function parseGeminiPayload(rawText: string): {
  message: string;
  action: string;
  destination?: string;
} {
  const trimmed = rawText.trim();
  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(stripped) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object') {
      const msg =
        typeof parsed.message === 'string' && parsed.message.trim()
          ? parsed.message.trim()
          : stripped;
      const action =
        typeof parsed.action === 'string' && parsed.action.trim()
          ? parsed.action.trim()
          : 'NONE';
      const destination =
        typeof parsed.destination === 'string' && parsed.destination.trim()
          ? parsed.destination.trim()
          : undefined;
      return { message: msg, action, destination };
    }
  } catch {
    // Plain text or malformed JSON: return text as-is without fences
  }

  return { message: stripped || trimmed, action: 'NONE' };
}

function classifyGeminiError(statusCode: number, message: string): { status: number; diagnostic: string } {
  const msgLower = message.toLowerCase();

  if (
    statusCode === 401 ||
    msgLower.includes('api key not valid') ||
    msgLower.includes('api_key_invalid') ||
    msgLower.includes('access_token_type_unsupported') ||
    msgLower.includes('unauthenticated')
  ) {
    return {
      status: 401,
      diagnostic:
        'Invalid Gemini API key. Please set a valid Google AI Studio API key (starting with "AIza") in GEMINI_API_KEY in .env.local.',
    };
  }

  if (statusCode === 403 || msgLower.includes('permission_denied') || msgLower.includes('permission denied')) {
    return {
      status: 403,
      diagnostic:
        'Gemini API permission denied. Ensure the Generative Language API is enabled and the API key has no conflicting restrictions.',
    };
  }

  if (statusCode === 429 || msgLower.includes('quota') || msgLower.includes('resource_exhausted') || msgLower.includes('rate limit')) {
    return {
      status: 429,
      diagnostic: 'Gemini API quota exceeded. Please wait a moment or check your Google AI Studio quota.',
    };
  }

  if (statusCode === 404 || msgLower.includes('not found') || msgLower.includes('not_found') || msgLower.includes('unsupported')) {
    return {
      status: 404,
      diagnostic: 'Unsupported Gemini model. The configured model is not available for this API key.',
    };
  }

  if (
    msgLower.includes('fetch failed') ||
    msgLower.includes('enotfound') ||
    msgLower.includes('econnrefused') ||
    msgLower.includes('etimedout') ||
    msgLower.includes('network') ||
    msgLower.includes('timeout')
  ) {
    return {
      status: 503,
      diagnostic: 'Network connection failure while contacting Gemini API. Please check your internet connection.',
    };
  }

  if (statusCode >= 500) {
    return {
      status: 502,
      diagnostic: 'Gemini API server error. Google AI service is temporarily unavailable.',
    };
  }

  return {
    status: statusCode || 500,
    diagnostic: message || 'Unexpected error communicating with Gemini API.',
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt } = body;

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json(
        { success: false, error: 'User prompt is required.' },
        { status: 400 }
      );
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Gemini API key is not configured in .env.local.',
          text: 'Gemini API key is not configured in .env.local.',
          action: detectFallbackAction(prompt),
        },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    let responseText = '';
    let lastStatusCode = 0;
    let lastErrorMessage = '';

    for (const model of GEMINI_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt.trim(),
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
          },
        });

        const text = response.text?.trim() || '';
        if (text) {
          responseText = text;
          break;
        }
      } catch (err: unknown) {
        const errObj = err as { status?: number; message?: string };
        lastStatusCode = typeof errObj?.status === 'number' ? errObj.status : 0;
        lastErrorMessage = err instanceof Error ? err.message : String(err);
        console.warn(`[Gemini SDK] Model '${model}' failed (${lastStatusCode}):`, lastErrorMessage);

        // Stop immediately on auth/permission/quota errors; no need to retry other models
        if (lastStatusCode === 401 || lastStatusCode === 403 || lastStatusCode === 429) {
          break;
        }
      }
    }

    if (!responseText) {
      const { status, diagnostic } = classifyGeminiError(lastStatusCode, lastErrorMessage);
      return NextResponse.json(
        {
          success: false,
          error: diagnostic,
          text: diagnostic,
          action: detectFallbackAction(prompt),
        },
        { status }
      );
    }

    const parsed = parseGeminiPayload(responseText);

    return NextResponse.json({
      success: true,
      text: parsed.message,
      action: parsed.action,
      ...(parsed.destination ? { destination: parsed.destination } : {}),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json(
      { success: false, error: message, text: message },
      { status: 500 }
    );
  }
}
