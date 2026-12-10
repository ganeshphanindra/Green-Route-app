package com.greenroute.app;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ObjectAnimator;
import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AlertDialog;

import com.google.android.material.card.MaterialCardView;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.progressindicator.CircularProgressIndicator;

public class MaterialLoadingHelper {

    private static AlertDialog loadingDialog;

    /**
     * Show modern Material Loading Dialog with CircularProgressIndicator, Eco styling, and Fade Animation
     */
    public static void showLoading(@NonNull Context context, @Nullable String message) {
        dismissLoading();

        MaterialCardView cardView = new MaterialCardView(context);
        cardView.setRadius(48f);
        cardView.setCardElevation(16f);
        cardView.setCardBackgroundColor(Color.WHITE);
        cardView.setStrokeColor(Color.parseColor("#C8E6C9"));
        cardView.setStrokeWidth(3);

        LinearLayout layout = new LinearLayout(context);
        layout.setOrientation(LinearLayout.HORIZONTAL);
        layout.setGravity(Gravity.CENTER_VERTICAL);
        layout.setPadding(64, 52, 64, 52);

        CircularProgressIndicator progressIndicator = new CircularProgressIndicator(context);
        progressIndicator.setIndeterminate(true);
        progressIndicator.setIndicatorColor(context.getResources().getColor(R.color.primary, context.getTheme()));
        progressIndicator.setTrackCornerRadius(16);

        TextView tvMessage = new TextView(context);
        tvMessage.setText(message != null ? message : "Preparing your eco journey...");
        tvMessage.setTextSize(15f);
        tvMessage.setTextColor(Color.parseColor("#1B5E20"));
        tvMessage.setPadding(40, 0, 0, 0);

        layout.addView(progressIndicator);
        layout.addView(tvMessage);
        cardView.addView(layout);

        loadingDialog = new MaterialAlertDialogBuilder(context)
                .setView(cardView)
                .setCancelable(false)
                .create();

        Window window = loadingDialog.getWindow();
        if (window != null) {
            window.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        }

        loadingDialog.show();
        fadeIn(cardView);
    }

    public static void showPreparingJourney(@NonNull Context context) {
        showLoading(context, "Preparing your eco journey...");
    }

    public static void showLoadingDashboard(@NonNull Context context) {
        showLoading(context, "Loading dashboard...");
    }

    public static void showFetchingRoutes(@NonNull Context context) {
        showLoading(context, "Fetching routes...");
    }

    public static void showCalculatingEcoScore(@NonNull Context context) {
        showLoading(context, "Calculating eco score...");
    }

    /**
     * Dismiss loading dialog with fade out animation
     */
    public static void dismissLoading() {
        if (loadingDialog != null && loadingDialog.isShowing()) {
            try {
                loadingDialog.dismiss();
            } catch (Exception ignored) {}
            loadingDialog = null;
        }
    }

    /**
     * Fade in view smoothly
     */
    public static void fadeIn(@NonNull View view) {
        view.setAlpha(0f);
        view.setVisibility(View.VISIBLE);
        view.animate()
                .alpha(1f)
                .setDuration(300)
                .setInterpolator(new AccelerateDecelerateInterpolator())
                .start();
    }

    /**
     * Fade out view smoothly
     */
    public static void fadeOut(@NonNull View view, @Nullable Runnable onComplete) {
        view.animate()
                .alpha(0f)
                .setDuration(300)
                .setInterpolator(new AccelerateDecelerateInterpolator())
                .setListener(new AnimatorListenerAdapter() {
                    @Override
                    public void onAnimationEnd(Animator animation) {
                        view.setVisibility(View.GONE);
                        if (onComplete != null) onComplete.run();
                    }
                })
                .start();
    }

    /**
     * Apply Shimmer / Pulse animation to skeleton view
     */
    public static void applyShimmerEffect(@NonNull View skeletonView) {
        ObjectAnimator pulse = ObjectAnimator.ofFloat(skeletonView, "alpha", 0.4f, 1.0f, 0.4f);
        pulse.setDuration(1200);
        pulse.setRepeatCount(ObjectAnimator.INFINITE);
        pulse.setInterpolator(new AccelerateDecelerateInterpolator());
        pulse.start();
    }
}
