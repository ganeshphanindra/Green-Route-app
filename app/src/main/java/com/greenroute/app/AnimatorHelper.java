package com.greenroute.app;

import android.animation.ValueAnimator;
import android.view.animation.DecelerateInterpolator;
import android.widget.TextView;

import java.util.Locale;

public class AnimatorHelper {

    public static void animateCounter(TextView textView, float startValue, float endValue, String formatSuffix, String prefix, long durationMs) {
        if (textView == null) return;
        ValueAnimator animator = ValueAnimator.ofFloat(startValue, endValue);
        animator.setDuration(durationMs);
        animator.setInterpolator(new DecelerateInterpolator());
        animator.addUpdateListener(animation -> {
            float current = (float) animation.getAnimatedValue();
            String formatted = String.format(Locale.getDefault(), "%.2f", current);
            textView.setText((prefix != null ? prefix : "") + formatted + (formatSuffix != null ? formatSuffix : ""));
        });
        animator.start();
    }

    public static void animateScoreCounter(TextView textView, float startValue, float endValue, long durationMs) {
        if (textView == null) return;
        ValueAnimator animator = ValueAnimator.ofFloat(startValue, endValue);
        animator.setDuration(durationMs);
        animator.setInterpolator(new DecelerateInterpolator());
        animator.addUpdateListener(animation -> {
            float current = (float) animation.getAnimatedValue();
            String formatted = String.format(Locale.getDefault(), "%.1f / 5 ★", current);
            textView.setText(formatted);
        });
        animator.start();
    }
}
