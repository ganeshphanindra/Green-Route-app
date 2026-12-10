package com.greenroute.app;

import android.animation.AnimatorSet;
import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.util.AttributeSet;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.ViewGroup;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.widget.FrameLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

/**
 * Draggable Floating AI Assistant component attached exclusively to the Dashboard screen.
 * Displays ONLY the clean 🤖 robot emoji icon directly over the Dashboard screen with zero circular background/container.
 */
public class FloatingAIAssistant extends FrameLayout {

    private static final String PREF_NAME = "GreenRoute_AI_Prefs";
    private static final String KEY_POS_X_RATIO = "ai_pos_x_ratio";
    private static final String KEY_POS_Y_RATIO = "ai_pos_y_ratio";
    private static final String KEY_HAS_SAVED = "ai_has_saved_pos";

    public interface OnAssistantActionListener {
        void onFindGreenRoute();
        void onCarbonCalculator();
        void onEcoTips();
        void onVoiceAssistant();
        void onRouteHistory();
    }

    private OnAssistantActionListener actionListener;

    public void setOnAssistantActionListener(OnAssistantActionListener listener) {
        this.actionListener = listener;
    }

    private FrameLayout orbContainer;
    private TextView tvRobotIcon;

    private ObjectAnimator floatAnim;
    private AnimatorSet breathingAnimSet;

    private float touchDownRawX, touchDownRawY;
    private float initialViewX, initialViewY;
    private boolean isDragging = false;
    private int touchSlop;
    private long touchDownTime;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private Runnable longPressRunnable;

    public FloatingAIAssistant(@NonNull Context context) {
        super(context);
        init(context);
    }

    public FloatingAIAssistant(@NonNull Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init(context);
    }

    public FloatingAIAssistant(@NonNull Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init(context);
    }

    private void init(Context context) {
        touchSlop = ViewConfiguration.get(context).getScaledTouchSlop();
        setClipChildren(false);
        setClipToPadding(false);

        buildViewHierarchy(context);
        setupAnimations();
        setupTouchAndDrag(context);
    }

    private void buildViewHierarchy(Context context) {
        int iconSizePx = dpToPx(52);

        orbContainer = new FrameLayout(context);
        orbContainer.setClipChildren(false);
        orbContainer.setBackgroundColor(Color.TRANSPARENT);

        tvRobotIcon = new TextView(context);
        tvRobotIcon.setText("🤖");
        tvRobotIcon.setTextSize(TypedValue.COMPLEX_UNIT_SP, 36);
        tvRobotIcon.setGravity(Gravity.CENTER);
        tvRobotIcon.setIncludeFontPadding(false);
        tvRobotIcon.setBackgroundColor(Color.TRANSPARENT);

        FrameLayout.LayoutParams iconParams = new FrameLayout.LayoutParams(iconSizePx, iconSizePx);
        iconParams.gravity = Gravity.CENTER;
        orbContainer.addView(tvRobotIcon, iconParams);

        addView(orbContainer, new FrameLayout.LayoutParams(iconSizePx, iconSizePx));
    }

    private void setupAnimations() {
        floatAnim = ObjectAnimator.ofFloat(orbContainer, "translationY", 0f, -dpToPx(4), dpToPx(4), 0f);
        floatAnim.setDuration(2200);
        floatAnim.setRepeatCount(ValueAnimator.INFINITE);
        floatAnim.setInterpolator(new AccelerateDecelerateInterpolator());

        ObjectAnimator scaleX = ObjectAnimator.ofFloat(tvRobotIcon, "scaleX", 1.0f, 1.05f, 1.0f);
        ObjectAnimator scaleY = ObjectAnimator.ofFloat(tvRobotIcon, "scaleY", 1.0f, 1.05f, 1.0f);
        scaleX.setDuration(2000);
        scaleY.setDuration(2000);
        scaleX.setRepeatCount(ValueAnimator.INFINITE);
        scaleY.setRepeatCount(ValueAnimator.INFINITE);

        breathingAnimSet = new AnimatorSet();
        breathingAnimSet.playTogether(scaleX, scaleY);
    }

    private void startAllAnimations() {
        if (floatAnim != null && !floatAnim.isStarted()) floatAnim.start();
        if (breathingAnimSet != null && !breathingAnimSet.isStarted()) breathingAnimSet.start();
    }

    private void stopAllAnimations() {
        if (floatAnim != null) floatAnim.cancel();
        if (breathingAnimSet != null) breathingAnimSet.cancel();
    }

    private void setupTouchAndDrag(Context context) {
        longPressRunnable = () -> {
            if (!isDragging) {
                triggerHapticFeedback();
            }
        };

        View.OnTouchListener dragTouchListener = (v, event) -> {
            switch (event.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    touchDownRawX = event.getRawX();
                    touchDownRawY = event.getRawY();
                    initialViewX = getX();
                    initialViewY = getY();
                    touchDownTime = System.currentTimeMillis();
                    isDragging = false;

                    tvRobotIcon.animate().scaleX(0.92f).scaleY(0.92f).setDuration(100).start();
                    handler.postDelayed(longPressRunnable, 400);
                    return true;

                case MotionEvent.ACTION_MOVE:
                    float dx = event.getRawX() - touchDownRawX;
                    float dy = event.getRawY() - touchDownRawY;

                    int dragThreshold = Math.min(touchSlop, dpToPx(6));
                    if (!isDragging && Math.hypot(dx, dy) > dragThreshold) {
                        isDragging = true;
                        handler.removeCallbacks(longPressRunnable);
                    }

                    if (isDragging) {
                        float newX = initialViewX + dx;
                        float newY = initialViewY + dy;

                        ViewGroup parent = (ViewGroup) getParent();
                        if (parent != null) {
                            int marginPx = dpToPx(8);
                            int parentW = parent.getWidth();
                            int parentH = parent.getHeight();
                            int viewW = getWidth() > 0 ? getWidth() : dpToPx(52);
                            int viewH = getHeight() > 0 ? getHeight() : dpToPx(52);

                            float minX = marginPx;
                            float maxX = Math.max(minX, parentW - viewW - marginPx);
                            float minY = marginPx;
                            float maxY = Math.max(minY, parentH - viewH - dpToPx(72));

                            newX = Math.max(minX, Math.min(newX, maxX));
                            newY = Math.max(minY, Math.min(newY, maxY));

                            setX(newX);
                            setY(newY);
                        }
                    }
                    return true;

                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL:
                    handler.removeCallbacks(longPressRunnable);
                    tvRobotIcon.animate().scaleX(1.0f).scaleY(1.0f).setDuration(100).start();

                    if (isDragging) {
                        ViewGroup parent = (ViewGroup) getParent();
                        if (parent != null) {
                            savePosition(getX(), getY(), parent.getWidth(), parent.getHeight());
                        }
                    } else {
                        long duration = System.currentTimeMillis() - touchDownTime;
                        if (duration < 500) {
                            performSingleTapAction();
                        }
                    }
                    return true;
            }
            return false;
        };

        this.setOnTouchListener(dragTouchListener);
        orbContainer.setOnTouchListener(dragTouchListener);
        tvRobotIcon.setOnTouchListener(dragTouchListener);
    }

    private void triggerHapticFeedback() {
        try {
            Vibrator vibrator = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator != null && vibrator.hasVibrator()) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createOneShot(50, VibrationEffect.DEFAULT_AMPLITUDE));
                } else {
                    vibrator.vibrate(50);
                }
            }
        } catch (Exception ignored) {}
    }

    private void savePosition(float x, float y, int parentW, int parentH) {
        if (parentW <= 0 || parentH <= 0) return;
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        prefs.edit()
                .putFloat(KEY_POS_X_RATIO, x / (float) parentW)
                .putFloat(KEY_POS_Y_RATIO, y / (float) parentH)
                .putBoolean(KEY_HAS_SAVED, true)
                .apply();
    }

    public void restorePosition() {
        ViewGroup parent = (ViewGroup) getParent();
        if (parent == null) return;

        int parentW = parent.getWidth();
        int parentH = parent.getHeight();

        if (parentW <= 0 || parentH <= 0) {
            parent.post(this::restorePosition);
            return;
        }

        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        if (prefs.getBoolean(KEY_HAS_SAVED, false)) {
            float xRatio = prefs.getFloat(KEY_POS_X_RATIO, 0.05f);
            float yRatio = prefs.getFloat(KEY_POS_Y_RATIO, 0.12f);

            float targetX = xRatio * parentW;
            float targetY = yRatio * parentH;

            int marginPx = dpToPx(8);
            int viewW = getWidth() > 0 ? getWidth() : dpToPx(52);
            int viewH = getHeight() > 0 ? getHeight() : dpToPx(52);

            float minX = marginPx;
            float maxX = Math.max(minX, parentW - viewW - marginPx);
            float minY = marginPx;
            float maxY = Math.max(minY, parentH - viewH - dpToPx(72));

            targetX = Math.max(minX, Math.min(targetX, maxX));
            targetY = Math.max(minY, Math.min(targetY, maxY));

            setX(targetX);
            setY(targetY);
        } else {
            float defaultX = dpToPx(16);
            float defaultY = dpToPx(80);
            setX(defaultX);
            setY(defaultY);
        }
    }

    private void performSingleTapAction() {
        if (getContext() == null) return;
        Intent intent = new Intent(getContext(), AiAssistantActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        getContext().startActivity(intent);
    }

    @Override
    protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        startAllAnimations();
        post(this::restorePosition);
    }

    @Override
    protected void onDetachedFromWindow() {
        super.onDetachedFromWindow();
        stopAllAnimations();
        if (handler != null) {
            handler.removeCallbacksAndMessages(null);
        }
    }

    private int dpToPx(int dp) {
        DisplayMetrics metrics = getResources().getDisplayMetrics();
        return Math.round(dp * (metrics.densityDpi / 160f));
    }
}
