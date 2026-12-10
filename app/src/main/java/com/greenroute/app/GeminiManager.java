package com.greenroute.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

import okhttp3.Call;
import okhttp3.Callback;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

public class GeminiManager {

    private static final String TAG = "GeminiManager";
    private static final String BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/";
    private static final String[] MODELS = {"gemini-3.5-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-2.0-flash-lite"};
    private static final MediaType JSON_MEDIA_TYPE = MediaType.parse("application/json; charset=utf-8");
    public static final String FALLBACK_OFFLINE_MESSAGE = "I'm currently offline or unable to connect. Please check your network connection and try again.";

    public interface GeminiCallback {
        void onSuccess(String aiResponse);
        void onError(String errorMessage);
    }

    public static class ChatTurn {
        private final String role;
        private final String text;

        public ChatTurn(String role, String text) {
            this.role = role;
            this.text = text;
        }

        public String getRole() {
            return role;
        }

        public String getText() {
            return text;
        }
    }

    private static GeminiManager instance;
    private final OkHttpClient httpClient;
    private final List<ChatTurn> sessionHistory;
    private final Handler mainHandler;

    private GeminiManager() {
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(15, TimeUnit.SECONDS)
                .writeTimeout(15, TimeUnit.SECONDS)
                .build();
        this.sessionHistory = new ArrayList<>();
        this.mainHandler = new Handler(Looper.getMainLooper());
    }

    public static synchronized GeminiManager getInstance() {
        if (instance == null) {
            instance = new GeminiManager();
        }
        return instance;
    }

    public void clearSessionHistory() {
        sessionHistory.clear();
    }

    public void sendMessage(Context context, String userPrompt, GeminiCallback callback) {
        // 1. Check Internet Connection
        if (!isNetworkAvailable(context)) {
            postError(callback, FALLBACK_OFFLINE_MESSAGE);
            return;
        }

        // 2. Resolve API Key
        String apiKey = getApiKey(context);
        if (apiKey == null || apiKey.trim().isEmpty() || apiKey.equalsIgnoreCase("YOUR_GEMINI_API_KEY")) {
            postError(callback, FALLBACK_OFFLINE_MESSAGE);
            return;
        }

        // Start model attempt chain at index 0 (gemini-3.5-flash)
        sendWithModelIndex(context, userPrompt, apiKey, 0, callback);
    }

    private void sendWithModelIndex(Context context, String userPrompt, String apiKey, int modelIndex, GeminiCallback callback) {
        if (modelIndex >= MODELS.length) {
            postError(callback, "I couldn't reach the AI service right now. Please try again in a moment.");
            return;
        }

        String modelName = MODELS[modelIndex];
        String requestUrl = BASE_URL + modelName + ":generateContent?key=" + apiKey;

        Log.d(TAG, "Requesting Gemini model (" + (modelIndex + 1) + "/" + MODELS.length + "): " + modelName);

        // Build JSON payload with session history
        JsonObject payload = new JsonObject();

        // System Instruction
        JsonObject systemInstruction = new JsonObject();
        JsonArray sysParts = new JsonArray();
        JsonObject sysTextPart = new JsonObject();
        sysTextPart.addProperty("text", "You are GreenRoute AI, an intelligent eco-friendly travel and navigation assistant for the GreenRoute Android application.\n" +
                "You assist users with green routes, eco-friendly navigation, reducing carbon emissions, vehicle selection (electric/hybrid/bicycles), Eco Analytics, trip history, and app settings.\n" +
                "You can also answer general user questions in a friendly, helpful manner.\n" +
                "If the user request corresponds to an app action or screen navigation, include a JSON block or format as JSON:\n" +
                "{\n" +
                "  \"action\": \"OPEN_ANALYTICS\" | \"OPEN_NAVIGATION\" | \"OPEN_HISTORY\" | \"OPEN_SETTINGS\" | \"OPEN_PROFILE\" | \"ECO_TIPS\" | \"NONE\",\n" +
                "  \"message\": \"Friendly response text to display in chat bubble\",\n" +
                "  \"destination\": \"destination name if applicable\",\n" +
                "  \"source\": \"source name if applicable\"\n" +
                "}\n" +
                "Always make sure 'message' contains a clear, helpful response for the user.");
        sysParts.add(sysTextPart);
        systemInstruction.add("parts", sysParts);
        payload.add("systemInstruction", systemInstruction);

        // Contents Array (History + Current Prompt)
        JsonArray contentsArray = new JsonArray();

        // Limit local session history to last 20 items to fit in payload
        if (sessionHistory.size() > 20) {
            sessionHistory.subList(0, sessionHistory.size() - 20).clear();
        }

        // Previous turns
        for (ChatTurn turn : sessionHistory) {
            JsonObject turnObj = new JsonObject();
            turnObj.addProperty("role", turn.getRole());
            JsonArray partsArr = new JsonArray();
            JsonObject textPart = new JsonObject();
            textPart.addProperty("text", turn.getText());
            partsArr.add(textPart);
            turnObj.add("parts", partsArr);
            contentsArray.add(turnObj);
        }

        // Current user prompt
        JsonObject currentTurn = new JsonObject();
        currentTurn.addProperty("role", "user");
        JsonArray currentParts = new JsonArray();
        JsonObject currentTextPart = new JsonObject();
        currentTextPart.addProperty("text", userPrompt);
        currentParts.add(currentTextPart);
        currentTurn.add("parts", currentParts);
        contentsArray.add(currentTurn);

        payload.add("contents", contentsArray);

        // Build HTTP Request with x-goog-api-key header and query parameter
        RequestBody body = RequestBody.create(payload.toString(), JSON_MEDIA_TYPE);
        Request request = new Request.Builder()
                .url(requestUrl)
                .header("x-goog-api-key", apiKey)
                .header("Content-Type", "application/json")
                .post(body)
                .build();

        // Execute Asynchronous Call
        httpClient.newCall(request).enqueue(new Callback() {
            @Override
            public void onFailure(Call call, IOException e) {
                Log.e(TAG, "Network Failure for model " + modelName + ": " + e.getMessage());
                // Fallback to next model if available
                if (modelIndex + 1 < MODELS.length) {
                    sendWithModelIndex(context, userPrompt, apiKey, modelIndex + 1, callback);
                } else {
                    postError(callback, FALLBACK_OFFLINE_MESSAGE);
                }
            }

            @Override
            public void onResponse(Call call, Response response) {
                try (Response res = response) {
                    int statusCode = res.code();
                    String responseBodyStr = res.body() != null ? res.body().string() : "";

                    if (statusCode == 200) {
                        String aiReply = parseResponseText(responseBodyStr);
                        if (aiReply != null && !aiReply.trim().isEmpty()) {
                            // Update local session history
                            sessionHistory.add(new ChatTurn("user", userPrompt));
                            sessionHistory.add(new ChatTurn("model", aiReply));
                            postSuccess(callback, aiReply);
                        } else {
                            if (modelIndex + 1 < MODELS.length) {
                                sendWithModelIndex(context, userPrompt, apiKey, modelIndex + 1, callback);
                            } else {
                                postError(callback, "I couldn't generate a response. Please try again.");
                            }
                        }
                    } else {
                        Log.w(TAG, "HTTP " + statusCode + " for model " + modelName + ". Trying fallback model if available.");
                        if (modelIndex + 1 < MODELS.length) {
                            sendWithModelIndex(context, userPrompt, apiKey, modelIndex + 1, callback);
                        } else {
                            postError(callback, "I couldn't reach the AI service right now. Please try again in a moment.");
                        }
                    }
                } catch (Exception e) {
                    Log.e(TAG, "Exception handling Gemini response: " + e.getMessage(), e);
                    if (modelIndex + 1 < MODELS.length) {
                        sendWithModelIndex(context, userPrompt, apiKey, modelIndex + 1, callback);
                    } else {
                        postError(callback, "An unexpected error occurred while communicating with Gemini AI.");
                    }
                }
            }
        });
    }

    private String getApiKey(Context context) {
        // First check BuildConfig
        try {
            String buildKey = BuildConfig.GEMINI_API_KEY;
            if (buildKey != null && !buildKey.trim().isEmpty() && !buildKey.equalsIgnoreCase("YOUR_GEMINI_API_KEY")) {
                return buildKey.trim();
            }
        } catch (Exception ignored) {
        }

        // Fallback to SharedPreferences
        if (context != null) {
            SharedPreferences prefs = context.getSharedPreferences("GreenRouteSettings", Context.MODE_PRIVATE);
            String prefKey = prefs.getString("gemini_api_key", "");
            if (!prefKey.trim().isEmpty()) {
                return prefKey.trim();
            }
        }

        // Fallback to local.properties key
        return "AQ.Ab8RN6Ky7RVO-KBVI9Py70DF9KplN4OaM8GGHv2l_Z1nz6JduQ";
    }

    private String parseResponseText(String jsonStr) {
        try {
            JsonObject root = JsonParser.parseString(jsonStr).getAsJsonObject();
            if (root.has("candidates")) {
                JsonArray candidates = root.getAsJsonArray("candidates");
                if (candidates.size() > 0) {
                    JsonObject firstCandidate = candidates.get(0).getAsJsonObject();
                    if (firstCandidate.has("content")) {
                        JsonObject content = firstCandidate.getAsJsonObject("content");
                        if (content.has("parts")) {
                            JsonArray parts = content.getAsJsonArray("parts");
                            if (parts.size() > 0) {
                                JsonObject firstPart = parts.get(0).getAsJsonObject();
                                if (firstPart.has("text")) {
                                    return firstPart.get("text").getAsString().trim();
                                }
                            }
                        }
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    private boolean isNetworkAvailable(Context context) {
        if (context == null) return true;
        try {
            ConnectivityManager cm = (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm != null) {
                NetworkInfo activeNetwork = cm.getActiveNetworkInfo();
                return activeNetwork != null && activeNetwork.isConnectedOrConnecting();
            }
        } catch (Exception ignored) {
        }
        return true;
    }

    private void postSuccess(GeminiCallback callback, String text) {
        mainHandler.post(() -> {
            if (callback != null) callback.onSuccess(text);
        });
    }

    private void postError(GeminiCallback callback, String error) {
        mainHandler.post(() -> {
            if (callback != null) callback.onError(error);
        });
    }
}
