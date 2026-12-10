package com.greenroute.app;

import android.content.Context;
import android.location.Address;
import android.location.Geocoder;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import com.google.android.gms.maps.model.LatLng;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class RouteRepository {

    private static final String TAG = "GREENROUTE_ROUTE_DEBUG";
    private static final ExecutorService executor = Executors.newFixedThreadPool(4);
    private static final Handler mainHandler = new Handler(Looper.getMainLooper());

    // High-precision Landmark Dictionary matching Web routeCalculator.ts LANDMARK_DICT
    private static final Map<String, LatLng> LANDMARK_DICTIONARY = new HashMap<>();

    static {
        // Educational Institutions & Campuses
        LANDMARK_DICTIONARY.put("saveetha school of engineering", new LatLng(13.0278, 80.0173));
        LANDMARK_DICTIONARY.put("saveetha engineering college", new LatLng(13.0278, 80.0173));
        LANDMARK_DICTIONARY.put("saveetha college of engineering", new LatLng(13.0278, 80.0173));
        LANDMARK_DICTIONARY.put("saveetha university", new LatLng(13.0278, 80.0173));
        LANDMARK_DICTIONARY.put("saveetha campus", new LatLng(13.0278, 80.0173));
        LANDMARK_DICTIONARY.put("saveetha tandalam", new LatLng(13.0278, 80.0173));
        LANDMARK_DICTIONARY.put("saveetha thandalam", new LatLng(13.0278, 80.0173));
        LANDMARK_DICTIONARY.put("sse", new LatLng(13.0278, 80.0173));
        LANDMARK_DICTIONARY.put("saveetha dental college", new LatLng(13.0470, 80.1417));
        LANDMARK_DICTIONARY.put("saveetha hospital", new LatLng(13.0470, 80.1417));

        // Cities, Towns & Areas matching Web routeCalculator.ts
        LANDMARK_DICTIONARY.put("poonamallee", new LatLng(13.0487, 80.1209));
        LANDMARK_DICTIONARY.put("poonamalle", new LatLng(13.0487, 80.1209));
        LANDMARK_DICTIONARY.put("poonamallee bus terminus", new LatLng(13.0487, 80.1209));
        LANDMARK_DICTIONARY.put("chennai", new LatLng(13.0827, 80.2707));
        LANDMARK_DICTIONARY.put("chennai central", new LatLng(13.0818, 80.2777));
        LANDMARK_DICTIONARY.put("chennai airport", new LatLng(12.9941, 80.1709));
        LANDMARK_DICTIONARY.put("egmore", new LatLng(13.0732, 80.2609));
        LANDMARK_DICTIONARY.put("vellore", new LatLng(12.9165, 79.1325));
        LANDMARK_DICTIONARY.put("vit vellore", new LatLng(12.9692, 79.1559));
        LANDMARK_DICTIONARY.put("bangalore", new LatLng(12.9716, 77.5946));
        LANDMARK_DICTIONARY.put("bengaluru", new LatLng(12.9716, 77.5946));
        LANDMARK_DICTIONARY.put("kanchipuram", new LatLng(12.8342, 79.7036));
        LANDMARK_DICTIONARY.put("porur", new LatLng(13.0382, 80.1565));
        LANDMARK_DICTIONARY.put("sriperumbudur", new LatLng(12.9691, 79.9431));
        LANDMARK_DICTIONARY.put("tambaram", new LatLng(12.9249, 80.1000));
        LANDMARK_DICTIONARY.put("koyambedu", new LatLng(13.0694, 80.1948));
        LANDMARK_DICTIONARY.put("koyambedu metro", new LatLng(13.0694, 80.1948));
        LANDMARK_DICTIONARY.put("koyambedu bus terminus", new LatLng(13.0694, 80.1948));
        LANDMARK_DICTIONARY.put("cmbt", new LatLng(13.0694, 80.1948));
        LANDMARK_DICTIONARY.put("guindy", new LatLng(13.0067, 80.2206));
        LANDMARK_DICTIONARY.put("hyderabad", new LatLng(17.3850, 78.4867));
        LANDMARK_DICTIONARY.put("mumbai", new LatLng(19.0760, 72.8777));
        LANDMARK_DICTIONARY.put("delhi", new LatLng(28.6139, 77.2090));
        LANDMARK_DICTIONARY.put("coimbatore", new LatLng(11.0168, 76.9558));
        LANDMARK_DICTIONARY.put("madurai", new LatLng(9.9252, 78.1198));
        LANDMARK_DICTIONARY.put("tirupati", new LatLng(13.6288, 79.4192));
        LANDMARK_DICTIONARY.put("puducherry", new LatLng(11.9416, 79.8083));
        LANDMARK_DICTIONARY.put("pondicherry", new LatLng(11.9416, 79.8083));
        LANDMARK_DICTIONARY.put("chirala", new LatLng(15.8246, 80.3522));
        LANDMARK_DICTIONARY.put("parchur", new LatLng(15.9614, 80.2646));
        LANDMARK_DICTIONARY.put("bapatla", new LatLng(15.9042, 80.4674));
        LANDMARK_DICTIONARY.put("guntur", new LatLng(16.3067, 80.4365));
        LANDMARK_DICTIONARY.put("vijayawada", new LatLng(16.5062, 80.6480));
        LANDMARK_DICTIONARY.put("ongole", new LatLng(15.5057, 80.0499));
        LANDMARK_DICTIONARY.put("nellore", new LatLng(14.4426, 79.9865));
    }

    public static class RouteResult {
        public final double distanceMeters;
        public final double distanceKm;
        public final double durationSeconds;
        public final int durationMinutes;
        public final String distanceText;
        public final String durationText;
        public final List<LatLng> polylinePoints;
        public final double startLat;
        public final double startLon;
        public final double endLat;
        public final double endLon;
        public final String sourceName;
        public final String destinationName;

        public RouteResult(double distanceMeters, double durationSeconds, List<LatLng> polylinePoints,
                           double startLat, double startLon, double endLat, double endLon,
                           String sourceName, String destinationName) {
            this.distanceMeters = distanceMeters;
            this.distanceKm = (double) Math.round((distanceMeters / 1000.0) * 100.0) / 100.0;
            this.durationSeconds = durationSeconds;
            this.distanceText = String.format(Locale.US, "%.2f km", this.distanceKm);

            if (durationSeconds <= 0) {
                this.durationMinutes = 0;
                this.durationText = "Time unavailable";
            } else {
                long totalMinutes = Math.round(durationSeconds / 60.0);
                this.durationMinutes = (int) Math.max(1, totalMinutes);

                if (totalMinutes < 60) {
                    this.durationText = String.format(Locale.US, "%d mins", this.durationMinutes);
                } else {
                    long hours = totalMinutes / 60;
                    long mins = totalMinutes % 60;
                    String hrUnit = (hours == 1) ? "1 hr" : String.format(Locale.US, "%d hrs", hours);
                    if (mins > 0) {
                        this.durationText = String.format(Locale.US, "%s %d mins", hrUnit, mins);
                    } else {
                        this.durationText = hrUnit;
                    }
                }
            }

            Log.d(TAG, "SOURCE TEXT: " + sourceName);
            Log.d(TAG, "DESTINATION TEXT: " + destinationName);
            Log.d(TAG, "SOURCE LAT: " + startLat);
            Log.d(TAG, "SOURCE LNG: " + startLon);
            Log.d(TAG, "DESTINATION LAT: " + endLat);
            Log.d(TAG, "DESTINATION LNG: " + endLon);
            Log.d(TAG, "ROUTING API: OSRM Real Road Engine (router.project-osrm.org)");
            Log.d(TAG, "RAW ROUTE DISTANCE: " + distanceMeters + " meters");
            Log.d(TAG, "RAW ROUTE DURATION: " + durationSeconds + " seconds");
            Log.d(TAG, "FINAL DISTANCE: " + this.distanceKm + " km");
            Log.d(TAG, "FINAL TRAVEL TIME: " + this.durationMinutes + " minutes (" + this.durationText + ")");

            this.polylinePoints = polylinePoints;
            this.startLat = startLat;
            this.startLon = startLon;
            this.endLat = endLat;
            this.endLon = endLon;
            this.sourceName = sourceName;
            this.destinationName = destinationName;
        }

        public RouteResult(double distanceMeters, int durationMinutes, List<LatLng> polylinePoints,
                           double startLat, double startLon, double endLat, double endLon,
                           String sourceName, String destinationName) {
            this(distanceMeters, (double) durationMinutes * 60.0, polylinePoints,
                 startLat, startLon, endLat, endLon, sourceName, destinationName);
        }
    }

    public interface RouteCallback {
        void onSuccess(RouteResult result);
        void onError(String errorMessage);
    }

    public interface GeocodeCallback {
        void onSuccess(double lat, double lon, String resolvedName);
        void onError(String errorMessage);
    }

    /**
     * Resolve a single location string to LatLng
     */
    public static void geocodeLocation(Context context, String query, GeocodeCallback callback) {
        if (query == null || query.trim().isEmpty()) {
            callback.onError("Location query is empty");
            return;
        }

        executor.execute(() -> {
            LatLng result = resolveLocationSync(context, query.trim());
            mainHandler.post(() -> {
                if (result != null) {
                    Log.d(TAG, "Geocoded '" + query + "' -> Lat: " + result.latitude + ", Lon: " + result.longitude);
                    callback.onSuccess(result.latitude, result.longitude, query);
                } else {
                    Log.e(TAG, "Failed to geocode location: " + query);
                    callback.onError("Unable to find this location. Please check the location name and try again.");
                }
            });
        });
    }

    /**
     * Calculate route when source LatLng is already known (e.g. Current GPS Location)
     */
    public static void calculateRoute(Context context, LatLng src, String destinationStr, String sourceName, String destinationName, String vehicle, RouteCallback callback) {
        if (src == null) {
            callback.onError("Starting coordinates are invalid.");
            return;
        }
        if (destinationStr == null || destinationStr.trim().isEmpty()) {
            callback.onError("Please enter or select your destination.");
            return;
        }

        executor.execute(() -> {
            LatLng dest = resolveLocationSync(context, destinationStr.trim());
            if (dest == null) {
                mainHandler.post(() -> callback.onError("Unable to calculate route. Please check the locations and try again."));
                return;
            }

            Log.d(TAG, "SOURCE LAT: " + src.latitude + " | SOURCE LNG: " + src.longitude);
            Log.d(TAG, "DESTINATION LAT: " + dest.latitude + " | DESTINATION LNG: " + dest.longitude);

            if (Math.abs(src.latitude - dest.latitude) < 0.0001 && Math.abs(src.longitude - dest.longitude) < 0.0001) {
                mainHandler.post(() -> callback.onError("Starting point and destination resolve to the same location."));
                return;
            }

            RouteResult route = fetchRoute(src, dest, vehicle, sourceName, destinationName);

            mainHandler.post(() -> {
                if (route != null) {
                    callback.onSuccess(route);
                } else {
                    Log.e(TAG, "Routing calculation failed for " + sourceName + " -> " + destinationStr);
                    callback.onError("Unable to calculate route. Please check the locations and try again.");
                }
            });
        });
    }

    /**
     * Calculate route between source and destination strings
     */
    public static void calculateRoute(Context context, String sourceStr, String destinationStr, String vehicle, RouteCallback callback) {
        if (sourceStr == null || sourceStr.trim().isEmpty()) {
            callback.onError("Please enter or select your starting location.");
            return;
        }
        if (destinationStr == null || destinationStr.trim().isEmpty()) {
            callback.onError("Please enter or select your destination.");
            return;
        }

        if (sourceStr.trim().equalsIgnoreCase(destinationStr.trim())) {
            callback.onError("Starting point and destination cannot be the same.");
            return;
        }

        executor.execute(() -> {
            LatLng src = resolveLocationSync(context, sourceStr.trim());
            if (src == null) {
                mainHandler.post(() -> callback.onError("Unable to calculate route. Please check the locations and try again."));
                return;
            }

            LatLng dest = resolveLocationSync(context, destinationStr.trim());
            if (dest == null) {
                mainHandler.post(() -> callback.onError("Unable to calculate route. Please check the locations and try again."));
                return;
            }

            Log.d(TAG, "SOURCE LAT: " + src.latitude + " | SOURCE LNG: " + src.longitude);
            Log.d(TAG, "DESTINATION LAT: " + dest.latitude + " | DESTINATION LNG: " + dest.longitude);

            if (Math.abs(src.latitude - dest.latitude) < 0.0001 && Math.abs(src.longitude - dest.longitude) < 0.0001) {
                mainHandler.post(() -> callback.onError("Starting point and destination resolve to the same location."));
                return;
            }

            RouteResult route = fetchRoute(src, dest, vehicle, sourceStr, destinationStr);

            mainHandler.post(() -> {
                if (route != null) {
                    callback.onSuccess(route);
                } else {
                    Log.e(TAG, "Routing calculation failed for " + sourceStr + " -> " + destinationStr);
                    callback.onError("Unable to calculate route. Please check the locations and try again.");
                }
            });
        });
    }

    /**
     * Synchronous Location Geocoding matching Web routeCalculator.ts geocodeLocationAsync:
     * 1. Landmark Dictionary check
     * 2. Nominatim Geocoding API with original query
     * 3. Nominatim Geocoding API with ", India" context
     * 4. Android Geocoder network fallback
     */
    public static LatLng resolveLocationSync(Context context, String query) {
        if (query == null || query.trim().isEmpty()) return null;

        String cleanQuery = query.toLowerCase(Locale.getDefault())
                .replaceAll("[^a-z0-9\\s]", "")
                .replaceAll("\\s+", " ")
                .trim();

        // 1. Check Landmark Dictionary for exact / token match (matching Web)
        for (Map.Entry<String, LatLng> entry : LANDMARK_DICTIONARY.entrySet()) {
            String landmark = entry.getKey();
            if (cleanQuery.equals(landmark) || (landmark.length() >= 4 && (cleanQuery.startsWith(landmark) || cleanQuery.contains(landmark)))) {
                Log.d(TAG, "Landmark Dictionary hit for '" + query + "' -> " + landmark + " (" + entry.getValue().latitude + ", " + entry.getValue().longitude + ")");
                return entry.getValue();
            }
        }

        // 2. Try Nominatim Geocoding API with original query (matching Web)
        LatLng coords = tryNominatimApi(query);
        if (coords != null) return coords;

        // 3. Try Nominatim API with ", India" context if not specified (matching Web)
        if (!cleanQuery.contains("india")) {
            coords = tryNominatimApi(query + ", India");
            if (coords != null) return coords;
        }

        // 4. Try Android Geocoder fallback
        coords = tryAndroidGeocoder(context, query);
        if (coords != null) return coords;

        // 5. Try ORS Geocoding API fallback
        coords = tryOrsGeocoding(query);
        if (coords != null) return coords;

        Log.e(TAG, "All geocoding attempts failed for location: '" + query + "'");
        return null;
    }

    private static LatLng tryNominatimApi(String searchStr) {
        HttpURLConnection conn = null;
        try {
            String encoded = URLEncoder.encode(searchStr, "UTF-8");
            URL url = new URL("https://nominatim.openstreetmap.org/search?q=" + encoded + "&format=json&limit=1");
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestProperty("User-Agent", "GreenRouteApp/1.0");
            conn.setConnectTimeout(6000);
            conn.setReadTimeout(6000);

            if (conn.getResponseCode() == 200) {
                BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line);
                }
                reader.close();

                JSONArray jsonArr = new JSONArray(sb.toString());
                if (jsonArr.length() > 0) {
                    JSONObject obj = jsonArr.getJSONObject(0);
                    double lat = obj.getDouble("lat");
                    double lon = obj.getDouble("lon");
                    Log.d(TAG, "Nominatim result for '" + searchStr + "' -> Lat: " + lat + ", Lon: " + lon);
                    return new LatLng(lat, lon);
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Nominatim API error for '" + searchStr + "': " + e.getMessage());
        } finally {
            if (conn != null) conn.disconnect();
        }
        return null;
    }

    private static LatLng tryAndroidGeocoder(Context context, String searchStr) {
        if (context == null) return null;
        try {
            Geocoder geocoder = new Geocoder(context, Locale.getDefault());
            List<Address> addresses = geocoder.getFromLocationName(searchStr, 5);
            if (addresses != null && !addresses.isEmpty()) {
                for (Address addr : addresses) {
                    if (addr.hasLatitude() && addr.hasLongitude()) {
                        Log.d(TAG, "Android Geocoder result for '" + searchStr + "' -> Lat: " + addr.getLatitude() + ", Lon: " + addr.getLongitude());
                        return new LatLng(addr.getLatitude(), addr.getLongitude());
                    }
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Android Geocoder error for '" + searchStr + "': " + e.getMessage());
        }
        return null;
    }

    private static LatLng tryOrsGeocoding(String searchStr) {
        HttpURLConnection conn = null;
        try {
            String encoded = URLEncoder.encode(searchStr, "UTF-8");
            String urlStr = "https://api.openrouteservice.org/geocode/search?text=" + encoded + "&size=1";
            URL url = new URL(urlStr);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestProperty("User-Agent", "GreenRouteApp/1.0");
            if (Constants.API_KEY != null && !Constants.API_KEY.isEmpty()) {
                conn.setRequestProperty("Authorization", Constants.API_KEY);
            }
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(5000);

            if (conn.getResponseCode() == 200) {
                BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line);
                }
                reader.close();

                JSONObject responseJson = new JSONObject(sb.toString());
                JSONArray features = responseJson.optJSONArray("features");
                if (features != null && features.length() > 0) {
                    JSONObject featureObj = features.getJSONObject(0);
                    JSONObject geometry = featureObj.getJSONObject("geometry");
                    JSONArray coordinates = geometry.getJSONArray("coordinates");
                    double lon = coordinates.getDouble(0);
                    double lat = coordinates.getDouble(1);

                    Log.d(TAG, "ORS Geocode result for '" + searchStr + "': (" + lat + ", " + lon + ")");
                    return new LatLng(lat, lon);
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "ORS Geocoding error for '" + searchStr + "': " + e.getMessage());
        } finally {
            if (conn != null) conn.disconnect();
        }
        return null;
    }

    /**
     * Routing Engine Priority matching Web calculateGreenRouteAsync:
     * 1. OSRM API FIRST
     * 2. ORS V2 API SECOND
     * Returns null if live routing services fail (NO FAKE / MOCK FALLBACK DATA)
     */
    private static RouteResult fetchRoute(LatLng src, LatLng dest, String vehicle, String sourceStr, String destinationStr) {
        // 1. Try OSRM primary routing API FIRST (matching Web routeCalculator.ts)
        Log.d(TAG, "Executing OSRM Routing Engine for " + sourceStr + " -> " + destinationStr + " (" + vehicle + ")");
        RouteResult osrmResult = fetchOSRMRoute(src, dest, vehicle, sourceStr, destinationStr);
        if (osrmResult != null && osrmResult.distanceMeters > 0) {
            return osrmResult;
        }

        // 2. Try ORS routing API SECOND (matching Web routeCalculator.ts)
        Log.d(TAG, "Executing ORS Routing Engine for " + sourceStr + " -> " + destinationStr + " (" + vehicle + ")");
        RouteResult orsResult = fetchORSRoute(src, dest, vehicle, sourceStr, destinationStr);
        if (orsResult != null && orsResult.distanceMeters > 0) {
            return orsResult;
        }

        Log.e(TAG, "All live routing APIs failed for " + sourceStr + " -> " + destinationStr + ". Returning null.");
        return null;
    }

    private static RouteResult fetchOSRMRoute(LatLng src, LatLng dest, String vehicle, String sourceStr, String destinationStr) {
        String profile;
        String vLower = vehicle != null ? vehicle.trim().toLowerCase(Locale.US) : "car";
        if ("walk".equals(vLower) || "walking".equals(vLower)) {
            profile = "foot";
        } else if ("cycle".equals(vLower) || "bicycle".equals(vLower)) {
            profile = "bike";
        } else { // Car, Bike (motorcycle), Bus
            profile = "driving";
        }

        HttpURLConnection conn = null;
        try {
            String urlStr = String.format(Locale.US,
                    "https://router.project-osrm.org/route/v1/%s/%.6f,%.6f;%.6f,%.6f?overview=full&geometries=geojson",
                    profile, src.longitude, src.latitude, dest.longitude, dest.latitude);

            Log.d(TAG, "OSRM Request: " + urlStr);

            URL url = new URL(urlStr);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestProperty("User-Agent", "GreenRouteApp/1.0");
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);

            if (conn.getResponseCode() == 200) {
                BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line);
                }
                reader.close();

                JSONObject responseJson = new JSONObject(sb.toString());
                if ("Ok".equalsIgnoreCase(responseJson.optString("code"))) {
                    JSONArray routes = responseJson.optJSONArray("routes");
                    if (routes != null && routes.length() > 0) {
                        JSONObject routeObj = routes.getJSONObject(0);
                        double distanceMeters = routeObj.optDouble("distance", -1.0);
                        double durationSeconds = routeObj.optDouble("duration", -1.0);

                        if (distanceMeters <= 0) return null;

                        List<LatLng> polyline = new ArrayList<>();
                        if (routeObj.has("geometry")) {
                            JSONObject geometry = routeObj.getJSONObject("geometry");
                            JSONArray coordinates = geometry.getJSONArray("coordinates");
                            for (int i = 0; i < coordinates.length(); i++) {
                                JSONArray point = coordinates.getJSONArray(i);
                                double lon = point.getDouble(0);
                                double lat = point.getDouble(1);
                                polyline.add(new LatLng(lat, lon));
                            }
                        }
                        if (polyline.isEmpty()) {
                            polyline.add(src);
                            polyline.add(dest);
                        }

                        Log.d(TAG, "OSRM Route Success: Distance=" + distanceMeters + " m, Duration=" + durationSeconds + " s");
                        return new RouteResult(distanceMeters, durationSeconds, polyline,
                                src.latitude, src.longitude, dest.latitude, dest.longitude,
                                sourceStr, destinationStr);
                    }
                }
            } else {
                Log.e(TAG, "OSRM HTTP error status: " + conn.getResponseCode());
            }
        } catch (Exception e) {
            Log.e(TAG, "OSRM route fetch failed: " + e.getMessage(), e);
        } finally {
            if (conn != null) conn.disconnect();
        }

        return null;
    }

    private static RouteResult fetchORSRoute(LatLng src, LatLng dest, String vehicle, String sourceStr, String destinationStr) {
        String profile;
        String vLower = vehicle != null ? vehicle.trim().toLowerCase(Locale.US) : "car";
        if ("walk".equals(vLower) || "walking".equals(vLower)) {
            profile = "foot-walking";
        } else if ("cycle".equals(vLower) || "bicycle".equals(vLower)) {
            profile = "cycling-regular";
        } else { // Car, Bike (motorcycle), Bus
            profile = "driving-car";
        }

        HttpURLConnection conn = null;
        try {
            String urlStr = String.format(Locale.US,
                    "https://api.openrouteservice.org/v2/directions/%s?start=%.6f,%.6f&end=%.6f,%.6f",
                    profile, src.longitude, src.latitude, dest.longitude, dest.latitude);

            Log.d(TAG, "ORS Request: " + urlStr);

            URL url = new URL(urlStr);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestProperty("User-Agent", "GreenRouteApp/1.0");
            if (Constants.API_KEY != null && !Constants.API_KEY.isEmpty()) {
                conn.setRequestProperty("Authorization", Constants.API_KEY);
            }
            conn.setConnectTimeout(6000);
            conn.setReadTimeout(6000);

            if (conn.getResponseCode() == 200) {
                BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line);
                }
                reader.close();

                JSONObject responseJson = new JSONObject(sb.toString());
                JSONArray features = responseJson.optJSONArray("features");
                if (features != null && features.length() > 0) {
                    JSONObject featureObj = features.getJSONObject(0);
                    JSONObject properties = featureObj.getJSONObject("properties");
                    JSONObject summary = properties.getJSONObject("summary");
                    double distanceMeters = summary.optDouble("distance", -1.0);
                    double durationSeconds = summary.optDouble("duration", -1.0);

                    if (distanceMeters <= 0) return null;

                    List<LatLng> polyline = new ArrayList<>();
                    if (featureObj.has("geometry")) {
                        JSONObject geometry = featureObj.getJSONObject("geometry");
                        JSONArray coordinates = geometry.getJSONArray("coordinates");
                        for (int i = 0; i < coordinates.length(); i++) {
                            JSONArray point = coordinates.getJSONArray(i);
                            double lon = point.getDouble(0);
                            double lat = point.getDouble(1);
                            polyline.add(new LatLng(lat, lon));
                        }
                    }

                    Log.d(TAG, "ORS Route Success: Distance=" + distanceMeters + " m, Duration=" + durationSeconds + " s");
                    return new RouteResult(distanceMeters, durationSeconds, polyline,
                            src.latitude, src.longitude, dest.latitude, dest.longitude,
                            sourceStr, destinationStr);
                }
            } else {
                Log.w(TAG, "ORS HTTP status code: " + conn.getResponseCode());
            }
        } catch (Exception e) {
            Log.w(TAG, "ORS route fetch exception: " + e.getMessage());
        } finally {
            if (conn != null) conn.disconnect();
        }

        return null;
    }
}
