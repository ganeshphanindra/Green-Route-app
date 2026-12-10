package com.greenroute.app;

import android.graphics.Color;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import com.google.android.material.appbar.MaterialToolbar;

public class PrivacyPolicyActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout rootLayout = new LinearLayout(this);
        rootLayout.setOrientation(LinearLayout.VERTICAL);
        rootLayout.setBackgroundColor(Color.parseColor("#F5FBF5"));

        MaterialToolbar toolbar = new MaterialToolbar(this);
        toolbar.setTitle("Privacy Policy");
        toolbar.setTitleTextColor(Color.parseColor("#2E7D32"));
        toolbar.setNavigationIcon(android.R.drawable.ic_menu_revert);
        toolbar.setNavigationOnClickListener(v -> finish());
        rootLayout.addView(toolbar);

        ScrollView scrollView = new ScrollView(this);
        TextView tvContent = new TextView(this);
        int paddingPx = (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 20, getResources().getDisplayMetrics());
        tvContent.setPadding(paddingPx, paddingPx, paddingPx, paddingPx);
        tvContent.setTextColor(Color.parseColor("#1B5E20"));
        tvContent.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        tvContent.setLineSpacing(8f, 1.2f);
        tvContent.setText(
            "🌱 GreenRoute Privacy Policy\n\n" +
            "1. Data Collection & Use:\n" +
            "GreenRoute is committed to protecting your privacy. We collect location data solely to calculate eco-friendly routes and estimate carbon savings.\n\n" +
            "2. Location Processing:\n" +
            "GPS location is processed in real time and encrypted during transmission. Location data is never stored unnecessarily or shared with third-party advertisers.\n\n" +
            "3. Account & Firebase Security:\n" +
            "User credentials and trip history are safely authenticated and stored using Firebase. You can manage or delete your data anytime.\n\n" +
            "4. Security:\n" +
            "We use industry-standard encryption to protect your account data and travel logs.\n\n" +
            "Contact: privacy@greenroute.app"
        );

        scrollView.addView(tvContent);
        rootLayout.addView(scrollView, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.MATCH_PARENT));

        setContentView(rootLayout);
    }
}
