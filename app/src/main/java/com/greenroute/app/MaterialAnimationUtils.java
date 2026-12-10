package com.greenroute.app;

import android.animation.ObjectAnimator;
import android.animation.PropertyValuesHolder;
import android.animation.ValueAnimator;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.view.MotionEvent;
import android.view.View;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.view.animation.DecelerateInterpolator;
import android.view.animation.OvershootInterpolator;
import android.widget.ImageView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.app.ActivityCompat;
import androidx.core.app.ActivityOptionsCompat;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.resource.drawable.DrawableTransitionOptions;
import com.google.android.material.card.MaterialCardView;

public class MaterialAnimationUtils {

    /**
     * Start Activity with smooth Slide Navigation (Slide in right, slide out left)
     */
    public static void startActivityWithSlide(@NonNull Activity activity, @NonNull Intent intent) {
        ActivityOptionsCompat options = ActivityOptionsCompat.makeCustomAnimation(
                activity,
                R.anim.slide_in_right,
                R.anim.slide_out_left
        );
        ActivityCompat.startActivity(activity, intent, options.toBundle());
    }

    /**
     * Start Activity with smooth Fade Navigation
     */
    public static void startActivityWithFade(@NonNull Activity activity, @NonNull Intent intent) {
        ActivityOptionsCompat options = ActivityOptionsCompat.makeCustomAnimation(
                activity,
                android.R.anim.fade_in,
                android.R.anim.fade_out
        );
        ActivityCompat.startActivity(activity, intent, options.toBundle());
    }

    /**
     * Start Activity with Shared Element Transition
     */
    public static void startActivityWithSharedElement(@NonNull Activity activity, @NonNull Intent intent, @NonNull View sharedView, @NonNull String sharedElementName) {
        ActivityOptionsCompat options = ActivityOptionsCompat.makeSceneTransitionAnimation(
                activity,
                sharedView,
                sharedElementName
        );
        ActivityCompat.startActivity(activity, intent, options.toBundle());
    }

    /**
     * Finish Activity with Slide Back Transition
     */
    public static void finishWithSlide(@NonNull Activity activity) {
        activity.finish();
        activity.overridePendingTransition(R.anim.slide_in_left, R.anim.slide_out_right);
    }

    /**
     * Attach 96% Scale-on-Touch animation to any Button or interactive View
     */
    public static void setupButtonScaleOnTouch(@NonNull View button) {
        button.setOnTouchListener((v, event) -> {
            switch (event.getAction()) {
                case MotionEvent.ACTION_DOWN:
                    v.animate()
                            .scaleX(0.96f)
                            .scaleY(0.96f)
                            .setDuration(100)
                            .setInterpolator(new AccelerateDecelerateInterpolator())
                            .start();
                    break;
                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL:
                    v.animate()
                            .scaleX(1.0f)
                            .scaleY(1.0f)
                            .setDuration(100)
                            .setInterpolator(new AccelerateDecelerateInterpolator())
                            .start();
                    break;
            }
            return false;
        });
    }

    /**
     * Attach smooth Touch Elevation and Scale Animation to MaterialCardView
     */
    public static void setupCardTouchAnimation(@NonNull MaterialCardView cardView) {
        final float originalElevation = cardView.getCardElevation();
        final float raisedElevation = originalElevation + 12f;

        cardView.setOnTouchListener((v, event) -> {
            switch (event.getAction()) {
                case MotionEvent.ACTION_DOWN:
                    cardView.animate()
                            .scaleX(0.98f)
                            .scaleY(0.98f)
                            .translationZ(raisedElevation)
                            .setDuration(150)
                            .setInterpolator(new AccelerateDecelerateInterpolator())
                            .start();
                    break;
                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL:
                    cardView.animate()
                            .scaleX(1.0f)
                            .scaleY(1.0f)
                            .translationZ(originalElevation)
                            .setDuration(150)
                            .setInterpolator(new AccelerateDecelerateInterpolator())
                            .start();
                    break;
            }
            return false;
        });
    }

    /**
     * Animate a View sliding upward with fade-in
     */
    public static void animateSlideUpFadeIn(@NonNull View view, float startTranslationY, long duration, long startDelay) {
        view.setAlpha(0f);
        view.setTranslationY(startTranslationY);
        view.animate()
                .alpha(1.0f)
                .translationY(0f)
                .setStartDelay(startDelay)
                .setDuration(duration)
                .setInterpolator(new DecelerateInterpolator(1.5f))
                .start();
    }

    /**
     * Sequential fade-in for array of views with staggered delay
     */
    public static void animateSequentialFadeIn(@NonNull View[] views, long baseDelay, long durationBetween) {
        long delay = baseDelay;
        for (View view : views) {
            if (view != null) {
                view.setAlpha(0f);
                view.setTranslationY(30f);
                view.animate()
                        .alpha(1.0f)
                        .translationY(0f)
                        .setStartDelay(delay)
                        .setDuration(500)
                        .setInterpolator(new DecelerateInterpolator())
                        .start();
                delay += durationBetween;
            }
        }
    }

    /**
     * Start pulse scale animation repeating every given interval
     */
    public static ObjectAnimator startPulseAnimation(@NonNull View view, long intervalMs) {
        PropertyValuesHolder pvhX = PropertyValuesHolder.ofFloat(View.SCALE_X, 1.0f, 1.06f, 1.0f);
        PropertyValuesHolder pvhY = PropertyValuesHolder.ofFloat(View.SCALE_Y, 1.0f, 1.06f, 1.0f);

        ObjectAnimator animator = ObjectAnimator.ofPropertyValuesHolder(view, pvhX, pvhY);
        animator.setDuration(1000);
        animator.setStartDelay(intervalMs);
        animator.setRepeatCount(ValueAnimator.INFINITE);
        animator.setRepeatMode(ValueAnimator.RESTART);
        animator.setInterpolator(new AccelerateDecelerateInterpolator());
        animator.start();
        return animator;
    }

    /**
     * Load image into ImageView with Crossfade animation
     */
    public static void loadImageWithCrossfade(@NonNull Context context, @Nullable String imageUrl, @NonNull ImageView imageView) {
        if (imageUrl != null && !imageUrl.isEmpty()) {
            Glide.with(context)
                    .load(imageUrl)
                    .transition(DrawableTransitionOptions.withCrossFade(300))
                    .into(imageView);
        }
    }

    /**
     * Apply Shimmer pulse effect to any view
     */
    public static void applyShimmerPulse(@NonNull View view) {
        view.setAlpha(0.5f);
        view.animate()
                .alpha(1.0f)
                .setDuration(800)
                .setInterpolator(new AccelerateDecelerateInterpolator())
                .setListener(new android.animation.AnimatorListenerAdapter() {
                    @Override
                    public void onAnimationEnd(android.animation.Animator animation) {
                        view.animate()
                                .alpha(0.5f)
                                .setDuration(800)
                                .setInterpolator(new AccelerateDecelerateInterpolator())
                                .start();
                    }
                })
                .start();
    }
}
