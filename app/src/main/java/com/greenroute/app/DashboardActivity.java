package com.greenroute.app;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

/**
 * DashboardActivity managing the main eco dashboard, green route search, and Floating AI Assistant.
 */
public class DashboardActivity extends AppCompatActivity implements FloatingAIAssistant.OnAssistantActionListener {

    protected FloatingAIAssistant floatingAiAssistant;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_dashboard);
        setupFloatingAiAssistantView();
    }

    protected void setupFloatingAiAssistantView() {
        ViewGroup rootView = findViewById(android.R.id.content);
        if (rootView == null) return;

        // Hide static layout container if present
        View fabAiContainer = findViewById(R.id.fabAiContainer);
        if (fabAiContainer != null) {
            fabAiContainer.setVisibility(View.GONE);
        }

        if (floatingAiAssistant == null) {
            floatingAiAssistant = new FloatingAIAssistant(this);
            floatingAiAssistant.setOnAssistantActionListener(this);
        }

        if (floatingAiAssistant.getParent() != null) {
            ((ViewGroup) floatingAiAssistant.getParent()).removeView(floatingAiAssistant);
        }

        floatingAiAssistant.setVisibility(View.VISIBLE);

        android.widget.FrameLayout.LayoutParams lp = new android.widget.FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        );
        rootView.addView(floatingAiAssistant, lp);
        floatingAiAssistant.bringToFront();
    }

    @Override
    public void onFindGreenRoute() {
        Toast.makeText(this, "🌱 Calculating lowest emission Green Route...", Toast.LENGTH_SHORT).show();
    }

    @Override
    public void onCarbonCalculator() {
        Toast.makeText(this, "📊 Opening Carbon Emission Calculator...", Toast.LENGTH_SHORT).show();
    }

    @Override
    public void onEcoTips() {
        Toast.makeText(this, "💡 Eco Tip: Taking public transit saves up to 85% CO₂ emissions!", Toast.LENGTH_LONG).show();
    }

    @Override
    public void onVoiceAssistant() {
        Toast.makeText(this, "🎙️ Green AI Voice Assistant listening...", Toast.LENGTH_SHORT).show();
    }

    @Override
    public void onRouteHistory() {
        startActivity(new Intent(this, HistoryActivity.class));
    }
}
