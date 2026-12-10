package com.greenroute.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;

import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import java.util.Arrays;
import java.util.Calendar;
import java.util.List;
import java.util.Random;

public class GreenRouteNotificationManager {

    public static final String CHANNEL_ID = "greenroute_notifications_channel";
    public static final String CHANNEL_NAME = "GreenRoute Notifications";
    public static final String CHANNEL_DESC = "Notifications for GreenRoute travel, achievements, and eco tips";

    private static final int NOTIF_ID_ROUTE_READY = 1001;
    private static final int NOTIF_ID_NAV_STARTED = 1002;
    private static final int NOTIF_ID_DEST_REACHED = 1003;
    private static final int NOTIF_ID_ECO_TIP = 1004;
    private static final int NOTIF_ID_SUMMARY = 1005;
    private static final int NOTIF_ID_ACHIEVEMENT = 1006;

    private static final List<String> ECO_TIPS = Arrays.asList(
            "Use public transport whenever possible to reduce per-capita emissions.",
            "Maintain recommended tyre pressure to optimize fuel efficiency.",
            "Avoid sudden acceleration and aggressive braking to conserve fuel.",
            "Plan your travel routes in advance to avoid congestion.",
            "Use Eco Route navigation whenever available for minimal CO₂ footprint.",
            "Keep your speed within optimal limits for maximum mileage.",
            "Avoid carrying unnecessary heavy cargo in your vehicle trunk.",
            "Turn off your engine during prolonged idling stops over 30 seconds.",
            "Walk or cycle for short distances under 2 kilometers.",
            "Combine multiple errands into a single efficient journey."
    );

    public static void createNotificationChannel(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    CHANNEL_NAME,
                    NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription(CHANNEL_DESC);
            channel.enableLights(true);
            channel.setLightColor(Color.parseColor("#2E7D32"));
            channel.enableVibration(true);

            NotificationManager manager = context.getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    public static void showRouteCalculatedNotification(Context context, String distance, String time, String co2, String cost) {
        createNotificationChannel(context);

        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String message = "Your eco-friendly route has been calculated successfully.\n" +
                "• Distance: " + distance + "\n" +
                "• Estimated Time: " + time + "\n" +
                "• CO₂ Emission: " + co2 + "\n" +
                "• Fuel Cost: " + cost;

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_greenroute)
                .setContentTitle("🌱 Green Route Ready")
                .setContentText("Your eco-friendly route has been calculated successfully.")
                .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
                .setColor(Color.parseColor("#2E7D32"))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(pendingIntent);

        notifySafely(context, NOTIF_ID_ROUTE_READY, builder.build());
    }

    public static void showNavigationStartedNotification(Context context) {
        createNotificationChannel(context);

        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 1, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String message = "Drive safely.\nWe'll keep tracking your eco journey.";

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_greenroute)
                .setContentTitle("🧭 Navigation Started")
                .setContentText("Drive safely. We'll keep tracking your eco journey.")
                .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
                .setColor(Color.parseColor("#2E7D32"))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(pendingIntent);

        notifySafely(context, NOTIF_ID_NAV_STARTED, builder.build());
    }

    public static void showDestinationReachedNotification(Context context) {
        createNotificationChannel(context);

        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 2, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String message = "Congratulations!\nTrip completed successfully.";

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_greenroute)
                .setContentTitle("🏁 Destination Reached")
                .setContentText("Congratulations! Trip completed successfully.")
                .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
                .setColor(Color.parseColor("#2E7D32"))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(pendingIntent);

        notifySafely(context, NOTIF_ID_DEST_REACHED, builder.build());
    }

    public static void showEcoTipOfDayNotification(Context context) {
        createNotificationChannel(context);

        SharedPreferences prefs = context.getSharedPreferences("GreenRouteNotifs", Context.MODE_PRIVATE);
        long lastShown = prefs.getLong("last_eco_tip_timestamp", 0);
        long now = System.currentTimeMillis();

        // Show once per session / day
        if (now - lastShown < 3600000) { // 1 hour cooldown for demo/testing flexibility
            return;
        }
        prefs.edit().putLong("last_eco_tip_timestamp", now).apply();

        Random random = new Random();
        String randomTip = ECO_TIPS.get(random.nextInt(ECO_TIPS.size()));

        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 3, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_greenroute)
                .setContentTitle("💡 Eco Tip of the Day")
                .setContentText(randomTip)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(randomTip))
                .setColor(Color.parseColor("#2E7D32"))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(pendingIntent);

        notifySafely(context, NOTIF_ID_ECO_TIP, builder.build());
    }

    public static void showWeeklyEcoSummaryNotification(Context context, int trips, String distance, String fuelSaved, String moneySaved, String co2Saved, String avgScore) {
        createNotificationChannel(context);

        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 4, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String message = "Weekly Travel Summary:\n" +
                "• Trips Completed: " + trips + "\n" +
                "• Distance Travelled: " + distance + "\n" +
                "• Fuel Saved: " + fuelSaved + "\n" +
                "• Money Saved: " + moneySaved + "\n" +
                "• CO₂ Saved: " + co2Saved + "\n" +
                "• Average Eco Score: " + avgScore;

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_greenroute)
                .setContentTitle("📊 Weekly Eco Summary")
                .setContentText("Check out your green travel achievements for this week!")
                .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
                .setColor(Color.parseColor("#2E7D32"))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(pendingIntent);

        notifySafely(context, NOTIF_ID_SUMMARY, builder.build());
    }

    public static void checkAndShowAchievementNotification(Context context, int totalTrips) {
        createNotificationChannel(context);

        String title = null;
        String message = null;

        if (totalTrips == 1) {
            title = "🌱 Beginner Achievement Unlocked!";
            message = "Congratulations on completing your first eco-friendly trip with GreenRoute!";
        } else if (totalTrips == 5) {
            title = "🌿 Eco Explorer Badge Unlocked!";
            message = "You're making a real difference! 5 green trips completed.";
        } else if (totalTrips == 10) {
            title = "🌳 Green Champion Award!";
            message = "Outstanding! 10 eco-friendly trips completed. You are a Green Champion!";
        }

        if (title != null && message != null) {
            Intent intent = new Intent(context, ProfileActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent pendingIntent = PendingIntent.getActivity(
                    context, 5, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                    .setSmallIcon(R.drawable.ic_greenroute)
                    .setContentTitle(title)
                    .setContentText(message)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
                    .setColor(Color.parseColor("#2E7D32"))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setAutoCancel(true)
                    .setContentIntent(pendingIntent);

            notifySafely(context, NOTIF_ID_ACHIEVEMENT, builder.build());
        }
    }

    private static void notifySafely(Context context, int notifId, android.app.Notification notification) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ActivityCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                return;
            }
        }
        try {
            NotificationManagerCompat.from(context).notify(notifId, notification);
        } catch (Exception ignored) {
        }
    }
}
