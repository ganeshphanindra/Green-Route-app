package com.greenroute.app;

import android.content.Context;
import android.location.Address;
import android.os.Handler;
import android.os.Looper;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.View;
import android.widget.EditText;
import android.widget.ListPopupWindow;

import com.greenroute.app.adapter.PlaceAutocompleteAdapter;
import com.greenroute.app.api.GeocodeResponse;
import com.greenroute.app.api.OpenRouteServiceApi;
import com.greenroute.app.api.RetrofitClient;
import com.greenroute.app.model.PlaceSuggestion;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class PlaceAutocompleteHelper {

    private static final String TAG = "PlaceAutocomplete";
    private static final String API_KEY = "5b3ce3597851110001cf6248c8e922718e884e9eb8f71b9c7b508f7d";
    private static final long DEBOUNCE_DELAY_MS = 300;

    // Cache last 10 search queries
    private static final Map<String, List<PlaceSuggestion>> SEARCH_CACHE = new LinkedHashMap<String, List<PlaceSuggestion>>(10, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, List<PlaceSuggestion>> eldest) {
            return size() > 10;
        }
    };

    public interface OnPlaceSelectedListener {
        void onPlaceSelected(PlaceSuggestion suggestion);
    }

    public static void attach(Context context, EditText editText, OnPlaceSelectedListener listener) {
        if (context == null || editText == null) return;

        ListPopupWindow popupWindow = new ListPopupWindow(context);
        popupWindow.setAnchorView(editText);
        popupWindow.setModal(false);
        popupWindow.setAnimationStyle(android.R.style.Animation_Dialog);

        List<PlaceSuggestion> suggestionsList = new ArrayList<>();
        PlaceAutocompleteAdapter adapter = new PlaceAutocompleteAdapter(context, suggestionsList);
        popupWindow.setAdapter(adapter);

        Handler handler = new Handler(Looper.getMainLooper());
        final Runnable[] searchRunnable = new Runnable[1];
        final boolean[] isSelectingProgrammatically = {false};

        popupWindow.setOnItemClickListener((parent, view, position, id) -> {
            if (position >= 0 && position < adapter.getCount()) {
                PlaceSuggestion suggestion = adapter.getItem(position);
                if (suggestion != null) {
                    isSelectingProgrammatically[0] = true;
                    editText.setText(suggestion.getName());
                    editText.setSelection(editText.getText().length());
                    isSelectingProgrammatically[0] = false;

                    if (listener != null) {
                        listener.onPlaceSelected(suggestion);
                    }
                }
            }
            popupWindow.dismiss();
        });

        editText.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                if (isSelectingProgrammatically[0]) return;

                if (searchRunnable[0] != null) {
                    handler.removeCallbacks(searchRunnable[0]);
                }

                String query = s != null ? s.toString().trim() : "";
                Log.d(TAG, "User input: " + query);

                if (query.length() < 2) {
                    popupWindow.dismiss();
                    return;
                }

                adapter.setQueryText(query);

                // 1. Check Cache
                if (SEARCH_CACHE.containsKey(query.toLowerCase(Locale.getDefault()))) {
                    List<PlaceSuggestion> cached = SEARCH_CACHE.get(query.toLowerCase(Locale.getDefault()));
                    if (cached != null && !cached.isEmpty()) {
                        Log.d(TAG, "Serving from cache. Suggestions returned: " + cached.size());
                        adapter.setItems(cached);
                        Log.d(TAG, "Dropdown adapter item count: " + adapter.getCount());
                        showPopupSafely(popupWindow, editText);
                        return;
                    }
                }

                // 2. Debounced API Request (300ms)
                searchRunnable[0] = () -> {
                    adapter.setLoading(true);
                    showPopupSafely(popupWindow, editText);

                    OpenRouteServiceApi api = RetrofitClient.getClient().create(OpenRouteServiceApi.class);
                    Call<GeocodeResponse> call = api.geocode(API_KEY, query, 5);
                    Log.d(TAG, "API request URL: " + call.request().url());

                    call.enqueue(new Callback<GeocodeResponse>() {
                        @Override
                        public void onResponse(Call<GeocodeResponse> call, Response<GeocodeResponse> response) {
                            List<PlaceSuggestion> fetchedList = new ArrayList<>();
                            if (response.isSuccessful() && response.body() != null && response.body().features != null) {
                                for (GeocodeResponse.Feature feature : response.body().features) {
                                    if (feature.geometry != null && feature.geometry.coordinates != null && feature.geometry.coordinates.size() >= 2) {
                                        double lng = feature.geometry.coordinates.get(0);
                                        double lat = feature.geometry.coordinates.get(1);

                                        String name = feature.properties != null && feature.properties.name != null ? feature.properties.name : query;
                                        String label = feature.properties != null && feature.properties.label != null ? feature.properties.label : name;

                                        String subtitle = buildSubtitle(feature.properties);
                                        fetchedList.add(new PlaceSuggestion(name, subtitle, label, lat, lng));
                                    }
                                }
                            }

                            if (!fetchedList.isEmpty()) {
                                SEARCH_CACHE.put(query.toLowerCase(Locale.getDefault()), new ArrayList<>(fetchedList));
                                adapter.setItems(fetchedList);
                                showPopupSafely(popupWindow, editText);
                            } else {
                                fetchFallbackSuggestions(context, query, fallbackList -> {
                                    if (!fallbackList.isEmpty()) {
                                        SEARCH_CACHE.put(query.toLowerCase(Locale.getDefault()), new ArrayList<>(fallbackList));
                                        adapter.setItems(fallbackList);
                                    } else {
                                        adapter.setEmptyState(true);
                                    }
                                    showPopupSafely(popupWindow, editText);
                                });
                            }
                        }

                        @Override
                        public void onFailure(Call<GeocodeResponse> call, Throwable t) {
                            Log.e(TAG, "API request failed: " + t.getMessage(), t);
                            fetchFallbackSuggestions(context, query, fallbackList -> {
                                if (!fallbackList.isEmpty()) {
                                    SEARCH_CACHE.put(query.toLowerCase(Locale.getDefault()), new ArrayList<>(fallbackList));
                                    adapter.setItems(fallbackList);
                                } else {
                                    adapter.setEmptyState(true);
                                }
                                showPopupSafely(popupWindow, editText);
                            });
                        }
                    });
                };

                handler.postDelayed(searchRunnable[0], DEBOUNCE_DELAY_MS);
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        editText.setOnFocusChangeListener((v, hasFocus) -> {
            if (!hasFocus) {
                popupWindow.dismiss();
            }
        });
    }

    private static void showPopupSafely(ListPopupWindow popupWindow, View anchorView) {
        try {
            if (anchorView.isAttachedToWindow() && anchorView.getWindowToken() != null) {
                int width = anchorView.getWidth();
                if (width <= 0) width = 600;
                popupWindow.setWidth(width);
                popupWindow.show();
            }
        } catch (Exception ignored) {}
    }

    private static String buildSubtitle(GeocodeResponse.Property props) {
        if (props == null) return "";
        List<String> parts = new ArrayList<>();
        if (props.locality != null && !props.locality.isEmpty()) parts.add(props.locality);
        if (props.region != null && !props.region.isEmpty()) parts.add(props.region);
        if (props.country != null && !props.country.isEmpty()) parts.add(props.country);

        if (!parts.isEmpty()) {
            return String.join(", ", parts);
        }
        return props.label != null ? props.label : "";
    }

    private interface OnSuggestionsFetchedCallback {
        void onFetched(List<PlaceSuggestion> suggestions);
    }

    private static void fetchFallbackSuggestions(Context context, String query, OnSuggestionsFetchedCallback callback) {
        java.util.concurrent.Executors.newSingleThreadExecutor().execute(() -> {
            List<PlaceSuggestion> fetchedList = new ArrayList<>();
            try {
                if (context != null) {
                    android.location.Geocoder geocoder = new android.location.Geocoder(context, Locale.getDefault());
                    List<Address> addresses = geocoder.getFromLocationName(query, 5);
                    if (addresses == null || addresses.isEmpty()) {
                        if (!query.toLowerCase(Locale.getDefault()).contains("india")) {
                            addresses = geocoder.getFromLocationName(query + ", Tamil Nadu, India", 5);
                        }
                    }
                    if (addresses != null) {
                        for (Address addr : addresses) {
                            String name = addr.getFeatureName() != null ? addr.getFeatureName() : query;
                            String subtitle = addr.getLocality() != null ? addr.getLocality() : (addr.getAdminArea() != null ? addr.getAdminArea() : "");
                            String label = addr.getAddressLine(0) != null ? addr.getAddressLine(0) : name;
                            fetchedList.add(new PlaceSuggestion(name, subtitle, label, addr.getLatitude(), addr.getLongitude()));
                        }
                    }
                }
            } catch (Exception e) {
                Log.w(TAG, "Fallback autocomplete geocode error: " + e.getMessage());
            }
            new Handler(Looper.getMainLooper()).post(() -> callback.onFetched(fetchedList));
        });
    }
}
