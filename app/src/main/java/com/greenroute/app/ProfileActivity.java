package com.greenroute.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import com.bumptech.glide.Glide;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.card.MaterialCardView;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.firestore.DocumentSnapshot;
import com.google.firebase.firestore.FirebaseFirestore;
import com.google.firebase.firestore.QueryDocumentSnapshot;

import com.greenroute.app.model.Trip;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class ProfileActivity extends AppCompatActivity {

    private static final String TAG = "ProfileActivity";

    private BottomNavigationView bottomNavigation;

    // Preserved and Enhanced Views
    private TextView tvEmail, tvStatus, tvTitle, tvBio, tvCity, tvVehicle, tvGender;
    private TextView tvAvatarInitial;
    private ImageView imgAvatar;
    private MaterialToolbar toolbarProfile;
    private Button btnBack;

    // Eco Stats Views
    private TextView tvTotalTripsProfile, tvTotalDistanceProfile, tvTotalCarbonProfile;
    private TextView tvTotalFuelProfile, tvTotalMoneyProfile, tvAvgEcoScoreProfile;

    // Recent Trips Views
    private LinearLayout layoutRecentTrips;
    private TextView tvNoRecentTrips;
    private View btnViewAllHistory;

    // Quick Actions
    private View btnEditProfile, btnSettings, btnShare, btnHelp, btnLogout;

    private FirebaseAuth mAuth;
    private FirebaseFirestore db;

    private final ActivityResultLauncher<Intent> editProfileLauncher = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(),
            result -> {
                if (result.getResultCode() == RESULT_OK) {
                    FirebaseUser user = mAuth != null ? mAuth.getCurrentUser() : null;
                    if (user != null) {
                        FirestoreHelper.invalidateProfileCache(user.getUid());
                        setupUserProfile(user);
                    }
                }
            }
    );

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);

        try {
            mAuth = FirebaseAuth.getInstance();
            db = FirebaseFirestore.getInstance();
        } catch (Exception e) {
            Log.e(TAG, "Error initializing Firebase", e);
        }

        initViews();
        setupBottomNavigation();
        setupToolbar();
        setupActionListeners();

        FirebaseUser currentUser = mAuth != null ? mAuth.getCurrentUser() : null;
        if (currentUser != null) {
            String email = currentUser.getEmail();
            if (tvEmail != null) tvEmail.setText(email != null ? email : "No Email");
            if (tvStatus != null) tvStatus.setText("Status : Logged In ✅");

            setupUserProfile(currentUser);
            loadEcoStatsAndRecentTrips(currentUser);
        } else {
            if (tvStatus != null) tvStatus.setText("Status : Not Logged In");
            if (tvTitle != null) tvTitle.setText("Guest User");
        }

        setupButtonAnimations();
    }

    private void initViews() {
        bottomNavigation = findViewById(R.id.bottomNavigation);
        tvEmail = findViewById(R.id.tvEmail);
        tvStatus = findViewById(R.id.tvStatus);
        btnBack = findViewById(R.id.btnBack);
        tvTitle = findViewById(R.id.tvTitle);
        imgAvatar = findViewById(R.id.imgAvatar);
        tvAvatarInitial = findViewById(R.id.tvAvatarInitial);

        tvBio = findViewById(R.id.tvBio);
        tvCity = findViewById(R.id.tvCity);
        tvVehicle = findViewById(R.id.tvVehicle);
        tvGender = findViewById(R.id.tvGender);

        toolbarProfile = findViewById(R.id.toolbarProfile);

        // Eco Stats
        tvTotalTripsProfile = findViewById(R.id.tvTotalTripsProfile);
        tvTotalDistanceProfile = findViewById(R.id.tvTotalDistanceProfile);
        tvTotalCarbonProfile = findViewById(R.id.tvTotalCarbonProfile);
        tvTotalFuelProfile = findViewById(R.id.tvTotalFuelProfile);
        tvTotalMoneyProfile = findViewById(R.id.tvTotalMoneyProfile);
        tvAvgEcoScoreProfile = findViewById(R.id.tvAvgEcoScoreProfile);

        // Recent Trips
        layoutRecentTrips = findViewById(R.id.layoutRecentTrips);
        tvNoRecentTrips = findViewById(R.id.tvNoRecentTrips);
        btnViewAllHistory = findViewById(R.id.btnViewAllHistory);

        // Quick Actions
        btnEditProfile = findViewById(R.id.btnEditProfile);
        btnSettings = findViewById(R.id.btnSettings);
        btnShare = findViewById(R.id.btnShare);
        btnHelp = findViewById(R.id.btnHelp);
        btnLogout = findViewById(R.id.btnLogout);

        if (btnBack != null) {
            btnBack.setVisibility(View.GONE);
        }
    }

    private void setupBottomNavigation() {
        if (bottomNavigation != null) {
            BottomNavHelper.setupBottomNavigation(this, bottomNavigation, R.id.nav_profile);
        }
    }

    private void setupToolbar() {
        if (toolbarProfile != null) {
            toolbarProfile.setNavigationOnClickListener(v -> finish());
        }
    }

    private void setupActionListeners() {
        if (btnViewAllHistory != null) {
            btnViewAllHistory.setOnClickListener(v -> startActivity(new Intent(ProfileActivity.this, HistoryActivity.class)));
        }

        if (btnEditProfile != null) {
            btnEditProfile.setOnClickListener(v -> editProfileLauncher.launch(new Intent(ProfileActivity.this, EditProfileActivity.class)));
        }

        if (btnSettings != null) {
            btnSettings.setOnClickListener(v -> startActivity(new Intent(ProfileActivity.this, SettingsActivity.class)));
        }

        if (btnShare != null) {
            btnShare.setOnClickListener(v -> shareApp());
        }

        if (btnHelp != null) {
            btnHelp.setOnClickListener(v -> showHelpSupport());
        }

        if (btnLogout != null) {
            btnLogout.setOnClickListener(v -> {
                try {
                    FirebaseAuth.getInstance().signOut();
                } catch (Exception ignored) {}
                Intent intent = new Intent(ProfileActivity.this, LoginActivity.class);
                intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                startActivity(intent);
                finish();
            });
        }
    }

    private void setupButtonAnimations() {
        View[] buttons = new View[]{btnEditProfile, btnSettings, btnShare, btnHelp, btnLogout, btnBack, btnViewAllHistory};
        for (View b : buttons) {
            if (b != null) {
                MaterialAnimationUtils.setupButtonScaleOnTouch(b);
            }
        }

        View cardProfile = findViewById(R.id.cardProfile);
        View layoutRecent = findViewById(R.id.layoutRecentTrips);
        if (cardProfile != null) {
            MaterialAnimationUtils.animateSequentialFadeIn(new View[]{cardProfile, layoutRecent}, 100, 150);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (bottomNavigation != null) {
            BottomNavHelper.updateSelectedItem(bottomNavigation, R.id.nav_profile);
        }
    }

    public static int getVehicleIconResId(String vehicle) {
        if (vehicle == null) return R.drawable.ic_car;
        switch (vehicle.trim().toLowerCase(Locale.getDefault())) {
            case "bike":
            case "scooter":
            case "motorcycle":
                return R.drawable.ic_bike;
            case "bus":
                return R.drawable.ic_bus;
            case "cycle":
            case "bicycle":
                return R.drawable.ic_cycle;
            case "walk":
            case "walking":
                return R.drawable.ic_walk;
            case "car":
            case "electric car":
            case "electric_car":
            case "ev":
            default:
                return R.drawable.ic_car;
        }
    }

    private void setupUserProfile(FirebaseUser user) {
        if (user == null || isFinishing() || isDestroyed()) return;

        String displayName = user.getDisplayName();
        String email = user.getEmail();

        if (displayName == null || displayName.isEmpty()) {
            if (email != null && email.contains("@")) {
                displayName = email.substring(0, email.indexOf("@"));
            } else {
                displayName = "GreenRoute Traveler";
            }
        }

        if (tvTitle != null) {
            tvTitle.setText(displayName);
        }

        String uid = user.getUid();
        String finalName = displayName;

        FirestoreHelper.getUserProfile(uid, task -> {
            if (isFinishing() || isDestroyed()) return;
            if (task.isSuccessful() && task.getResult() != null) {
                Log.d(TAG, "PROFILE_LOAD_SUCCESS");
                DocumentSnapshot doc = task.getResult();
                if (!doc.exists()) {
                    Map<String, Object> userData = new HashMap<>();
                    userData.put("name", finalName);
                    userData.put("email", email != null ? email : "");
                    userData.put("photoUrl", "");
                    userData.put(FirestoreHelper.FIELD_CREATED_AT, com.google.firebase.firestore.FieldValue.serverTimestamp());
                    FirestoreHelper.getDb().collection(FirestoreHelper.COLLECTION_USERS).document(uid).set(userData, com.google.firebase.firestore.SetOptions.merge());
                } else {
                    String dbName = doc.getString("name");
                    if (dbName == null || dbName.trim().isEmpty()) {
                        dbName = doc.getString(FirestoreHelper.FIELD_USERNAME);
                    }
                    if (dbName != null && !dbName.trim().isEmpty() && tvTitle != null) {
                        tvTitle.setText(dbName.trim());
                    }

                    String photoUrl = doc.getString("photoUrl");
                    if (photoUrl == null || photoUrl.trim().isEmpty()) {
                        photoUrl = doc.getString(FirestoreHelper.FIELD_PROFILE_IMAGE);
                    }

                    if (imgAvatar != null && !isFinishing() && !isDestroyed()) {
                        try {
                            if (photoUrl != null && !photoUrl.trim().isEmpty()) {
                                Glide.with(ProfileActivity.this)
                                        .load(photoUrl.trim())
                                        .placeholder(R.drawable.ic_account_circle_rounded)
                                        .error(R.drawable.ic_account_circle_rounded)
                                        .circleCrop()
                                        .into(imgAvatar);
                                if (tvAvatarInitial != null) tvAvatarInitial.setVisibility(View.GONE);
                            } else {
                                Glide.with(ProfileActivity.this)
                                        .load(R.drawable.ic_account_circle_rounded)
                                        .placeholder(R.drawable.ic_account_circle_rounded)
                                        .error(R.drawable.ic_account_circle_rounded)
                                        .circleCrop()
                                        .into(imgAvatar);
                                if (tvAvatarInitial != null) {
                                    String initial = finalName.length() > 0 ? finalName.substring(0, 1).toUpperCase(Locale.getDefault()) : "G";
                                    tvAvatarInitial.setText(initial);
                                    tvAvatarInitial.setVisibility(View.VISIBLE);
                                }
                            }
                        } catch (Exception e) {
                            Log.e(TAG, "Error loading avatar image", e);
                        }
                    }

                    String bio = doc.getString(FirestoreHelper.FIELD_BIO);
                    if (tvBio != null) {
                        if (bio != null && !bio.trim().isEmpty()) {
                            tvBio.setText(bio.trim());
                            tvBio.setVisibility(View.VISIBLE);
                        } else {
                            tvBio.setVisibility(View.GONE);
                        }
                    }

                    String city = doc.getString(FirestoreHelper.FIELD_CITY);
                    if (tvCity != null) {
                        if (city != null && !city.trim().isEmpty()) {
                            tvCity.setText("📍 " + city.trim());
                            tvCity.setVisibility(View.VISIBLE);
                        } else {
                            tvCity.setVisibility(View.GONE);
                        }
                    }

                    String vehicle = doc.getString("preferredVehicle");
                    if (vehicle == null || vehicle.trim().isEmpty()) vehicle = doc.getString(FirestoreHelper.FIELD_VEHICLE);
                    if (vehicle == null || vehicle.trim().isEmpty()) vehicle = doc.getString("vehicleType");
                    if (tvVehicle != null) {
                        if (vehicle != null && !vehicle.trim().isEmpty()) {
                            int vehicleIconRes = getVehicleIconResId(vehicle.trim());
                            tvVehicle.setCompoundDrawablesWithIntrinsicBounds(vehicleIconRes, 0, 0, 0);
                            tvVehicle.setCompoundDrawablePadding(12);
                            tvVehicle.setText(vehicle.trim());
                            tvVehicle.setVisibility(View.VISIBLE);
                        } else {
                            tvVehicle.setVisibility(View.GONE);
                        }
                    }

                    String gender = doc.getString(FirestoreHelper.FIELD_GENDER);
                    if (tvGender != null) {
                        if (gender != null && !gender.trim().isEmpty()) {
                            tvGender.setText("👤 " + gender.trim());
                            tvGender.setVisibility(View.VISIBLE);
                        } else {
                            tvGender.setVisibility(View.GONE);
                        }
                    }
                }
            } else {
                Log.e(TAG, "PROFILE_LOAD_FAILED", task.getException());
            }
        });
    }

    private void loadEcoStatsAndRecentTrips(FirebaseUser user) {
        if (user == null || isFinishing() || isDestroyed()) return;
        String uid = user.getUid();

        FirestoreHelper.getUserTrips(uid, task -> {
            if (isFinishing() || isDestroyed()) return;
            if (!task.isSuccessful() || task.getResult() == null || task.getResult().isEmpty()) {
                updateEcoStatsUI(0, 0, 0, 0, 0, 0);
                if (tvNoRecentTrips != null) tvNoRecentTrips.setVisibility(View.VISIBLE);
                return;
            }

            try {
                com.google.firebase.firestore.QuerySnapshot snapshots = task.getResult();

                List<Trip> userTrips = new ArrayList<>();
                int totalTrips = 0;
                double totalDist = 0;
                double totalCarbonSaved = 0;
                double totalFuel = 0;
                double totalMoney = 0;
                double totalScoreSum = 0;

                for (QueryDocumentSnapshot doc : snapshots) {
                    if (doc == null) continue;
                    String docUid = parseString(doc, "userId");
                    String docEmail = parseString(doc, "email");

                    totalTrips++;

                    double dist = parseDistanceNumeric(doc);
                    totalDist += dist;

                    double emission = parseEmissionNumeric(doc);
                    totalCarbonSaved += Math.max(0, (dist * 0.12) - emission);

                    double fuel = parseFuelNumeric(doc, dist);
                    totalFuel += fuel;

                    double money = parseCostNumeric(doc, fuel);
                    totalMoney += money;

                    totalScoreSum += parseEcoScoreNumeric(doc);

                    Trip trip = new Trip(
                            doc.getId(),
                            docUid,
                            docEmail,
                            parseString(doc, "source"),
                            parseString(doc, "destination"),
                            parseString(doc, "vehicle"),
                            parseString(doc, "distance"),
                            parseString(doc, "duration"),
                            parseString(doc, "fuel"),
                            parseString(doc, "cost"),
                            emission,
                            parseString(doc, "ecoScore"),
                            parseString(doc, "recommendation"),
                            parseString(doc, "date"),
                            parseString(doc, "time"),
                            parseTimestampNumeric(doc)
                    );
                    userTrips.add(trip);
                }

                double avgScore = totalTrips > 0 ? totalScoreSum / totalTrips : 0;
                updateEcoStatsUI(totalTrips, totalDist, totalCarbonSaved, totalFuel, totalMoney, avgScore);

                Collections.sort(userTrips, (t1, t2) -> Long.compare(t2.getTimestamp(), t1.getTimestamp()));

                displayRecentTrips(userTrips);
            } catch (Exception e) {
                Log.e(TAG, "Error processing trip statistics", e);
            }
        });
    }

    private void updateEcoStatsUI(int totalTrips, double totalDist, double totalCarbon, double totalFuel, double totalMoney, double avgScore) {
        if (tvTotalTripsProfile != null) tvTotalTripsProfile.setText(String.valueOf(totalTrips));
        if (tvTotalDistanceProfile != null) tvTotalDistanceProfile.setText(String.format(Locale.getDefault(), "%.1f km", totalDist));
        if (tvTotalCarbonProfile != null) tvTotalCarbonProfile.setText(String.format(Locale.getDefault(), "%.1f kg", totalCarbon));
        if (tvTotalFuelProfile != null) tvTotalFuelProfile.setText(String.format(Locale.getDefault(), "%.1f L", totalFuel));
        if (tvTotalMoneyProfile != null) tvTotalMoneyProfile.setText(String.format(Locale.getDefault(), "₹%.0f", totalMoney));
        if (tvAvgEcoScoreProfile != null) tvAvgEcoScoreProfile.setText(String.format(Locale.getDefault(), "%.1f ★", avgScore));
    }

    private void displayRecentTrips(List<Trip> trips) {
        if (isFinishing() || isDestroyed() || layoutRecentTrips == null) return;

        layoutRecentTrips.removeAllViews();

        if (trips == null || trips.isEmpty()) {
            if (tvNoRecentTrips != null) {
                if (tvNoRecentTrips.getParent() != null) {
                    ((android.view.ViewGroup) tvNoRecentTrips.getParent()).removeView(tvNoRecentTrips);
                }
                tvNoRecentTrips.setVisibility(View.VISIBLE);
                layoutRecentTrips.addView(tvNoRecentTrips);
            }
            return;
        }

        int count = Math.min(3, trips.size());
        LayoutInflater inflater = LayoutInflater.from(this);

        for (int i = 0; i < count; i++) {
            Trip trip = trips.get(i);
            if (trip == null) continue;
            View tripView = inflater.inflate(R.layout.item_recent_trip, layoutRecentTrips, false);

            TextView tvRecentVehicle = tripView.findViewById(R.id.tvRecentVehicle);
            TextView tvRecentRoute = tripView.findViewById(R.id.tvRecentRoute);
            TextView tvRecentDetails = tripView.findViewById(R.id.tvRecentDetails);

            String vehicleStr = trip.getVehicle() != null ? trip.getVehicle() : "Car";
            int vehicleIconRes = getVehicleIconResId(vehicleStr);
            if (tvRecentVehicle != null) {
                tvRecentVehicle.setCompoundDrawablesWithIntrinsicBounds(vehicleIconRes, 0, 0, 0);
                tvRecentVehicle.setText("");
            }

            String src = trip.getSource() != null ? trip.getSource() : "Source";
            String dest = trip.getDestination() != null ? trip.getDestination() : "Destination";
            if (tvRecentRoute != null) {
                tvRecentRoute.setText(src + " ➔ " + dest);
            }

            String distStr = trip.getDistance() != null ? trip.getDistance() : "";
            String dateStr = trip.getDate() != null ? trip.getDate() : "";
            if (tvRecentDetails != null) {
                tvRecentDetails.setText((distStr + " • " + dateStr).trim());
            }

            tripView.setOnClickListener(v -> {
                Intent intent = new Intent(ProfileActivity.this, MapActivity.class);
                intent.putExtra("source", trip.getSource());
                intent.putExtra("destination", trip.getDestination());
                startActivity(intent);
            });

            layoutRecentTrips.addView(tripView);
        }
    }

    private void shareApp() {
        try {
            Intent shareIntent = new Intent(Intent.ACTION_SEND);
            shareIntent.setType("text/plain");
            shareIntent.putExtra(Intent.EXTRA_SUBJECT, "GreenRoute Eco App");
            shareIntent.putExtra(Intent.EXTRA_TEXT, "Hey! Check out GreenRoute - an eco-friendly route planner app to save carbon emissions and fuel!");
            startActivity(Intent.createChooser(shareIntent, "Share GreenRoute via"));
        } catch (Exception e) {
            Log.e(TAG, "Error sharing app", e);
        }
    }

    private void showHelpSupport() {
        try {
            new AlertDialog.Builder(this)
                    .setTitle("GreenRoute Help & Support")
                    .setMessage("Need assistance?\n\n📧 Contact us: support@greenroute.app\n🌐 Website: https://greenroute.app\n\nGreenRoute helps you choose low-carbon travel routes to protect the environment.")
                    .setPositiveButton("OK", null)
                    .show();
        } catch (Exception e) {
            Log.e(TAG, "Error showing help support dialog", e);
        }
    }

    private String parseString(QueryDocumentSnapshot doc, String field) {
        Object val = doc.get(field);
        return val != null ? val.toString() : "";
    }

    private double parseDoubleSafely(QueryDocumentSnapshot doc, String field) {
        Object val = doc.get(field);
        if (val == null) return 0.0;
        if (val instanceof Number) {
            return ((Number) val).doubleValue();
        }
        String str = val.toString().trim();
        if (str.isEmpty()) return 0.0;
        try {
            String numericOnly = str.replaceAll("[^0-9.]", "");
            if (numericOnly.isEmpty()) return 0.0;
            return Double.parseDouble(numericOnly);
        } catch (Exception ignored) {
            return 0.0;
        }
    }

    private long parseLongSafely(QueryDocumentSnapshot doc, String field) {
        Object val = doc.get(field);
        if (val == null) return 0L;
        if (val instanceof Number) {
            return ((Number) val).longValue();
        }
        String str = val.toString().trim();
        if (str.isEmpty()) return 0L;
        try {
            String numericOnly = str.replaceAll("[^0-9]", "");
            if (numericOnly.isEmpty()) return 0L;
            return Long.parseLong(numericOnly);
        } catch (Exception ignored) {
            return 0L;
        }
    }

    private double parseDistanceNumeric(QueryDocumentSnapshot doc) {
        double d = parseDoubleSafely(doc, "distance");
        return d > 500 ? d / 1000.0 : d;
    }

    private double parseEmissionNumeric(QueryDocumentSnapshot doc) {
        return parseDoubleSafely(doc, "emission");
    }

    private double parseFuelNumeric(QueryDocumentSnapshot doc, double dist) {
        Object val = doc.get("fuel");
        if (val == null) return dist / 15.0;
        double f = parseDoubleSafely(doc, "fuel");
        return f > 0 ? f : dist / 15.0;
    }

    private double parseCostNumeric(QueryDocumentSnapshot doc, double fuel) {
        Object val = doc.get("cost");
        double defaultPrice = SettingsManager.getInstance(this).getApplicableFuelPrice(null);
        if (val == null) return fuel * defaultPrice;
        double c = parseDoubleSafely(doc, "cost");
        return c > 0 ? c : fuel * defaultPrice;
    }

    private double parseEcoScoreNumeric(QueryDocumentSnapshot doc) {
        Object val = doc.get("ecoScore");
        if (val == null) return 4.0;
        if (val instanceof Number) {
            return ((Number) val).doubleValue();
        }
        String s = val.toString();
        if (s.contains("★")) {
            int count = 0;
            for (int i = 0; i < s.length(); i++) {
                if (s.charAt(i) == '★') count++;
            }
            return count;
        }
        return parseDoubleSafely(doc, "ecoScore");
    }

    private long parseTimestampNumeric(QueryDocumentSnapshot doc) {
        return parseLongSafely(doc, "timestamp");
    }
}