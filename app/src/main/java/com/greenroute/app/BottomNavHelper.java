package com.greenroute.app;

import android.app.Activity;
import android.content.Intent;
import android.util.Log;
import android.view.View;
import android.view.animation.OvershootInterpolator;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class BottomNavHelper {

    private static final String TAG = "BottomNavHelper";

    public static void setupBottomNavigation(Activity activity, BottomNavigationView bottomNav, int currentItemId) {
        if (activity == null || bottomNav == null) return;

        bottomNav.setOnItemSelectedListener(item -> {
            int itemId = item.getItemId();

            if (itemId == currentItemId) {
                animateSelectedItem(bottomNav, itemId);
                return true;
            }

            Intent intent = null;

            if (itemId == R.id.nav_dashboard) {
                if (activity instanceof MainActivity) {
                    animateSelectedItem(bottomNav, itemId);
                    return true;
                }
                intent = new Intent(activity, MainActivity.class);
            } else if (itemId == R.id.nav_eco_analytics) {
                if (activity instanceof AnalyticsActivity) {
                    animateSelectedItem(bottomNav, itemId);
                    return true;
                }
                intent = new Intent(activity, AnalyticsActivity.class);
            } else if (itemId == R.id.nav_history) {
                if (activity instanceof HistoryActivity) {
                    animateSelectedItem(bottomNav, itemId);
                    return true;
                }
                intent = new Intent(activity, HistoryActivity.class);
            } else if (itemId == R.id.nav_settings) {
                if (activity instanceof SettingsActivity) {
                    animateSelectedItem(bottomNav, itemId);
                    return true;
                }
                intent = new Intent(activity, SettingsActivity.class);
            } else if (itemId == R.id.nav_profile) {
                if (activity instanceof ProfileActivity) {
                    animateSelectedItem(bottomNav, itemId);
                    return true;
                }
                intent = new Intent(activity, ProfileActivity.class);
            }

            if (intent != null) {
                animateSelectedItem(bottomNav, itemId);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                activity.startActivity(intent);
                activity.overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out);
                return true;
            }

            return false;
        });

        updateSelectedItem(bottomNav, currentItemId);
    }

    public static void updateSelectedItem(BottomNavigationView bottomNav, int currentItemId) {
        if (bottomNav == null) return;
        try {
            if (bottomNav.getSelectedItemId() != currentItemId) {
                bottomNav.setSelectedItemId(currentItemId);
            }
            animateSelectedItem(bottomNav, currentItemId);
        } catch (Exception e) {
            Log.e(TAG, "Error updating selected item state", e);
        }
    }

    public static void animateSelectedItem(BottomNavigationView bottomNav, int itemId) {
        if (bottomNav == null) return;
        View itemView = bottomNav.findViewById(itemId);
        if (itemView != null) {
            itemView.setScaleX(0.9f);
            itemView.setScaleY(0.9f);
            itemView.animate()
                    .scaleX(1.12f)
                    .scaleY(1.12f)
                    .setDuration(180)
                    .setInterpolator(new OvershootInterpolator(1.4f))
                    .withEndAction(() -> itemView.animate()
                            .scaleX(1.0f)
                            .scaleY(1.0f)
                            .setDuration(120)
                            .start())
                    .start();
        }
    }
}
