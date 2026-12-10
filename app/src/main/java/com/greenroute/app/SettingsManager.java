package com.greenroute.app;

import android.content.Context;
import android.content.SharedPreferences;

import androidx.appcompat.app.AppCompatDelegate;

public class SettingsManager {

    private static final String PREFS_NAME = "GreenRouteSettings";

    // 1. Appearance
    public static final String KEY_THEME_MODE = "theme_mode";

    // 2. Navigation
    public static final String KEY_DEFAULT_VEHICLE = "default_vehicle";
    public static final String KEY_DISTANCE_UNIT = "distance_unit";
    public static final String KEY_PREFERRED_ROUTE = "preferred_route";

    // 3. Notifications
    public static final String KEY_ROUTE_COMPLETED_NOTIF = "route_completed_notif";
    public static final String KEY_WEEKLY_ECO_REPORT = "weekly_eco_report";
    public static final String KEY_TRAVEL_REMINDER = "travel_reminder";
    public static final String KEY_TRAFFIC_ALERTS = "traffic_alerts";
    public static final String KEY_WEATHER_ALERTS = "weather_alerts";
    public static final String KEY_ECO_TIPS = "eco_tips";
    public static final String KEY_ROUTE_NOTIFICATIONS = "route_notifications";

    // Eco & Location & Language
    public static final String KEY_SHOW_FUEL_COST = "show_fuel_cost";
    public static final String KEY_SHOW_CARBON = "show_carbon";
    public static final String KEY_SHOW_ECO_SCORE = "show_eco_score";
    public static final String KEY_SHOW_AI_REC = "show_ai_rec";
    public static final String KEY_ENABLE_LOCATION = "enable_location";
    public static final String KEY_HIGH_ACCURACY = "high_accuracy";
    public static final String KEY_SAVE_RECENT = "save_recent";
    public static final String KEY_LANGUAGE_PREF = "language_pref";

    // Custom Fuel Prices
    public static final String KEY_CUSTOM_PETROL_PRICE = "custom_petrol_price";
    public static final String KEY_CUSTOM_DIESEL_PRICE = "custom_diesel_price";

    // Defaults
    public static final int DEFAULT_THEME_MODE = 0; // 0: System, 1: Light, 2: Dark
    public static final String DEFAULT_VEHICLE = "Car";
    public static final String DEFAULT_DISTANCE_UNIT = "KM";
    public static final double DEFAULT_FUEL_PRICE = 105.0;

    private static SettingsManager instance;
    private final SharedPreferences prefs;

    private SettingsManager(Context context) {
        prefs = context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static synchronized SettingsManager getInstance(Context context) {
        if (instance == null) {
            instance = new SettingsManager(context);
        }
        return instance;
    }

    public SharedPreferences getPreferences() {
        return prefs;
    }

    // --- 1. Appearance ---
    public int getThemeMode() {
        return prefs.getInt(KEY_THEME_MODE, DEFAULT_THEME_MODE);
    }

    public void setThemeMode(int mode) {
        prefs.edit().putInt(KEY_THEME_MODE, mode).apply();
    }

    public void applyTheme() {
        int themeMode = getThemeMode();
        int mode;
        if (themeMode == 1) {
            mode = AppCompatDelegate.MODE_NIGHT_NO;
        } else if (themeMode == 2) {
            mode = AppCompatDelegate.MODE_NIGHT_YES;
        } else {
            mode = AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM;
        }
        AppCompatDelegate.setDefaultNightMode(mode);
    }

    // --- 2. Navigation ---
    public String getDefaultVehicle() {
        String[] vehicles = {"Car", "Bike", "Bus", "Cycle", "Walk"};
        try {
            return prefs.getString(KEY_DEFAULT_VEHICLE, DEFAULT_VEHICLE);
        } catch (ClassCastException e) {
            int index = prefs.getInt(KEY_DEFAULT_VEHICLE, 0);
            String savedVehicle = (index >= 0 && index < vehicles.length) ? vehicles[index] : DEFAULT_VEHICLE;
            prefs.edit().putString(KEY_DEFAULT_VEHICLE, savedVehicle).apply();
            return savedVehicle;
        }
    }

    public void setDefaultVehicle(String vehicle) {
        prefs.edit().putString(KEY_DEFAULT_VEHICLE, vehicle).apply();
    }

    public String getDistanceUnit() {
        return prefs.getString(KEY_DISTANCE_UNIT, DEFAULT_DISTANCE_UNIT);
    }

    public void setDistanceUnit(String unit) {
        prefs.edit().putString(KEY_DISTANCE_UNIT, unit).apply();
    }

    public int getPreferredRoute() {
        return prefs.getInt(KEY_PREFERRED_ROUTE, 0);
    }

    public void setPreferredRoute(int position) {
        prefs.edit().putInt(KEY_PREFERRED_ROUTE, position).apply();
    }

    // --- 3. Notifications ---
    public boolean isRouteCompletedNotifEnabled() {
        return prefs.getBoolean(KEY_ROUTE_COMPLETED_NOTIF, true);
    }

    public void setRouteCompletedNotifEnabled(boolean enabled) {
        prefs.edit().putBoolean(KEY_ROUTE_COMPLETED_NOTIF, enabled).apply();
    }

    public boolean isWeeklyEcoReportEnabled() {
        return prefs.getBoolean(KEY_WEEKLY_ECO_REPORT, true);
    }

    public void setWeeklyEcoReportEnabled(boolean enabled) {
        prefs.edit().putBoolean(KEY_WEEKLY_ECO_REPORT, enabled).apply();
    }

    public boolean isTravelReminderEnabled() {
        return prefs.getBoolean(KEY_TRAVEL_REMINDER, true);
    }

    public void setTravelReminderEnabled(boolean enabled) {
        prefs.edit().putBoolean(KEY_TRAVEL_REMINDER, enabled).apply();
    }

    // Generic Helper Methods
    public boolean getBoolean(String key, boolean defaultValue) {
        return prefs.getBoolean(key, defaultValue);
    }

    public void setBoolean(String key, boolean value) {
        prefs.edit().putBoolean(key, value).apply();
    }

    public int getInt(String key, int defaultValue) {
        return prefs.getInt(key, defaultValue);
    }

    public void setInt(String key, int value) {
        prefs.edit().putInt(key, value).apply();
    }

    // --- Custom Fuel Prices ---
    public Double getCustomPetrolPrice() {
        if (!prefs.contains(KEY_CUSTOM_PETROL_PRICE)) return null;
        float val = prefs.getFloat(KEY_CUSTOM_PETROL_PRICE, -1f);
        return val > 0 ? (double) val : null;
    }

    public void setCustomPetrolPrice(Double price) {
        if (price == null || price <= 0) {
            prefs.edit().remove(KEY_CUSTOM_PETROL_PRICE).apply();
        } else {
            prefs.edit().putFloat(KEY_CUSTOM_PETROL_PRICE, price.floatValue()).apply();
        }
    }

    public Double getCustomDieselPrice() {
        if (!prefs.contains(KEY_CUSTOM_DIESEL_PRICE)) return null;
        float val = prefs.getFloat(KEY_CUSTOM_DIESEL_PRICE, -1f);
        return val > 0 ? (double) val : null;
    }

    public void setCustomDieselPrice(Double price) {
        if (price == null || price <= 0) {
            prefs.edit().remove(KEY_CUSTOM_DIESEL_PRICE).apply();
        } else {
            prefs.edit().putFloat(KEY_CUSTOM_DIESEL_PRICE, price.floatValue()).apply();
        }
    }

    public void clearCustomFuelPrices() {
        prefs.edit()
                .remove(KEY_CUSTOM_PETROL_PRICE)
                .remove(KEY_CUSTOM_DIESEL_PRICE)
                .apply();
    }

    public double getApplicableFuelPrice(String vehicle) {
        if (vehicle != null && vehicle.equalsIgnoreCase("Bus")) {
            Double dieselPrice = getCustomDieselPrice();
            return dieselPrice != null ? dieselPrice : DEFAULT_FUEL_PRICE;
        } else {
            Double petrolPrice = getCustomPetrolPrice();
            return petrolPrice != null ? petrolPrice : DEFAULT_FUEL_PRICE;
        }
    }

    // --- 5. Reset Settings ---
    public void resetToDefaults() {
        prefs.edit().clear().apply();
        setThemeMode(DEFAULT_THEME_MODE);
        setDefaultVehicle(DEFAULT_VEHICLE);
        setDistanceUnit(DEFAULT_DISTANCE_UNIT);
        setRouteCompletedNotifEnabled(true);
        setWeeklyEcoReportEnabled(true);
        setTravelReminderEnabled(true);
        setBoolean(KEY_TRAFFIC_ALERTS, true);
        setBoolean(KEY_WEATHER_ALERTS, true);
        setBoolean(KEY_ECO_TIPS, true);
        setBoolean(KEY_ROUTE_NOTIFICATIONS, true);
        setBoolean(KEY_SHOW_FUEL_COST, true);
        setBoolean(KEY_SHOW_CARBON, true);
        setBoolean(KEY_SHOW_ECO_SCORE, true);
        setBoolean(KEY_SHOW_AI_REC, true);
        setBoolean(KEY_ENABLE_LOCATION, true);
        setBoolean(KEY_HIGH_ACCURACY, true);
        setBoolean(KEY_SAVE_RECENT, true);
        setInt(KEY_PREFERRED_ROUTE, 0);
        setInt(KEY_LANGUAGE_PREF, 0);
    }
}
