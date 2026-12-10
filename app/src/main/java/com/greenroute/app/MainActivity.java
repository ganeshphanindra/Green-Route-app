package com.greenroute.app;

import android.Manifest;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.location.Address;
import android.location.Geocoder;
import android.location.Location;
import android.location.LocationManager;
import com.google.android.gms.location.Priority;
import com.google.android.gms.tasks.CancellationTokenSource;
import com.google.android.gms.location.LocationCallback;
import com.google.android.gms.location.LocationRequest;
import com.google.android.gms.location.LocationResult;
import com.google.android.gms.maps.model.LatLng;
import android.os.Looper;
import android.text.Editable;
import android.text.TextWatcher;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.AutoCompleteTextView;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.TextView;
import android.widget.Toast;

import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.view.animation.AccelerateDecelerateInterpolator;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;

import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationServices;
import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.card.MaterialCardView;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.firestore.FirebaseFirestore;
import com.greenroute.app.api.GeocodeResponse;
import com.greenroute.app.api.OpenRouteServiceApi;
import com.greenroute.app.api.RetrofitClient;
import com.greenroute.app.api.RouteRequest;
import com.greenroute.app.api.RouteResponse;

import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MainActivity extends DashboardActivity {

    private static final String TAG = "MainActivity";
    private static final int LOCATION_PERMISSION_REQUEST = 100;

    private EditText etSource, etDestination;
    private Button btnRoute, btnMap, btnViewRoute, btnCurrentLocation;
    private ImageButton btnSwap;
    private AutoCompleteTextView actVehicle;

    private MaterialCardView routeResultCard;
    private TextView tvDistance, tvDuration, tvFuel, tvCost, tvEmission, tvScore, tvRecommendation, tvEcoBadge;
    private BottomNavigationView bottomNavigation;

    private String vehicle = "Car";
    private FirebaseFirestore db;
    private FirebaseAuth auth;
    private FusedLocationProviderClient fusedLocationClient;

    private String lastSavedRouteKey = "";
    private long lastSavedRouteTime = 0;

    private Double currentDeviceLat = null;
    private Double currentDeviceLon = null;
    private boolean isCurrentLocationSelected = false;
    private boolean isProgrammaticTextChange = false;
    private long activeSearchRequestId = 0;

    private RouteRepository.RouteResult lastRouteResult = null;
    private String lastSource = "";
    private String lastDestination = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_dashboard);

        db = FirebaseFirestore.getInstance();
        auth = FirebaseAuth.getInstance();
        fusedLocationClient = LocationServices.getFusedLocationProviderClient(this);

        initViews();
        setupVehicleDropdown();
        setupListeners();
        setupBottomNavigation();
        setupFloatingAiAssistant();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == LOCATION_PERMISSION_REQUEST) {
            boolean granted = false;
            if (grantResults != null && grantResults.length > 0) {
                for (int result : grantResults) {
                    if (result == PackageManager.PERMISSION_GRANTED) {
                        granted = true;
                        break;
                    }
                }
            }
            if (granted) {
                getCurrentLocation();
            } else {
                Toast.makeText(this, "Location permission is required to use your current location.", Toast.LENGTH_LONG).show();
            }
        }
    }

    private void initViews() {
        etSource = findViewById(R.id.etSource);
        etDestination = findViewById(R.id.etDestination);
        actVehicle = findViewById(R.id.actVehicle);

        btnRoute = findViewById(R.id.btnRoute);
        btnMap = findViewById(R.id.btnMap);
        btnViewRoute = findViewById(R.id.btnViewRoute);
        btnCurrentLocation = findViewById(R.id.btnCurrentLocation);
        btnSwap = findViewById(R.id.btnSwap);

        routeResultCard = findViewById(R.id.routeResultCard);
        tvDistance = findViewById(R.id.tvDistance);
        tvDuration = findViewById(R.id.tvDuration);
        tvFuel = findViewById(R.id.tvFuel);
        tvCost = findViewById(R.id.tvCost);
        tvEmission = findViewById(R.id.tvEmission);
        tvScore = findViewById(R.id.tvScore);
        tvRecommendation = findViewById(R.id.tvRecommendation);
        tvEcoBadge = findViewById(R.id.tvEcoBadge);

        bottomNavigation = findViewById(R.id.bottomNavigation);
    }

    private void setupVehicleDropdown() {
        String[] vehicles = {"Car", "Bike", "Bus", "Cycle", "Walk"};
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_dropdown_item_1line, vehicles);
        if (actVehicle != null) {
            actVehicle.setAdapter(adapter);
            actVehicle.setOnItemClickListener((parent, view, position, id) -> {
                String newVehicle = parent.getItemAtPosition(position).toString();
                vehicle = newVehicle;
                if (lastRouteResult != null && routeResultCard != null && routeResultCard.getVisibility() == View.VISIBLE) {
                    showRouteResult(lastSource, lastDestination, newVehicle, lastRouteResult);
                } else {
                    clearRouteResultCard();
                }
            });
        }

        SharedPreferences prefs = getSharedPreferences("GreenRouteSettings", MODE_PRIVATE);
        String savedVehicle = prefs.getString("default_vehicle", "Car");
        vehicle = savedVehicle;
        if (actVehicle != null) {
            actVehicle.setText(savedVehicle, false);
        }
    }

    private void setupListeners() {
        if (etSource != null) {
            etSource.addTextChangedListener(new TextWatcher() {
                @Override
                public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

                @Override
                public void onTextChanged(CharSequence s, int start, int before, int count) {
                    if (!isProgrammaticTextChange) {
                        isCurrentLocationSelected = false;
                        currentDeviceLat = null;
                        currentDeviceLon = null;
                    }
                    clearRouteResultCard();
                }

                @Override
                public void afterTextChanged(Editable s) {}
            });
        }

        if (etDestination != null) {
            etDestination.addTextChangedListener(new TextWatcher() {
                @Override
                public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

                @Override
                public void onTextChanged(CharSequence s, int start, int before, int count) {
                    clearRouteResultCard();
                }

                @Override
                public void afterTextChanged(Editable s) {}
            });
        }

        if (btnRoute != null) {
            btnRoute.setOnClickListener(v -> {
                if (actVehicle != null) {
                    vehicle = actVehicle.getText().toString().trim();
                    if (vehicle.isEmpty()) vehicle = "Car";
                }
                findGreenRoute();
            });
        }

        if (btnCurrentLocation != null) {
            btnCurrentLocation.setOnClickListener(v -> getCurrentLocation());
        }

        if (btnSwap != null) {
            btnSwap.setOnClickListener(v -> {
                if (etSource != null && etDestination != null) {
                    isProgrammaticTextChange = true;
                    String src = etSource.getText().toString();
                    String dest = etDestination.getText().toString();
                    etSource.setText(dest);
                    etDestination.setText(src);
                    isCurrentLocationSelected = false;
                    currentDeviceLat = null;
                    currentDeviceLon = null;
                    isProgrammaticTextChange = false;
                    clearRouteResultCard();
                }
            });
        }

        if (btnMap != null) {
            btnMap.setOnClickListener(v -> {
                String source = etSource != null ? etSource.getText().toString().trim() : "";
                String destination = etDestination != null ? etDestination.getText().toString().trim() : "";
                Intent intent = new Intent(MainActivity.this, MapActivity.class);
                intent.putExtra("source", source);
                intent.putExtra("destination", destination);
                if (isCurrentLocationSelected && currentDeviceLat != null && currentDeviceLon != null) {
                    intent.putExtra("source_lat", currentDeviceLat);
                    intent.putExtra("source_lon", currentDeviceLon);
                }
                startActivity(intent);
            });
        }

        if (btnViewRoute != null) {
            btnViewRoute.setOnClickListener(v -> {
                String source = etSource != null ? etSource.getText().toString().trim() : "";
                String destination = etDestination != null ? etDestination.getText().toString().trim() : "";
                if (source.isEmpty() || destination.isEmpty()) {
                    Toast.makeText(MainActivity.this, "Please enter Source and Destination", Toast.LENGTH_SHORT).show();
                    return;
                }
                Uri intentUri = Uri.parse("https://www.google.com/maps/dir/?api=1&origin=" + Uri.encode(source) + "&destination=" + Uri.encode(destination));
                Intent mapIntent = new Intent(Intent.ACTION_VIEW, intentUri);
                mapIntent.setPackage("com.google.android.apps.maps");
                if (mapIntent.resolveActivity(getPackageManager()) != null) {
                    startActivity(mapIntent);
                } else {
                    startActivity(new Intent(Intent.ACTION_VIEW, intentUri));
                }
            });
        }
    }

    private void setupBottomNavigation() {
        if (bottomNavigation != null) {
            BottomNavHelper.setupBottomNavigation(this, bottomNavigation, R.id.nav_dashboard);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (bottomNavigation != null) {
            BottomNavHelper.updateSelectedItem(bottomNavigation, R.id.nav_dashboard);
        }
        SharedPreferences prefs = getSharedPreferences("GreenRouteSettings", MODE_PRIVATE);
        String savedVehicle = prefs.getString("default_vehicle", "Car");
        if (actVehicle != null && (actVehicle.getText() == null || actVehicle.getText().toString().trim().isEmpty())) {
            vehicle = savedVehicle;
            actVehicle.setText(savedVehicle, false);
        }
        if (lastRouteResult != null && routeResultCard != null && routeResultCard.getVisibility() == View.VISIBLE) {
            showRouteResult(lastSource, lastDestination, vehicle, lastRouteResult);
        }
    }

    private void getCurrentLocation() {
        boolean hasFine = ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
        boolean hasCoarse = ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;

        if (!hasFine && !hasCoarse) {
            ActivityCompat.requestPermissions(this, new String[]{
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
            }, LOCATION_PERMISSION_REQUEST);
            return;
        }

        LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        boolean gpsEnabled = lm != null && (lm.isProviderEnabled(LocationManager.GPS_PROVIDER) || lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER));
        if (!gpsEnabled) {
            Toast.makeText(this, "Location services are turned off. Please enable location services and try again.", Toast.LENGTH_LONG).show();
            return;
        }

        Toast.makeText(this, "📍 Fetching current location...", Toast.LENGTH_SHORT).show();

        try {
            requestFreshHighAccuracyLocation();
        } catch (SecurityException e) {
            Log.e(TAG, "SecurityException getting location", e);
            Toast.makeText(this, "Location permission is required to use your current location.", Toast.LENGTH_SHORT).show();
        }
    }

    private void requestFreshHighAccuracyLocation() {
        if (ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED
                && ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            return;
        }

        CancellationTokenSource cts = new CancellationTokenSource();
        fusedLocationClient.getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, cts.getToken())
                .addOnSuccessListener(location -> {
                    if (location != null && isLocationValidAndFresh(location)) {
                        processFreshLocation(location);
                    } else {
                        requestLocationUpdatesFallback();
                    }
                })
                .addOnFailureListener(e -> requestLocationUpdatesFallback());
    }

    private void requestLocationUpdatesFallback() {
        if (ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED
                && ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            return;
        }

        try {
            LocationRequest locationRequest = new LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 1000)
                    .setMaxUpdates(1)
                    .setDurationMillis(6000)
                    .build();

            LocationCallback callback = new LocationCallback() {
                @Override
                public void onLocationResult(@NonNull LocationResult locationResult) {
                    if (locationResult != null && locationResult.getLastLocation() != null) {
                        processFreshLocation(locationResult.getLastLocation());
                    } else {
                        fallbackLocationManager();
                    }
                }
            };

            fusedLocationClient.requestLocationUpdates(locationRequest, callback, Looper.getMainLooper());
        } catch (Exception e) {
            Log.e(TAG, "Error in requestLocationUpdatesFallback", e);
            fallbackLocationManager();
        }
    }

    private boolean isLocationValidAndFresh(Location location) {
        if (location == null) return false;
        long ageMs = System.currentTimeMillis() - location.getTime();
        boolean isFresh = ageMs < 120000; // Fresh within 2 minutes
        boolean isAccurate = location.hasAccuracy() && location.getAccuracy() <= 150.0f; // Within 150m
        return isFresh && isAccurate;
    }

    private void fallbackLocationManager() {
        try {
            LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
            Location loc = null;
            if (lm != null) {
                if (ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                        || ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    loc = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER);
                    if (loc == null) {
                        loc = lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER);
                    }
                }
            }
            if (loc != null) {
                processFreshLocation(loc);
            } else {
                Toast.makeText(this, "Unable to acquire location. Please try again in an open area.", Toast.LENGTH_LONG).show();
            }
        } catch (Exception e) {
            Log.e(TAG, "Fallback location error", e);
            Toast.makeText(this, "Unable to get current location", Toast.LENGTH_SHORT).show();
        }
    }

    private void processFreshLocation(Location location) {
        if (location == null) return;
        double lat = location.getLatitude();
        double lon = location.getLongitude();

        currentDeviceLat = lat;
        currentDeviceLon = lon;
        isCurrentLocationSelected = true;

        Log.d(TAG, "Current Location detected");
        Log.d(TAG, "Latitude: " + lat);
        Log.d(TAG, "Longitude: " + lon);
        Log.d(TAG, "Accuracy: " + (location.hasAccuracy() ? location.getAccuracy() + "m" : "unknown"));
        Log.d(TAG, "Timestamp: " + location.getTime());

        reverseGeocodeForDisplay(lat, lon);
    }

    private void reverseGeocodeForDisplay(double lat, double lon) {
        OpenRouteServiceApi api = RetrofitClient.getClient().create(OpenRouteServiceApi.class);
        api.reverseGeocode(Constants.API_KEY, lon, lat, 1).enqueue(new Callback<GeocodeResponse>() {
            @Override
            public void onResponse(@NonNull Call<GeocodeResponse> call, @NonNull Response<GeocodeResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().features != null && !response.body().features.isEmpty()) {
                    String address = response.body().features.get(0).properties.label;
                    if (address != null && !address.trim().isEmpty()) {
                        setSourceLocationText(address);
                        Log.d(TAG, "Reverse geocoded address: " + address);
                        Toast.makeText(MainActivity.this, "📍 Location set to: " + address, Toast.LENGTH_SHORT).show();
                        return;
                    }
                }
                fallbackAndroidGeocode(lat, lon);
            }

            @Override
            public void onFailure(@NonNull Call<GeocodeResponse> call, @NonNull Throwable t) {
                fallbackAndroidGeocode(lat, lon);
            }
        });
    }

    private void fallbackAndroidGeocode(double lat, double lon) {
        try {
            Geocoder geocoder = new Geocoder(MainActivity.this, Locale.getDefault());
            List<Address> addresses = geocoder.getFromLocation(lat, lon, 1);
            if (addresses != null && !addresses.isEmpty() && addresses.get(0).getAddressLine(0) != null) {
                String addressStr = addresses.get(0).getAddressLine(0);
                setSourceLocationText(addressStr);
                Log.d(TAG, "Reverse geocoded address: " + addressStr);
                Toast.makeText(MainActivity.this, "📍 Location set to: " + addressStr, Toast.LENGTH_SHORT).show();
                return;
            }
        } catch (Exception e) {
            Log.e(TAG, "Android Geocoder error", e);
        }

        String coordStr = String.format(Locale.US, "Current Location (%.4f, %.4f)", lat, lon);
        setSourceLocationText(coordStr);
        Toast.makeText(MainActivity.this, "📍 Location set to current coordinates", Toast.LENGTH_SHORT).show();
    }

    private void setSourceLocationText(String text) {
        if (etSource != null) {
            isProgrammaticTextChange = true;
            etSource.setText(text);
            isProgrammaticTextChange = false;
        }
    }

    private void clearRouteResultCard() {
        lastRouteResult = null;
        lastSource = "";
        lastDestination = "";
        if (routeResultCard != null) {
            routeResultCard.setVisibility(View.GONE);
        }
        if (tvDistance != null) tvDistance.setText("");
        if (tvDuration != null) tvDuration.setText("");
        if (tvFuel != null) tvFuel.setText("");
        if (tvCost != null) tvCost.setText("");
        if (tvEmission != null) tvEmission.setText("");
        if (tvScore != null) tvScore.setText("");
        if (tvRecommendation != null) tvRecommendation.setText("");
    }

    private void findGreenRoute() {
        if (etSource == null || etDestination == null) return;
        final String sourceStr = etSource.getText().toString().trim();
        final String destinationStr = etDestination.getText().toString().trim();

        if (sourceStr.isEmpty()) {
            Toast.makeText(this, "Please enter or select your starting location.", Toast.LENGTH_SHORT).show();
            return;
        }
        if (destinationStr.isEmpty()) {
            Toast.makeText(this, "Please enter or select your destination.", Toast.LENGTH_SHORT).show();
            return;
        }
        if (sourceStr.equalsIgnoreCase(destinationStr)) {
            Toast.makeText(this, "Starting point and destination cannot be the same.", Toast.LENGTH_SHORT).show();
            return;
        }

        if (actVehicle != null) {
            String sel = actVehicle.getText().toString().trim();
            if (!sel.isEmpty()) vehicle = sel;
        }

        final long currentRequestId = ++activeSearchRequestId;

        clearRouteResultCard();
        MaterialLoadingHelper.showFetchingRoutes(this);

        boolean isSourceCurrentLocText = sourceStr.toLowerCase(Locale.getDefault()).contains("current location")
                || sourceStr.toLowerCase(Locale.getDefault()).contains("my location");

        if (isCurrentLocationSelected && isSourceCurrentLocText && currentDeviceLat != null && currentDeviceLon != null) {
            LatLng srcLatLng = new LatLng(currentDeviceLat, currentDeviceLon);
            Log.d(TAG, "Calculating route from current GPS coordinates (" + currentDeviceLat + ", " + currentDeviceLon + ") to " + destinationStr);

            RouteRepository.calculateRoute(this, srcLatLng, destinationStr, sourceStr, destinationStr, vehicle, new RouteRepository.RouteCallback() {
                @Override
                public void onSuccess(RouteRepository.RouteResult result) {
                    if (currentRequestId != activeSearchRequestId) {
                        Log.d(TAG, "Ignoring stale route calculation result for request #" + currentRequestId);
                        return;
                    }
                    MaterialLoadingHelper.dismissLoading();
                    showRouteResult(sourceStr, destinationStr, vehicle, result);
                }

                @Override
                public void onError(String errorMessage) {
                    if (currentRequestId != activeSearchRequestId) {
                        return;
                    }
                    MaterialLoadingHelper.dismissLoading();
                    clearRouteResultCard();
                    Toast.makeText(MainActivity.this, errorMessage, Toast.LENGTH_LONG).show();
                }
            });
            return;
        }

        RouteRepository.calculateRoute(this, sourceStr, destinationStr, vehicle, new RouteRepository.RouteCallback() {
            @Override
            public void onSuccess(RouteRepository.RouteResult result) {
                if (currentRequestId != activeSearchRequestId) {
                    Log.d(TAG, "Ignoring stale route calculation result for request #" + currentRequestId);
                    return;
                }
                MaterialLoadingHelper.dismissLoading();
                showRouteResult(sourceStr, destinationStr, vehicle, result);
            }

            @Override
            public void onError(String errorMessage) {
                if (currentRequestId != activeSearchRequestId) {
                    return;
                }
                MaterialLoadingHelper.dismissLoading();
                clearRouteResultCard();
                Toast.makeText(MainActivity.this, errorMessage, Toast.LENGTH_LONG).show();
            }
        });
    }

    private void showRouteResult(String source, String destination, String selectedVehicle, RouteRepository.RouteResult result) {
        if (result == null || result.distanceKm <= 0 || result.durationSeconds <= 0) {
            clearRouteResultCard();
            Toast.makeText(this, "Unable to calculate a reliable green route summary.", Toast.LENGTH_LONG).show();
            return;
        }

        lastRouteResult = result;
        lastSource = source;
        lastDestination = destination;
        this.vehicle = selectedVehicle;

        double distanceKm = result.distanceKm; // Full double precision
        String distanceText = result.distanceText;
        String durationText = result.durationText;

        double efficiency;
        double emissionFactor;

        if (selectedVehicle.equalsIgnoreCase("Cycle") || selectedVehicle.equalsIgnoreCase("Walk")) {
            efficiency = 0.0;
            emissionFactor = 0.0;
        } else if (selectedVehicle.equalsIgnoreCase("Bus")) {
            efficiency = 4.0;
            emissionFactor = 0.05;
        } else if (selectedVehicle.equalsIgnoreCase("Bike")) {
            efficiency = 45.0;
            emissionFactor = 0.07;
        } else { // Car
            efficiency = 15.0;
            emissionFactor = 0.12;
        }

        double applicablePrice = SettingsManager.getInstance(this).getApplicableFuelPrice(selectedVehicle);

        // Perform ALL calculations in FULL double precision internally
        double actualFuelUsed = (efficiency == 0.0) ? 0.0 : (distanceKm / efficiency);
        double actualFuelCost = (efficiency == 0.0) ? 0.0 : (actualFuelUsed * applicablePrice);
        double actualEmission = (efficiency == 0.0) ? 0.0 : (distanceKm * emissionFactor);

        // Data Consistency Validation (Step 12)
        if (actualFuelUsed < 0 || actualFuelCost < 0 || actualEmission < 0) {
            clearRouteResultCard();
            Toast.makeText(this, "Unable to calculate a reliable green route summary.", Toast.LENGTH_LONG).show();
            return;
        }

        String ecoScore;
        String recommendation;

        if (selectedVehicle.equalsIgnoreCase("Cycle") || selectedVehicle.equalsIgnoreCase("Walk")) {
            ecoScore = "★★★★★";
            recommendation = "🌱 Best Eco-Friendly Choice — Zero fuel and zero carbon emissions!";
        } else if (selectedVehicle.equalsIgnoreCase("Bus")) {
            ecoScore = "★★★★☆";
            recommendation = "🍃 Recommended Eco Transit — Shared travel significantly reduces carbon footprint per passenger.";
        } else if (selectedVehicle.equalsIgnoreCase("Bike")) {
            ecoScore = (actualEmission < 5.0) ? "★★★★☆" : "★★★☆☆";
            recommendation = "⚡ Consider Bus or Cycle for lower emissions and higher fuel savings.";
        } else { // Car
            ecoScore = (actualEmission < 10.0) ? "★★★☆☆" : "★★☆☆☆";
            recommendation = "🚘 Consider Bus or Cycle for lower emissions and higher fuel savings.";
        }

        // Format ONLY when constructing display strings for UI (Step 19)
        String fuelStr = (actualFuelUsed == 0.0) ? "0.00 L" : String.format(Locale.getDefault(), "%.2f L", actualFuelUsed);
        String costStr = (actualFuelCost == 0.0) ? "₹0.00" : String.format(Locale.getDefault(), "₹%.2f", actualFuelCost);
        String emissionStr = String.format(Locale.getDefault(), "%.2f kg", actualEmission);

        if (tvDistance != null) tvDistance.setText(distanceText);
        if (tvDuration != null) tvDuration.setText(durationText);
        if (tvFuel != null) tvFuel.setText(fuelStr);
        if (tvCost != null) tvCost.setText(costStr);
        if (tvEmission != null) tvEmission.setText(emissionStr);
        if (tvScore != null) tvScore.setText(ecoScore);
        if (tvRecommendation != null) tvRecommendation.setText(recommendation);
        if (tvEcoBadge != null) tvEcoBadge.setText("🌱 Best Available Eco Route");

        Log.d("GREENROUTE_ROUTE_DEBUG", "SOURCE TEXT: " + source);
        Log.d("GREENROUTE_ROUTE_DEBUG", "DESTINATION TEXT: " + destination);
        Log.d("GREENROUTE_ROUTE_DEBUG", "SOURCE LAT: " + result.startLat);
        Log.d("GREENROUTE_ROUTE_DEBUG", "SOURCE LNG: " + result.startLon);
        Log.d("GREENROUTE_ROUTE_DEBUG", "DESTINATION LAT: " + result.endLat);
        Log.d("GREENROUTE_ROUTE_DEBUG", "DESTINATION LNG: " + result.endLon);
        Log.d("GREENROUTE_ROUTE_DEBUG", "ROUTING API: OSRM Real Road Engine (router.project-osrm.org)");
        Log.d("GREENROUTE_ROUTE_DEBUG", "RAW ROUTE DISTANCE: " + result.distanceMeters + " meters");
        Log.d("GREENROUTE_ROUTE_DEBUG", "RAW ROUTE DURATION: " + result.durationSeconds + " seconds");
        Log.d("GREENROUTE_ROUTE_DEBUG", "FINAL DISTANCE: " + distanceText);
        Log.d("GREENROUTE_ROUTE_DEBUG", "FINAL TRAVEL TIME: " + durationText);

        if (routeResultCard != null) {
            routeResultCard.setVisibility(View.VISIBLE);
            routeResultCard.post(() -> {
                try {
                    View parentScroll = (View) routeResultCard.getParent();
                    while (parentScroll != null && !(parentScroll instanceof androidx.core.widget.NestedScrollView)) {
                        parentScroll = (View) parentScroll.getParent();
                    }
                    if (parentScroll != null) {
                        ((androidx.core.widget.NestedScrollView) parentScroll).smoothScrollTo(0, routeResultCard.getTop());
                    }
                } catch (Exception ignored) {}
            });
        }
        saveRoute(source, destination, selectedVehicle, distanceText, durationText, fuelStr, costStr, actualEmission, ecoScore, recommendation);
    }

    private void saveRoute(String source, String destination, String vehicle, String distance, String duration, String fuel, String cost, double emission, String ecoScore, String recommendation) {
        FirebaseUser user = auth != null ? auth.getCurrentUser() : null;
        if (user == null) return;

        String routeKey = source + "|" + destination + "|" + vehicle + "|" + distance;
        long nowTime = System.currentTimeMillis();
        if (routeKey.equals(lastSavedRouteKey) && (nowTime - lastSavedRouteTime < 10000)) {
            return;
        }

        lastSavedRouteKey = routeKey;
        lastSavedRouteTime = nowTime;

        Date now = new Date();
        String dateStr = new SimpleDateFormat("dd-MM-yyyy", Locale.getDefault()).format(now);
        String timeStr = new SimpleDateFormat("HH:mm", Locale.getDefault()).format(now);

        String userName = user.getDisplayName() != null && !user.getDisplayName().trim().isEmpty() ? user.getDisplayName() : "Eco Explorer";
        String userEmail = user.getEmail() != null ? user.getEmail() : "";

        Map<String, Object> route = new HashMap<>();
        route.put(FirestoreHelper.FIELD_USER_ID, user.getUid());
        route.put(FirestoreHelper.FIELD_NAME, userName);
        route.put(FirestoreHelper.FIELD_EMAIL, userEmail);
        route.put(FirestoreHelper.FIELD_SOURCE, source);
        route.put(FirestoreHelper.FIELD_DESTINATION, destination);
        route.put(FirestoreHelper.FIELD_VEHICLE, vehicle);
        route.put(FirestoreHelper.FIELD_DISTANCE, distance);
        route.put(FirestoreHelper.FIELD_DURATION, duration);
        route.put(FirestoreHelper.FIELD_FUEL, fuel);
        route.put(FirestoreHelper.FIELD_COST, cost);
        route.put(FirestoreHelper.FIELD_EMISSION, emission);
        route.put("co2Emission", emission);
        route.put(FirestoreHelper.FIELD_ECO_SCORE_ROUTE, ecoScore);
        route.put(FirestoreHelper.FIELD_RECOMMENDATION, recommendation);
        route.put(FirestoreHelper.FIELD_DATE, dateStr);
        route.put(FirestoreHelper.FIELD_TIME, timeStr);
        route.put(FirestoreHelper.FIELD_TIMESTAMP, nowTime);

        FirestoreHelper.saveRouteTrip(route, null);
    }

    private void setupFloatingAiAssistant() {
        setupFloatingAiAssistantView();

        if (floatingAiAssistant != null) {
            floatingAiAssistant.setOnAssistantActionListener(new FloatingAIAssistant.OnAssistantActionListener() {
                @Override
                public void onFindGreenRoute() {
                    if (etSource != null && etSource.getText().toString().trim().isEmpty()) {
                        etSource.setText("Current Location");
                    }
                    if (etDestination != null && etDestination.getText().toString().trim().isEmpty()) {
                        etDestination.setText("Eco Park Central");
                    }
                    findGreenRoute();
                }

                @Override
                public void onCarbonCalculator() {
                    Toast.makeText(MainActivity.this, "📊 Carbon Calculator: Finding lowest emission route...", Toast.LENGTH_SHORT).show();
                    findGreenRoute();
                }

                @Override
                public void onEcoTips() {
                    Toast.makeText(MainActivity.this, "💡 Eco Tip: Taking public transit or cycling saves up to 85% CO₂ emissions!", Toast.LENGTH_LONG).show();
                }

                @Override
                public void onVoiceAssistant() {
                    Toast.makeText(MainActivity.this, "🎙️ Green AI Voice Assistant listening...", Toast.LENGTH_SHORT).show();
                }

                @Override
                public void onRouteHistory() {
                    startActivity(new Intent(MainActivity.this, HistoryActivity.class));
                }
            });
        }
    }
}
