package com.greenroute.app;

import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.fragment.app.FragmentActivity;

import com.google.android.gms.maps.CameraUpdateFactory;
import com.google.android.gms.maps.GoogleMap;
import com.google.android.gms.maps.OnMapReadyCallback;
import com.google.android.gms.maps.SupportMapFragment;
import com.google.android.gms.maps.model.LatLng;
import com.google.android.gms.maps.model.MarkerOptions;
import com.google.android.gms.maps.model.PolylineOptions;
import com.google.android.material.floatingactionbutton.ExtendedFloatingActionButton;
import com.greenroute.app.api.GeocodeResponse;
import com.greenroute.app.api.OpenRouteServiceApi;
import com.greenroute.app.api.RetrofitClient;

import java.util.List;
import java.util.Locale;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MapActivity extends AppCompatActivity implements OnMapReadyCallback {

    private static final String TAG = "GreenRouteMap";
    private static final String PREFS_NAME = "GreenRouteMapPrefs";
    private static final String KEY_TRAFFIC_ENABLED = "traffic_enabled";

    private GoogleMap mMap;
    private SharedPreferences prefs;

    private TextView tvMapInfo;
    private Button btnNavigate;
    private Button btnBack;
    private ExtendedFloatingActionButton fabTrafficToggle;

    private String source;
    private String destination;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_map);

        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);

        tvMapInfo = findViewById(R.id.tvMapInfo);
        btnNavigate = findViewById(R.id.btnNavigate);
        btnBack = findViewById(R.id.btnBack);
        fabTrafficToggle = findViewById(R.id.fabTrafficToggle);

        source = getIntent().getStringExtra("source");
        destination = getIntent().getStringExtra("destination");

        if (source == null) source = "Chennai";
        if (destination == null) destination = "Vellore";

        SupportMapFragment mapFragment = (SupportMapFragment) getSupportFragmentManager().findFragmentById(R.id.map);
        if (mapFragment != null) {
            mapFragment.getMapAsync(this);
        }

        btnBack.setOnClickListener(v -> finish());

        btnNavigate.setOnClickListener(v -> {
            Uri uri = Uri.parse("https://www.google.com/maps/dir/" + source + "/" + destination);
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            intent.setPackage("com.google.android.apps.maps");
            if (intent.resolveActivity(getPackageManager()) != null) {
                startActivity(intent);
            } else {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            }
        });

        fabTrafficToggle.setOnClickListener(v -> {
            if (mMap == null) return;
            boolean newStatus = !mMap.isTrafficEnabled();
            mMap.setTrafficEnabled(newStatus);
            prefs.edit().putBoolean(KEY_TRAFFIC_ENABLED, newStatus).apply();
            updateTrafficButtonUI(newStatus, true);
        });
    }

    @Override
    public void onMapReady(@NonNull GoogleMap googleMap) {
        mMap = googleMap;
        Log.d(TAG, "Map is ready. Locating " + source + " and " + destination);

        // Enable Traffic Layer automatically based on saved state (default true)
        boolean isTrafficEnabled = prefs.getBoolean(KEY_TRAFFIC_ENABLED, true);
        mMap.setTrafficEnabled(isTrafficEnabled);
        updateTrafficButtonUI(isTrafficEnabled, false);

        // Dark Mode Map Styling
        if (com.greenroute.app.auth.ThemeManager.isNightMode(this)) {
            try {
                googleMap.setMapStyle(
                        com.google.android.gms.maps.model.MapStyleOptions.loadRawResourceStyle(this, R.raw.map_dark_style)
                );
            } catch (Exception e) {
                Log.e(TAG, "Can't apply dark map style: ", e);
            }
        }

        OpenRouteServiceApi api = RetrofitClient.getClient().create(OpenRouteServiceApi.class);
        String apiKey = Constants.API_KEY;

        MaterialLoadingHelper.showLoading(this, "Calculating Green Route...");

        double sourceLat = getIntent().getDoubleExtra("source_lat", Double.NaN);
        double sourceLon = getIntent().getDoubleExtra("source_lon", Double.NaN);

        RouteRepository.RouteCallback routeCallback = new RouteRepository.RouteCallback() {
            @Override
            public void onSuccess(RouteRepository.RouteResult result) {
                MaterialLoadingHelper.dismissLoading();
                runOnUiThread(() -> {
                    if (mMap == null) return;
                    mMap.clear();

                    LatLng sourceLatLng = new LatLng(result.startLat, result.startLon);
                    LatLng destLatLng = new LatLng(result.endLat, result.endLon);

                    mMap.addMarker(new MarkerOptions().position(sourceLatLng).title("Source: " + source));
                    mMap.addMarker(new MarkerOptions().position(destLatLng).title("Destination: " + destination));

                    if (result.polylinePoints != null && !result.polylinePoints.isEmpty()) {
                        mMap.addPolyline(new PolylineOptions()
                                .addAll(result.polylinePoints)
                                .width(10)
                                .color(Color.parseColor("#10B981")));

                        try {
                            com.google.android.gms.maps.model.LatLngBounds.Builder builder = new com.google.android.gms.maps.model.LatLngBounds.Builder();
                            for (LatLng pt : result.polylinePoints) {
                                builder.include(pt);
                            }
                            mMap.animateCamera(CameraUpdateFactory.newLatLngBounds(builder.build(), 100));
                        } catch (Exception e) {
                            mMap.moveCamera(CameraUpdateFactory.newLatLngZoom(sourceLatLng, 12f));
                        }
                    } else {
                        mMap.moveCamera(CameraUpdateFactory.newLatLngZoom(sourceLatLng, 12f));
                    }

                    double distanceKm = result.distanceKm;
                    double durationMins = result.durationMinutes;
                    double co2Saved = distanceKm * 0.12;
                    double fuelSaved = distanceKm * 0.05;
                    double moneySaved = fuelSaved * 96.0;

                    tvMapInfo.setText(
                            "📍 Source : " + source +
                            "\n📍 Destination : " + destination +
                            "\n📏 Route Distance : " + result.distanceText +
                            "\n⏱️ Duration : " + result.durationText +
                            "\n🍃 CO₂ Saved : " + String.format(Locale.getDefault(), "%.1f kg", co2Saved) +
                            "\n⛽ Fuel Saved : " + String.format(Locale.getDefault(), "%.2f L", fuelSaved) +
                            "\n💰 Money Saved : " + String.format(Locale.getDefault(), "₹%.0f", moneySaved)
                    );
                });
            }

            @Override
            public void onError(String errorMessage) {
                MaterialLoadingHelper.dismissLoading();
                Toast.makeText(MapActivity.this, errorMessage, Toast.LENGTH_LONG).show();
            }
        };

        if (!Double.isNaN(sourceLat) && !Double.isNaN(sourceLon)) {
            LatLng srcLatLng = new LatLng(sourceLat, sourceLon);
            RouteRepository.calculateRoute(this, srcLatLng, destination, source, destination, "Car", routeCallback);
        } else {
            RouteRepository.calculateRoute(this, source, destination, "Car", routeCallback);
        }
    }

    private void updateTrafficButtonUI(boolean isEnabled, boolean animate) {
        if (isEnabled) {
            fabTrafficToggle.setText("Traffic ON");
            fabTrafficToggle.setAlpha(1.0f);
        } else {
            fabTrafficToggle.setText("Traffic OFF");
            fabTrafficToggle.setAlpha(0.7f);
        }

        if (animate) {
            fabTrafficToggle.animate()
                    .scaleX(0.88f)
                    .scaleY(0.88f)
                    .setDuration(100)
                    .setInterpolator(new AccelerateDecelerateInterpolator())
                    .withEndAction(() -> fabTrafficToggle.animate()
                            .scaleX(1.0f)
                            .scaleY(1.0f)
                            .setDuration(150)
                            .setInterpolator(new AccelerateDecelerateInterpolator())
                            .start())
                    .start();
        }
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double earthRadius = 6371;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return earthRadius * c;
    }
}
