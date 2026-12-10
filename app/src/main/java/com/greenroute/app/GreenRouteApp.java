package com.greenroute.app;

import android.app.Application;
import com.google.android.material.color.DynamicColors;

public class GreenRouteApp extends Application {

    @Override
    public void onCreate() {
        super.onCreate();
        SettingsManager.getInstance(this).applyTheme();
        GreenRouteNotificationManager.createNotificationChannel(this);
        GreenRouteNotificationManager.showEcoTipOfDayNotification(this);
    }
}
