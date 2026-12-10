package com.greenroute.app;

import android.content.ActivityNotFoundException;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.view.inputmethod.InputMethodManager;
import android.widget.AdapterView;
import android.widget.Button;
import android.widget.EditText;
import android.widget.RadioGroup;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.app.AppCompatDelegate;

import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.materialswitch.MaterialSwitch;
import com.google.android.material.snackbar.Snackbar;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;

import java.io.File;
import java.util.Locale;

public class SettingsActivity extends AppCompatActivity {

    Button btnProfile, btnDashboard, btnHistory, btnAbout, btnLogout;
    RadioGroup rgTheme;
    Spinner spDefaultVehicle, spPreferredRoute, spLanguage;
    MaterialSwitch swTrafficAlerts, swWeatherAlerts, swEcoTips, swRouteNotifications;
    MaterialSwitch swShowFuelCost, swShowCarbon, swShowEcoScore, swShowAIRecommendation;
    MaterialSwitch swEnableLocation, swHighAccuracy, swSaveRecent;
    EditText etPetrolPrice, etDieselPrice;
    Button btnSaveFuelPrices, btnResetFuelPrices;
    Button btnClearHistory, btnChangePassword, btnPrivacyPolicy, btnTerms, btnShareApp, btnRateApp, btnContactDeveloper, btnResetSettings;
    MaterialToolbar toolbar;
    private com.google.android.material.bottomnavigation.BottomNavigationView bottomNavigation;

    SharedPreferences prefs;
    private static final String PREFS_NAME = "GreenRouteSettings";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        applyTheme(prefs.getInt("theme_mode", 0));

        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_settings);

        bottomNavigation = findViewById(R.id.bottomNavigation);
        if (bottomNavigation != null) {
            BottomNavHelper.setupBottomNavigation(this, bottomNavigation, R.id.nav_settings);
        }

        initViews();
        loadSettings();
        setupListeners();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (bottomNavigation != null) {
            BottomNavHelper.updateSelectedItem(bottomNavigation, R.id.nav_settings);
        }
    }

    private static void applyTheme(int themeMode) {
        int mode;
        if (themeMode == 1) mode = AppCompatDelegate.MODE_NIGHT_NO;
        else if (themeMode == 2) mode = AppCompatDelegate.MODE_NIGHT_YES;
        else mode = AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM;
        AppCompatDelegate.setDefaultNightMode(mode);
    }

    public static class ThemeInitProvider extends ContentProvider {
        @Override public boolean onCreate() {
            Context context = getContext();
            if (context != null) {
                SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                applyTheme(prefs.getInt("theme_mode", 0));
            }
            return true;
        }
        @Nullable @Override public Cursor query(@NonNull Uri uri, @Nullable String[] projection, @Nullable String selection, @Nullable String[] selectionArgs, @Nullable String sortOrder) { return null; }
        @Nullable @Override public String getType(@NonNull Uri uri) { return null; }
        @Nullable @Override public Uri insert(@NonNull Uri uri, @Nullable ContentValues values) { return null; }
        @Override public int delete(@NonNull Uri uri, @Nullable String selection, @Nullable String[] selectionArgs) { return 0; }
        @Override public int update(@NonNull Uri uri, @Nullable ContentValues values, @Nullable String selection, @Nullable String[] selectionArgs) { return 0; }
    }

    private void initViews() {
        toolbar = findViewById(R.id.toolbar);
        if (toolbar != null) {
            setSupportActionBar(toolbar);
            if (getSupportActionBar() != null) {
                getSupportActionBar().setDisplayHomeAsUpEnabled(true);
            }
            toolbar.setNavigationOnClickListener(v -> finish());
        }

        btnProfile = findViewById(R.id.btnProfile);
        btnDashboard = findViewById(R.id.btnDashboard);
        btnHistory = findViewById(R.id.btnHistory);
        btnAbout = findViewById(R.id.btnAbout);
        btnLogout = findViewById(R.id.btnLogout);

        rgTheme = findViewById(R.id.rgTheme);

        spDefaultVehicle = findViewById(R.id.spDefaultVehicle);
        spPreferredRoute = findViewById(R.id.spPreferredRoute);

        swTrafficAlerts = findViewById(R.id.swTrafficAlerts);
        swWeatherAlerts = findViewById(R.id.swWeatherAlerts);
        swEcoTips = findViewById(R.id.swEcoTips);
        swRouteNotifications = findViewById(R.id.swRouteNotifications);

        swShowFuelCost = findViewById(R.id.swShowFuelCost);
        swShowCarbon = findViewById(R.id.swShowCarbon);
        swShowEcoScore = findViewById(R.id.swShowEcoScore);
        swShowAIRecommendation = findViewById(R.id.swShowAIRecommendation);

        swEnableLocation = findViewById(R.id.swEnableLocation);
        swHighAccuracy = findViewById(R.id.swHighAccuracy);
        swSaveRecent = findViewById(R.id.swSaveRecent);
        btnClearHistory = findViewById(R.id.btnClearHistory);

        spLanguage = findViewById(R.id.spLanguage);

        btnChangePassword = findViewById(R.id.btnChangePassword);
        btnPrivacyPolicy = findViewById(R.id.btnPrivacyPolicy);
        btnTerms = findViewById(R.id.btnTerms);
        btnShareApp = findViewById(R.id.btnShareApp);
        btnRateApp = findViewById(R.id.btnRateApp);
        btnContactDeveloper = findViewById(R.id.btnContactDeveloper);

        etPetrolPrice = findViewById(R.id.etPetrolPrice);
        etDieselPrice = findViewById(R.id.etDieselPrice);
        btnSaveFuelPrices = findViewById(R.id.btnSaveFuelPrices);
        btnResetFuelPrices = findViewById(R.id.btnResetFuelPrices);

        btnResetSettings = findViewById(R.id.btnResetSettings);
    }

    private void loadSettings() {
        if (prefs == null) return;

        // Theme
        int themeMode = prefs.getInt("theme_mode", 0);
        if (rgTheme != null) {
            if (themeMode == 1) rgTheme.check(R.id.rbLightTheme);
            else if (themeMode == 2) rgTheme.check(R.id.rbDarkTheme);
            else rgTheme.check(R.id.rbSystemDefault);
        }

        // Fuel Prices
        Double customPetrol = SettingsManager.getInstance(this).getCustomPetrolPrice();
        if (etPetrolPrice != null) {
            if (customPetrol != null) {
                etPetrolPrice.setText(String.format(Locale.US, "%.2f", customPetrol));
            } else {
                etPetrolPrice.setText("");
            }
        }

        Double customDiesel = SettingsManager.getInstance(this).getCustomDieselPrice();
        if (etDieselPrice != null) {
            if (customDiesel != null) {
                etDieselPrice.setText(String.format(Locale.US, "%.2f", customDiesel));
            } else {
                etDieselPrice.setText("");
            }
        }

        // Default Vehicle
        String[] vehicles = {"Car", "Bike", "Bus", "Cycle", "Walk"};
        String savedVehicle;
        try {
            savedVehicle = prefs.getString("default_vehicle", "Car");
        } catch (ClassCastException e) {
            int index = prefs.getInt("default_vehicle", 0);
            savedVehicle = (index >= 0 && index < vehicles.length) ? vehicles[index] : "Car";
            prefs.edit().putString("default_vehicle", savedVehicle).apply();
        }

        if (spDefaultVehicle != null) {
            int vehicleIndex = 0;
            for (int i = 0; i < vehicles.length; i++) {
                if (vehicles[i].equalsIgnoreCase(savedVehicle)) {
                    vehicleIndex = i;
                    break;
                }
            }
            spDefaultVehicle.setSelection(vehicleIndex);
        }

        if (spPreferredRoute != null) {
            spPreferredRoute.setSelection(prefs.getInt("preferred_route", 0));
        }

        if (spLanguage != null) {
            spLanguage.setSelection(prefs.getInt("language_pref", 0));
        }

        // Switches
        if (swTrafficAlerts != null) swTrafficAlerts.setChecked(prefs.getBoolean("traffic_alerts", true));
        if (swWeatherAlerts != null) swWeatherAlerts.setChecked(prefs.getBoolean("weather_alerts", true));
        if (swEcoTips != null) swEcoTips.setChecked(prefs.getBoolean("eco_tips", true));
        if (swRouteNotifications != null) swRouteNotifications.setChecked(prefs.getBoolean("route_notifications", true));

        if (swShowFuelCost != null) swShowFuelCost.setChecked(prefs.getBoolean("show_fuel_cost", true));
        if (swShowCarbon != null) swShowCarbon.setChecked(prefs.getBoolean("show_carbon", true));
        if (swShowEcoScore != null) swShowEcoScore.setChecked(prefs.getBoolean("show_eco_score", true));
        if (swShowAIRecommendation != null) swShowAIRecommendation.setChecked(prefs.getBoolean("show_ai_rec", true));

        if (swEnableLocation != null) swEnableLocation.setChecked(prefs.getBoolean("enable_location", true));
        if (swHighAccuracy != null) swHighAccuracy.setChecked(prefs.getBoolean("high_accuracy", true));
        if (swSaveRecent != null) swSaveRecent.setChecked(prefs.getBoolean("save_recent", true));
    }

    private void setupListeners() {
        // Theme switching
        if (rgTheme != null) {
            rgTheme.setOnCheckedChangeListener((group, checkedId) -> {
                int themeMode;
                if (checkedId == R.id.rbLightTheme) themeMode = 1;
                else if (checkedId == R.id.rbDarkTheme) themeMode = 2;
                else themeMode = 0;

                applyTheme(themeMode);
                prefs.edit().putInt("theme_mode", themeMode).apply();
            });
        }

        // Default Vehicle Spinner
        String[] vehicles = {"Car", "Bike", "Bus", "Cycle", "Walk"};
        if (spDefaultVehicle != null) {
            spDefaultVehicle.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
                @Override
                public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                    if (position >= 0 && position < vehicles.length) {
                        prefs.edit().putString("default_vehicle", vehicles[position]).apply();
                    }
                }
                @Override public void onNothingSelected(AdapterView<?> parent) {}
            });
        }

        if (spPreferredRoute != null) {
            spPreferredRoute.setOnItemSelectedListener(new SimpleSpinnerListener("preferred_route"));
        }

        // Language Spinner
        if (spLanguage != null) {
            spLanguage.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
                @Override
                public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                    int currentLang = prefs.getInt("language_pref", 0);
                    if (currentLang != position) {
                        prefs.edit().putInt("language_pref", position).apply();
                        String langName = (position == 1) ? "Telugu" : (position == 2) ? "Hindi" : "English";
                        Toast.makeText(SettingsActivity.this, "Language set to " + langName, Toast.LENGTH_SHORT).show();
                    }
                }
                @Override public void onNothingSelected(AdapterView<?> parent) {}
            });
        }

        // Switches
        if (swTrafficAlerts != null) swTrafficAlerts.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("traffic_alerts", c).apply());
        if (swWeatherAlerts != null) swWeatherAlerts.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("weather_alerts", c).apply());
        if (swEcoTips != null) swEcoTips.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("eco_tips", c).apply());
        if (swRouteNotifications != null) swRouteNotifications.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("route_notifications", c).apply());

        if (swShowFuelCost != null) swShowFuelCost.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("show_fuel_cost", c).apply());
        if (swShowCarbon != null) swShowCarbon.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("show_carbon", c).apply());
        if (swShowEcoScore != null) swShowEcoScore.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("show_eco_score", c).apply());
        if (swShowAIRecommendation != null) swShowAIRecommendation.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("show_ai_rec", c).apply());

        if (swEnableLocation != null) {
            swEnableLocation.setOnCheckedChangeListener((v, c) -> {
                prefs.edit().putBoolean("enable_location", c).apply();
                if (!c) {
                    Toast.makeText(this, "Location disabled for route planning", Toast.LENGTH_SHORT).show();
                } else {
                    openAppSettings();
                }
            });
        }
        if (swHighAccuracy != null) swHighAccuracy.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("high_accuracy", c).apply());
        if (swSaveRecent != null) swSaveRecent.setOnCheckedChangeListener((v, c) -> prefs.edit().putBoolean("save_recent", c).apply());

        // Buttons
        if (btnClearHistory != null) {
            btnClearHistory.setOnClickListener(v -> clearAppCache());
        }

        if (btnChangePassword != null) {
            btnChangePassword.setOnClickListener(v -> handleChangePassword());
        }

        if (btnPrivacyPolicy != null) {
            btnPrivacyPolicy.setOnClickListener(v -> startActivity(new Intent(this, PrivacyPolicyActivity.class)));
        }

        if (btnTerms != null) {
            btnTerms.setOnClickListener(v -> startActivity(new Intent(this, TermsActivity.class)));
        }

        if (btnShareApp != null) {
            btnShareApp.setOnClickListener(v -> shareApp());
        }

        if (btnRateApp != null) {
            btnRateApp.setOnClickListener(v -> rateApp());
        }

        if (btnContactDeveloper != null) {
            btnContactDeveloper.setOnClickListener(v -> contactSupport());
        }

        if (btnProfile != null) {
            btnProfile.setOnClickListener(v -> startActivity(new Intent(this, ProfileActivity.class)));
        }

        if (btnDashboard != null) {
            btnDashboard.setOnClickListener(v -> startActivity(new Intent(this, MainActivity.class)));
        }

        if (btnHistory != null) {
            btnHistory.setOnClickListener(v -> startActivity(new Intent(this, HistoryActivity.class)));
        }

        if (btnAbout != null) {
            btnAbout.setOnClickListener(v -> startActivity(new Intent(this, AboutAppActivity.class)));
        }

        if (btnLogout != null) {
            btnLogout.setOnClickListener(v -> showLogoutConfirmationDialog());
        }

        if (btnSaveFuelPrices != null) {
            btnSaveFuelPrices.setOnClickListener(v -> saveFuelPrices());
        }

        if (btnResetFuelPrices != null) {
            btnResetFuelPrices.setOnClickListener(v -> resetFuelPrices());
        }

        if (btnResetSettings != null) {
            btnResetSettings.setOnClickListener(v -> showResetConfirmationDialog());
        }
    }

    private void saveFuelPrices() {
        String petrolStr = etPetrolPrice != null ? etPetrolPrice.getText().toString().trim() : "";
        String dieselStr = etDieselPrice != null ? etDieselPrice.getText().toString().trim() : "";

        Double petrolPrice = null;
        if (!petrolStr.isEmpty()) {
            try {
                petrolPrice = Double.parseDouble(petrolStr);
                if (petrolPrice <= 0) {
                    Toast.makeText(this, "Please enter a valid Petrol price (> 0) or leave blank.", Toast.LENGTH_SHORT).show();
                    return;
                }
            } catch (NumberFormatException e) {
                Toast.makeText(this, "Please enter a valid number for Petrol price.", Toast.LENGTH_SHORT).show();
                return;
            }
        }

        Double dieselPrice = null;
        if (!dieselStr.isEmpty()) {
            try {
                dieselPrice = Double.parseDouble(dieselStr);
                if (dieselPrice <= 0) {
                    Toast.makeText(this, "Please enter a valid Diesel price (> 0) or leave blank.", Toast.LENGTH_SHORT).show();
                    return;
                }
            } catch (NumberFormatException e) {
                Toast.makeText(this, "Please enter a valid number for Diesel price.", Toast.LENGTH_SHORT).show();
                return;
            }
        }

        SettingsManager manager = SettingsManager.getInstance(this);
        manager.setCustomPetrolPrice(petrolPrice);
        manager.setCustomDieselPrice(dieselPrice);

        hideKeyboardAndClearFocus();

        Toast.makeText(this, getString(R.string.msg_fuel_prices_updated), Toast.LENGTH_SHORT).show();
    }

    private void resetFuelPrices() {
        SettingsManager.getInstance(this).clearCustomFuelPrices();
        if (etPetrolPrice != null) etPetrolPrice.setText("");
        if (etDieselPrice != null) etDieselPrice.setText("");

        hideKeyboardAndClearFocus();

        Toast.makeText(this, getString(R.string.msg_fuel_prices_reset), Toast.LENGTH_SHORT).show();
    }

    private void hideKeyboardAndClearFocus() {
        if (etPetrolPrice != null) etPetrolPrice.clearFocus();
        if (etDieselPrice != null) etDieselPrice.clearFocus();

        View view = getCurrentFocus();
        if (view == null) {
            view = findViewById(android.R.id.content);
        }
        if (view != null) {
            InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
            if (imm != null) {
                imm.hideSoftInputFromWindow(view.getWindowToken(), 0);
            }
            view.setFocusableInTouchMode(true);
            view.requestFocus();
        }
    }

    private void openAppSettings() {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.fromParts("package", getPackageName(), null));
            startActivity(intent);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "Unable to open App Settings", Toast.LENGTH_SHORT).show();
        }
    }

    private void clearAppCache() {
        try {
            File cacheDir = getCacheDir();
            if (cacheDir != null && cacheDir.isDirectory()) {
                deleteDir(cacheDir);
            }
            File externalCacheDir = getExternalCacheDir();
            if (externalCacheDir != null && externalCacheDir.isDirectory()) {
                deleteDir(externalCacheDir);
            }
            Toast.makeText(this, "App cache cleared successfully", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            Toast.makeText(this, "Cache cleared", Toast.LENGTH_SHORT).show();
        }
    }

    private boolean deleteDir(File dir) {
        if (dir != null && dir.isDirectory()) {
            String[] children = dir.list();
            if (children != null) {
                for (String child : children) {
                    boolean success = deleteDir(new File(dir, child));
                    if (!success) return false;
                }
            }
            return dir.delete();
        } else if (dir != null && dir.isFile()) {
            return dir.delete();
        } else {
            return false;
        }
    }

    private void handleChangePassword() {
        FirebaseUser user = FirebaseAuth.getInstance().getCurrentUser();
        if (user != null && user.getEmail() != null) {
            FirebaseAuth.getInstance().sendPasswordResetEmail(user.getEmail())
                    .addOnSuccessListener(aVoid -> Toast.makeText(this, "Password reset email sent to " + user.getEmail(), Toast.LENGTH_LONG).show())
                    .addOnFailureListener(e -> Toast.makeText(this, "Error sending reset email: " + e.getMessage(), Toast.LENGTH_SHORT).show());
        } else {
            Toast.makeText(this, "Please sign in to change your password.", Toast.LENGTH_SHORT).show();
        }
    }

    private void shareApp() {
        Intent sendIntent = new Intent();
        sendIntent.setAction(Intent.ACTION_SEND);
        sendIntent.putExtra(Intent.EXTRA_TEXT, "Try GreenRoute - Eco-Friendly Navigation: Plan lowest emission routes & save fuel!");
        sendIntent.setType("text/plain");
        try {
            startActivity(Intent.createChooser(sendIntent, "Share GreenRoute"));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "Unable to open share sheet", Toast.LENGTH_SHORT).show();
        }
    }

    private void rateApp() {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + getPackageName())));
        } catch (ActivityNotFoundException e) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + getPackageName())));
            } catch (Exception ex) {
                Toast.makeText(this, "Thank you for using GreenRoute.", Toast.LENGTH_SHORT).show();
            }
        }
    }

    private void contactSupport() {
        Intent emailIntent = new Intent(Intent.ACTION_SENDTO);
        emailIntent.setData(Uri.parse("mailto:support@greenroute.app"));
        emailIntent.putExtra(Intent.EXTRA_SUBJECT, "GreenRoute Support Request");
        try {
            startActivity(Intent.createChooser(emailIntent, "Send Email..."));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No email client found. Contact support@greenroute.app", Toast.LENGTH_LONG).show();
        }
    }

    private void showAboutDialog() {
        String versionName = "1.0.0";
        int versionCode = 1;
        try {
            PackageInfo pInfo = getPackageManager().getPackageInfo(getPackageName(), 0);
            versionName = pInfo.versionName;
            versionCode = pInfo.versionCode;
        } catch (Exception ignored) {}

        boolean isFirebaseConnected = FirebaseAuth.getInstance().getCurrentUser() != null;
        String firebaseStatus = isFirebaseConnected ? "Connected 🟢" : "Online (Guest) 🟢";

        String aboutMsg = "🌱 GreenRoute Eco Navigation\n\n" +
                "• Version: " + versionName + "\n" +
                "• Build Number: " + versionCode + "\n" +
                "• Developer: T Ganesh Phanindra (AIDS, SSE)\n" +
                "• Firebase: " + firebaseStatus + "\n" +
                "• Copyright: © 2026 GreenRoute Inc. All rights reserved.";

        new MaterialAlertDialogBuilder(this)
                .setTitle("About GreenRoute")
                .setMessage(aboutMsg)
                .setPositiveButton("OK", null)
                .show();
    }

    private void showLogoutConfirmationDialog() {
        new MaterialAlertDialogBuilder(this)
                .setTitle("Logout")
                .setMessage("Are you sure you want to log out of GreenRoute?")
                .setPositiveButton("LOGOUT", (dialog, which) -> {
                    FirebaseAuth.getInstance().signOut();
                    Intent intent = new Intent(this, LoginActivity.class);
                    intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                    startActivity(intent);
                    finish();
                })
                .setNegativeButton("CANCEL", null)
                .show();
    }

    private void showResetConfirmationDialog() {
        new MaterialAlertDialogBuilder(this)
                .setTitle(R.string.dialog_reset_title)
                .setMessage(R.string.dialog_reset_message)
                .setPositiveButton("YES", (dialog, which) -> performResetSettings())
                .setNegativeButton("CANCEL", null)
                .show();
    }

    private void performResetSettings() {
        SettingsManager.getInstance(this).resetToDefaults();
        applyTheme(0);
        loadSettings();
        Snackbar.make(findViewById(android.R.id.content), getString(R.string.msg_reset_success), Snackbar.LENGTH_SHORT).show();
    }

    private class SimpleSpinnerListener implements AdapterView.OnItemSelectedListener {
        private final String key;
        public SimpleSpinnerListener(String key) { this.key = key; }
        @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
            if (prefs != null) {
                prefs.edit().putInt(key, position).apply();
            }
        }
        @Override public void onNothingSelected(AdapterView<?> parent) {}
    }
}