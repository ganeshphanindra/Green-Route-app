package com.greenroute.app;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognizerIntent;
import android.util.Log;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.chip.Chip;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.greenroute.app.adapter.ChatMessageAdapter;
import com.greenroute.app.model.ChatMessage;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class AiAssistantActivity extends AppCompatActivity {

    private static final String TAG = "AiAssistantActivity";
    private static final int REQUEST_CODE_SPEECH = 1001;

    private TextView tvGreetingTitle;
    private RecyclerView rvChatMessages;
    private EditText etMessage;
    private View btnSend;
    private ImageButton btnVoice;
    private MaterialToolbar toolbar;

    private ChatMessageAdapter chatAdapter;
    private List<ChatMessage> messageList;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ai_assistant);

        initViews();
        setupToolbar();
        setupGreeting();
        setupChatList();
        setupQuickActionChips();
        setupInputListeners();

        loadInitialWelcomeMessage();
    }

    private View btnBack;

    private void initViews() {
        btnBack = findViewById(R.id.btnBack);
        toolbar = findViewById(R.id.toolbar);
        tvGreetingTitle = findViewById(R.id.tvGreetingTitle);
        rvChatMessages = findViewById(R.id.rvChatMessages);
        etMessage = findViewById(R.id.etMessage);
        btnSend = findViewById(R.id.btnSend);
        btnVoice = findViewById(R.id.btnVoice);
    }

    private void setupToolbar() {
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }
        if (toolbar != null) {
            toolbar.setNavigationOnClickListener(v -> finish());
        }
    }

    private void setupGreeting() {
        FirebaseUser user = FirebaseAuth.getInstance().getCurrentUser();
        String name = "Greenroute123";
        if (user != null && user.getEmail() != null && !user.getEmail().isEmpty()) {
            name = user.getEmail().split("@")[0];
            if (name.length() > 0) {
                name = name.substring(0, 1).toUpperCase() + name.substring(1);
            }
        } else if (user != null && user.getDisplayName() != null && !user.getDisplayName().isEmpty()) {
            name = user.getDisplayName();
        }
        if (tvGreetingTitle != null) {
            tvGreetingTitle.setText("Hello " + name);
        }
    }

    private void setupChatList() {
        messageList = new ArrayList<>();
        chatAdapter = new ChatMessageAdapter(messageList);
        if (rvChatMessages != null) {
            LinearLayoutManager layoutManager = new LinearLayoutManager(this);
            layoutManager.setStackFromEnd(true);
            rvChatMessages.setLayoutManager(layoutManager);
            rvChatMessages.setAdapter(chatAdapter);
        }
    }

    private void loadInitialWelcomeMessage() {
        String welcome = "Hello!\nI'm GreenRoute AI.\n\nI can help you\n• Open app screens\n• Find routes\n• Show history\n• Open settings\n• Show Eco Analytics\n• Give eco tips";
        messageList.add(new ChatMessage(welcome, false, System.currentTimeMillis()));
        chatAdapter.notifyItemInserted(messageList.size() - 1);
    }

    private void setupQuickActionChips() {
        setupChip(R.id.chipEcoAnalytics, "Show Eco Analytics");
        setupChip(R.id.chipHistory, "Show History");
        setupChip(R.id.chipSettings, "Settings");
        setupChip(R.id.chipProfile, "Open Profile");
        setupChip(R.id.chipNavigate, "Navigate to Chennai");
        setupChip(R.id.chipEcoTips, "Eco Tips");
    }

    private void setupChip(int chipId, String promptText) {
        View chip = findViewById(chipId);
        if (chip != null) {
            chip.setOnClickListener(v -> processUserPrompt(promptText));
        }
    }

    private void setupInputListeners() {
        if (btnSend != null) {
            btnSend.setOnClickListener(v -> {
                String text = etMessage != null ? etMessage.getText().toString().trim() : "";
                if (!text.isEmpty()) {
                    processUserPrompt(text);
                    if (etMessage != null) etMessage.setText("");
                }
            });
        }

        if (btnVoice != null) {
            btnVoice.setOnClickListener(v -> startVoiceInput());
        }
    }

    private void startVoiceInput() {
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault());
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak to GreenRoute AI...");
        try {
            startActivityForResult(intent, REQUEST_CODE_SPEECH);
        } catch (Exception e) {
            Toast.makeText(this, "Speech recognition not supported on this device", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_CODE_SPEECH && resultCode == RESULT_OK && data != null) {
            ArrayList<String> result = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (result != null && !result.isEmpty()) {
                String spokenText = result.get(0);
                processUserPrompt(spokenText);
            }
        }
    }

    private void processUserPrompt(String userText) {
        if (userText == null || userText.trim().isEmpty()) return;

        // 1. User Chat Bubble
        messageList.add(new ChatMessage(userText, true, System.currentTimeMillis()));
        chatAdapter.notifyItemInserted(messageList.size() - 1);
        if (rvChatMessages != null) {
            rvChatMessages.smoothScrollToPosition(messageList.size() - 1);
        }

        // 2. Add Thinking / Typing State AI Bubble
        ChatMessage thinkingMessage = new ChatMessage("GreenRoute AI is thinking...", false, System.currentTimeMillis(), true);
        messageList.add(thinkingMessage);
        int thinkingPos = messageList.size() - 1;
        chatAdapter.notifyItemInserted(thinkingPos);
        if (rvChatMessages != null) {
            rvChatMessages.smoothScrollToPosition(thinkingPos);
        }

        // 3. Query Gemini API Asynchronously
        GeminiManager.getInstance().sendMessage(this, userText, new GeminiManager.GeminiCallback() {
            @Override
            public void onSuccess(String aiResponse) {
                updateAiBubble(thinkingMessage, aiResponse, userText);
            }

            @Override
            public void onError(String errorMessage) {
                String displayErr = errorMessage;
                if (displayErr == null || displayErr.trim().isEmpty()) {
                    displayErr = "I couldn't reach the AI service right now. Please check your internet connection and try again.";
                }
                updateAiBubble(thinkingMessage, displayErr, null);
            }
        });
    }

    private void updateAiBubble(ChatMessage targetBubble, String rawResponse, @Nullable String originalUserText) {
        String messageToDisplay = rawResponse;
        String actionStr = "UNKNOWN";
        String destination = null;
        String source = null;

        if (originalUserText != null) {
            try {
                String jsonPart = rawResponse;
                if (rawResponse.contains("{") && rawResponse.contains("}")) {
                    int start = rawResponse.indexOf("{");
                    int end = rawResponse.lastIndexOf("}") + 1;
                    jsonPart = rawResponse.substring(start, end);
                }

                JsonObject jsonObj = JsonParser.parseString(jsonPart).getAsJsonObject();
                if (jsonObj.has("message")) {
                    messageToDisplay = jsonObj.get("message").getAsString();
                }
                if (jsonObj.has("action")) {
                    actionStr = jsonObj.get("action").getAsString();
                }
                if (jsonObj.has("destination")) {
                    destination = jsonObj.get("destination").getAsString();
                }
                if (jsonObj.has("source")) {
                    source = jsonObj.get("source").getAsString();
                }
            } catch (Exception e) {
                messageToDisplay = rawResponse;
                CommandParser.ParseResult fallbackResult = CommandParser.parse(originalUserText, this);
                if (fallbackResult != null && fallbackResult.getType() != CommandParser.CommandType.UNKNOWN) {
                    actionStr = fallbackResult.getType().name();
                    source = fallbackResult.getSource();
                    destination = fallbackResult.getDestination();
                }
            }
        }

        int index = messageList.indexOf(targetBubble);
        if (index != -1) {
            targetBubble.setText(messageToDisplay);
            targetBubble.setTyping(false);
            chatAdapter.notifyItemChanged(index);
        } else {
            addAiBubble(messageToDisplay);
        }

        if (rvChatMessages != null && !messageList.isEmpty()) {
            rvChatMessages.smoothScrollToPosition(messageList.size() - 1);
        }

        final String finalAction = actionStr;
        final String finalSrc = source;
        final String finalDst = destination;
        if (finalAction != null && !"UNKNOWN".equalsIgnoreCase(finalAction) && !"NONE".equalsIgnoreCase(finalAction)) {
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                handleIntentAction(finalAction, finalSrc, finalDst);
            }, 800);
        }
    }

    private void addAiBubble(String text) {
        messageList.add(new ChatMessage(text, false, System.currentTimeMillis()));
        chatAdapter.notifyItemInserted(messageList.size() - 1);
        if (rvChatMessages != null) {
            rvChatMessages.smoothScrollToPosition(messageList.size() - 1);
        }
    }

    private void handleIntentAction(String actionStr, String source, String destination) {
        if (actionStr == null || actionStr.equalsIgnoreCase("UNKNOWN") || actionStr.equalsIgnoreCase("NONE")) {
            return;
        }

        Intent intent = null;
        switch (actionStr.toUpperCase(Locale.getDefault())) {
            case "OPEN_ANALYTICS":
            case "OPEN_ECO_ANALYTICS":
            case "SHOW_BADGE":
            case "SHOW_WEEKLY_ACTIVITY":
            case "SHOW_VEHICLE_USAGE":
                intent = new Intent(this, AnalyticsActivity.class);
                break;

            case "OPEN_HISTORY":
            case "SHOW_RECENT_TRIPS":
                intent = new Intent(this, HistoryActivity.class);
                break;

            case "OPEN_PROFILE":
                intent = new Intent(this, ProfileActivity.class);
                break;

            case "OPEN_SETTINGS":
                intent = new Intent(this, SettingsActivity.class);
                break;

            case "OPEN_NAVIGATION":
            case "NAVIGATE":
                intent = new Intent(this, NavigationActivity.class);
                if (source != null && !source.isEmpty()) intent.putExtra("source", source);
                if (destination != null && !destination.isEmpty()) intent.putExtra("destination", destination);
                break;

            case "OPEN_ECO_TIPS":
                // Handled in chat bubble
                break;

            default:
                break;
        }

        if (intent != null) {
            intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            startActivity(intent);
        }
    }
}
