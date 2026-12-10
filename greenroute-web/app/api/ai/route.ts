import { NextResponse } from 'next/server';

// Currently supported Google Gemini Models matching Android GeminiManager.java
const GEMINI_MODELS = [
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.0-flash',
];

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

    // Read server-side GEMINI_API_KEY only
    const apiKey = process.env.GEMINI_API_KEY || '';

    if (!apiKey || !apiKey.trim()) {
      return NextResponse.json({
        success: false,
        error: 'Gemini API key is not configured.',
        text: 'Gemini API key is not configured in .env.local.',
      });
    }

    let responseText = '';
    let lastStatusCode = 0;
    let lastErrorMessage = '';

    // Attempt generation with model fallback chain
    for (const modelName of GEMINI_MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey.trim()}`;
        
        const payload = {
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt.trim() }],
            },
          ],
        };

        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey.trim(),
          },
          body: JSON.stringify(payload),
        });

        lastStatusCode = res.status;

        if (res.ok) {
          const data = await res.json();
          if (data && data.candidates && data.candidates.length > 0) {
            const candidate = data.candidates[0];
            if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
              responseText = candidate.content.parts[0].text.trim();
              if (responseText) break; // Success!
            }
          }
        } else {
          const errData = await res.json().catch(() => ({}));
          lastErrorMessage = errData?.error?.message || `HTTP ${res.status}`;
          console.warn(`[Gemini Model Fallback]: '${modelName}' failed with status ${res.status}:`, lastErrorMessage);
        }
      } catch (err: unknown) {
        lastErrorMessage = err instanceof Error ? err.message : String(err);
        console.warn(`[Gemini Model Exception]: '${modelName}' request error:`, lastErrorMessage);
      }
    }

    // Diagnostic error handling if all models fail
    if (!responseText) {
      let diagnosticMessage = 'Unable to reach Gemini service.';

      if (lastStatusCode === 401 || lastStatusCode === 403) {
        diagnosticMessage = 'Gemini API authentication or permission problem.';
      } else if (lastStatusCode === 429) {
        diagnosticMessage = 'Gemini request limit reached. Please try again shortly.';
      } else if (lastStatusCode >= 500) {
        diagnosticMessage = 'Gemini service temporarily unavailable.';
      }

      // Keyword fallback for offline/command handling if network fails
      let action = 'NONE';
      const lower = prompt.toLowerCase();

      if (lower.includes('analytics') || lower.includes('chart') || lower.includes('badge')) {
        action = 'OPEN_ANALYTICS';
      } else if (lower.includes('history') || lower.includes('recent trip')) {
        action = 'OPEN_HISTORY';
      } else if (lower.includes('setting') || lower.includes('dark mode')) {
        action = 'OPEN_SETTINGS';
      } else if (lower.includes('profile') || lower.includes('account')) {
        action = 'OPEN_PROFILE';
      } else if (lower.includes('tip') || lower.includes('eco tip')) {
        action = 'ECO_TIPS';
      }

      return NextResponse.json({
        success: false,
        text: diagnosticMessage,
        action,
      });
    }

    // Parse action JSON block if returned by Gemini response
    let action = 'NONE';
    let messageText = responseText;
    let destination = '';

    try {
      const jsonMatch = responseText.match(/\{[\s\S]*"action"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.action) action = parsed.action;
        if (parsed.message) messageText = parsed.message;
        if (parsed.destination) destination = parsed.destination;
      }
    } catch {
      // Non-JSON raw text fallback
    }

    return NextResponse.json({
      success: true,
      text: messageText,
      rawText: responseText,
      action,
      destination,
    });
  } catch (globalErr: unknown) {
    const msg = globalErr instanceof Error ? globalErr.message : String(globalErr);
    console.error('[Gemini Server API Exception]:', msg);
    return NextResponse.json({
      success: false,
      error: 'Unable to reach Gemini service.',
      text: 'Unable to reach Gemini service.',
    });
  }
}
