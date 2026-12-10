package com.greenroute.app;

import android.graphics.Color;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import com.google.android.material.appbar.MaterialToolbar;

public class TermsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout rootLayout = new LinearLayout(this);
        rootLayout.setOrientation(LinearLayout.VERTICAL);
        rootLayout.setBackgroundColor(Color.parseColor("#F5FBF5"));

        MaterialToolbar toolbar = new MaterialToolbar(this);
        toolbar.setTitle("Terms & Conditions");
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
            "📜 GreenRoute Terms & Conditions\n\n" +
            "1. Agreement to Terms:\n" +
            "By accessing GreenRoute, you agree to comply with all terms and conditions outlined herein.\n\n" +
            "2. Eco Route Estimates:\n" +
            "Carbon calculations and route suggestions are provided for environmental guidance. Users must obey traffic laws and exercise safe driving practices.\n\n" +
            "3. Account Responsibility:\n" +
            "You are responsible for keeping your login credentials confidential and secure.\n\n" +
            "4. Intellectual Property:\n" +
            "All software, graphics, and algorithms are proprietary property of the GreenRoute project team.\n\n" +
            "Contact: terms@greenroute.app"
        );

        scrollView.addView(tvContent);
        rootLayout.addView(scrollView, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.MATCH_PARENT));

        setContentView(rootLayout);
    }
}
