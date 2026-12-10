package com.greenroute.app;

import android.app.DatePickerDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.transition.TransitionManager;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.android.material.button.MaterialButton;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.firestore.FirebaseFirestore;
import com.google.firebase.firestore.QueryDocumentSnapshot;
import com.greenroute.app.adapter.TripAdapter;
import com.greenroute.app.model.Trip;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class HistoryActivity extends AppCompatActivity {

    TextView tvHistory;
    FirebaseFirestore db;
    FirebaseAuth mAuth;

    private RecyclerView rvHistory;
    private SwipeRefreshLayout swipeRefreshHistory;
    private EditText etSearchHistory;
    private ProgressBar progressBarHistory;
    private MaterialToolbar toolbarHistory;
    private com.google.android.material.bottomnavigation.BottomNavigationView bottomNavigation;

    // Selection Mode UI
    private LinearLayout layoutSelectionBar;
    private TextView tvSelectionCount;
    private MaterialButton btnSelectAll;
    private MaterialButton btnClearSelection;
    private MaterialButton btnExportSelectedReport;
    private MaterialButton btnCancelSelection;

    private TripAdapter tripAdapter;
    private List<Trip> tripList = new ArrayList<>();

    // Custom Date Range Filters
    private Calendar fromCalendar = Calendar.getInstance();
    private Calendar toCalendar = Calendar.getInstance();
    private boolean fromDateSelected = false;
    private boolean toDateSelected = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_history);

        bottomNavigation = findViewById(R.id.bottomNavigation);
        if (bottomNavigation != null) {
            BottomNavHelper.setupBottomNavigation(this, bottomNavigation, R.id.nav_history);
        }

        tvHistory = findViewById(R.id.tvHistory);
        db = FirebaseFirestore.getInstance();
        mAuth = FirebaseAuth.getInstance();

        toolbarHistory = findViewById(R.id.toolbarHistory);
        if (toolbarHistory != null) {
            toolbarHistory.setNavigationOnClickListener(v -> finish());
            toolbarHistory.inflateMenu(R.menu.menu_history);
            toolbarHistory.setOnMenuItemClickListener(item -> {
                if (item.getItemId() == R.id.action_export) {
                    showExportBottomSheet(false);
                    return true;
                }
                return false;
            });
        }

        etSearchHistory = findViewById(R.id.etSearchHistory);
        swipeRefreshHistory = findViewById(R.id.swipeRefreshHistory);
        rvHistory = findViewById(R.id.rvHistory);
        progressBarHistory = findViewById(R.id.progressBarHistory);

        // Selection Mode Views
        layoutSelectionBar = findViewById(R.id.layoutSelectionBar);
        tvSelectionCount = findViewById(R.id.tvSelectionCount);
        btnSelectAll = findViewById(R.id.btnSelectAll);
        btnClearSelection = findViewById(R.id.btnClearSelection);
        btnExportSelectedReport = findViewById(R.id.btnExportSelectedReport);
        btnCancelSelection = findViewById(R.id.btnCancelSelection);

        rvHistory.setLayoutManager(new LinearLayoutManager(this));
        rvHistory.setHasFixedSize(true);
        rvHistory.setItemViewCacheSize(20);

        tripAdapter = new TripAdapter(tripList, this::openMapForTrip, this::confirmDeleteTrip);
        tripAdapter.setOnSelectionChangedListener(count -> {
            if (tvSelectionCount != null) {
                tvSelectionCount.setText("Selected: " + count + " Trips");
            }
        });
        rvHistory.setAdapter(tripAdapter);

        if (swipeRefreshHistory != null) {
            swipeRefreshHistory.setOnRefreshListener(this::loadHistory);
        }

        if (etSearchHistory != null) {
            etSearchHistory.addTextChangedListener(new TextWatcher() {
                @Override
                public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

                @Override
                public void onTextChanged(CharSequence s, int start, int before, int count) {
                    if (tripAdapter != null) {
                        tripAdapter.filter(s.toString());
                        checkEmptyState();
                    }
                }

                @Override
                public void afterTextChanged(Editable s) {}
            });
        }

        // Selection Bar Button Listeners
        if (btnSelectAll != null) {
            btnSelectAll.setOnClickListener(v -> tripAdapter.selectAll());
        }
        if (btnClearSelection != null) {
            btnClearSelection.setOnClickListener(v -> tripAdapter.clearSelection());
        }
        if (btnCancelSelection != null) {
            btnCancelSelection.setOnClickListener(v -> exitSelectionMode());
        }
        if (btnExportSelectedReport != null) {
            btnExportSelectedReport.setOnClickListener(v -> {
                List<Trip> selected = tripAdapter.getSelectedTrips();
                if (selected == null || selected.isEmpty()) {
                    Toast.makeText(this, "Please select at least one trip to export.", Toast.LENGTH_SHORT).show();
                } else {
                    showTripInsightsBottomSheet(selected);
                }
            });
        }

        loadHistory();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (bottomNavigation != null) {
            BottomNavHelper.updateSelectedItem(bottomNavigation, R.id.nav_history);
        }
    }

    private void enterSelectionMode() {
        if (tripAdapter != null) {
            tripAdapter.setSelectionMode(true);
        }
        if (layoutSelectionBar != null) {
            layoutSelectionBar.setVisibility(View.VISIBLE);
        }
    }

    private void exitSelectionMode() {
        if (tripAdapter != null) {
            tripAdapter.setSelectionMode(false);
        }
        if (layoutSelectionBar != null) {
            layoutSelectionBar.setVisibility(View.GONE);
        }
    }

    private void showExportBottomSheet(boolean isForSelectionOnly) {
        if (tripList == null || tripList.isEmpty()) {
            Toast.makeText(this, "No trips available to export.", Toast.LENGTH_SHORT).show();
            return;
        }

        BottomSheetDialog bottomSheetDialog = new BottomSheetDialog(this);
        View sheetView = getLayoutInflater().inflate(R.layout.layout_export_smart_bottom_sheet, null);

        ViewGroup sheetRoot = sheetView.findViewById(R.id.layoutSheetRoot);
        RadioGroup rgExportType = sheetView.findViewById(R.id.rgExportType);
        RadioButton rbEntireHistory = sheetView.findViewById(R.id.rbEntireHistory);
        RadioButton rbToday = sheetView.findViewById(R.id.rbToday);
        RadioButton rbThisMonth = sheetView.findViewById(R.id.rbThisMonth);
        RadioButton rbCustomDate = sheetView.findViewById(R.id.rbCustomDate);
        RadioButton rbByVehicle = sheetView.findViewById(R.id.rbByVehicle);
        RadioButton rbSelectedTrips = sheetView.findViewById(R.id.rbSelectedTrips);

        LinearLayout layoutVehicleFilter = sheetView.findViewById(R.id.layoutVehicleFilter);
        Spinner spVehicleFilter = sheetView.findViewById(R.id.spVehicleFilter);

        LinearLayout layoutDateFilter = sheetView.findViewById(R.id.layoutDateFilter);
        MaterialButton btnFromDate = sheetView.findViewById(R.id.btnFromDate);
        MaterialButton btnToDate = sheetView.findViewById(R.id.btnToDate);

        LinearLayout layoutFormatSection = sheetView.findViewById(R.id.layoutFormatSection);
        MaterialButton btnExportPdfFormat = sheetView.findViewById(R.id.btnExportPdfFormat);
        MaterialButton btnExportCsvFormat = sheetView.findViewById(R.id.btnExportCsvFormat);

        // Setup Vehicle Spinner Options
        String[] vehicles = {"Car", "Bike", "Bus", "Cycle", "Walk"};
        ArrayAdapter<String> spinnerAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, vehicles);
        if (spVehicleFilter != null) {
            spVehicleFilter.setAdapter(spinnerAdapter);
        }

        // Setup Date Pickers
        if (btnFromDate != null) {
            btnFromDate.setOnClickListener(v -> {
                DatePickerDialog datePicker = new DatePickerDialog(this, (view, year, month, dayOfMonth) -> {
                    fromCalendar.set(year, month, dayOfMonth, 0, 0, 0);
                    fromDateSelected = true;
                    String formatted = new SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(fromCalendar.getTime());
                    btnFromDate.setText("From: " + formatted);
                }, fromCalendar.get(Calendar.YEAR), fromCalendar.get(Calendar.MONTH), fromCalendar.get(Calendar.DAY_OF_MONTH));
                datePicker.show();
            });
        }

        if (btnToDate != null) {
            btnToDate.setOnClickListener(v -> {
                DatePickerDialog datePicker = new DatePickerDialog(this, (view, year, month, dayOfMonth) -> {
                    toCalendar.set(year, month, dayOfMonth, 23, 59, 59);
                    toDateSelected = true;
                    String formatted = new SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(toCalendar.getTime());
                    btnToDate.setText("To: " + formatted);
                }, toCalendar.get(Calendar.YEAR), toCalendar.get(Calendar.MONTH), toCalendar.get(Calendar.DAY_OF_MONTH));
                datePicker.show();
            });
        }

        // Handle Filter Option Changes with Material Motion transition
        if (rgExportType != null) {
            rgExportType.setOnCheckedChangeListener((group, checkedId) -> {
                if (sheetRoot != null) {
                    TransitionManager.beginDelayedTransition(sheetRoot);
                }

                if (checkedId == R.id.rbByVehicle) {
                    if (layoutVehicleFilter != null) layoutVehicleFilter.setVisibility(View.VISIBLE);
                    if (layoutDateFilter != null) layoutDateFilter.setVisibility(View.GONE);
                    if (layoutFormatSection != null) layoutFormatSection.setVisibility(View.VISIBLE);
                } else if (checkedId == R.id.rbCustomDate) {
                    if (layoutVehicleFilter != null) layoutVehicleFilter.setVisibility(View.GONE);
                    if (layoutDateFilter != null) layoutDateFilter.setVisibility(View.VISIBLE);
                    if (layoutFormatSection != null) layoutFormatSection.setVisibility(View.VISIBLE);
                } else if (checkedId == R.id.rbSelectedTrips) {
                    bottomSheetDialog.dismiss();
                    enterSelectionMode();
                } else {
                    if (layoutVehicleFilter != null) layoutVehicleFilter.setVisibility(View.GONE);
                    if (layoutDateFilter != null) layoutDateFilter.setVisibility(View.GONE);
                    if (layoutFormatSection != null) layoutFormatSection.setVisibility(View.VISIBLE);
                }
            });
        }

        // Export Format Buttons -> Show Trip Insights Bottom Sheet First
        if (btnExportPdfFormat != null) {
            btnExportPdfFormat.setOnClickListener(v -> {
                List<Trip> filteredTrips = filterTrips(rgExportType, spVehicleFilter);
                bottomSheetDialog.dismiss();
                showTripInsightsBottomSheet(filteredTrips);
            });
        }

        if (btnExportCsvFormat != null) {
            btnExportCsvFormat.setOnClickListener(v -> {
                List<Trip> filteredTrips = filterTrips(rgExportType, spVehicleFilter);
                bottomSheetDialog.dismiss();
                showTripInsightsBottomSheet(filteredTrips);
            });
        }

        bottomSheetDialog.setContentView(sheetView);
        bottomSheetDialog.show();
    }

    private void showTripInsightsBottomSheet(List<Trip> trips) {
        BottomSheetDialog insightsDialog = new BottomSheetDialog(this);
        View sheetView = getLayoutInflater().inflate(R.layout.layout_trip_insights_bottom_sheet, null);

        TextView tvEmpty = sheetView.findViewById(R.id.tvInsightsEmpty);
        View layoutContent = sheetView.findViewById(R.id.layoutInsightsContent);
        View layoutActions = sheetView.findViewById(R.id.layoutInsightsActions);

        if (trips == null || trips.isEmpty()) {
            if (tvEmpty != null) tvEmpty.setVisibility(View.VISIBLE);
            if (layoutContent != null) layoutContent.setVisibility(View.GONE);
            if (layoutActions != null) layoutActions.setVisibility(View.GONE);

            insightsDialog.setContentView(sheetView);
            insightsDialog.show();
            return;
        }

        if (tvEmpty != null) tvEmpty.setVisibility(View.GONE);
        if (layoutContent != null) layoutContent.setVisibility(View.VISIBLE);
        if (layoutActions != null) layoutActions.setVisibility(View.VISIBLE);

        // Compute Statistics
        double totalDist = 0;
        double totalFuel = 0;
        double totalCost = 0;
        double totalEmission = 0;
        double totalStars = 0;
        long totalDurationMins = 0;

        Map<String, Integer> vehicleCounts = new HashMap<>();
        String earliestDate = null;
        String latestDate = null;

        for (Trip t : trips) {
            totalDist += parseNumber(t.getDistance());
            totalFuel += parseNumber(t.getFuel());
            totalCost += parseNumber(t.getCost());
            totalEmission += t.getEmission();
            totalStars += parseStars(t.getEcoScore());
            totalDurationMins += parseDurationMins(t.getDuration());

            String vehicle = t.getVehicle() != null ? t.getVehicle().trim() : "Car";
            vehicleCounts.put(vehicle, vehicleCounts.getOrDefault(vehicle, 0) + 1);

            String tripDate = t.getDate() != null ? t.getDate().trim() : "";
            if (!tripDate.isEmpty()) {
                if (earliestDate == null || tripDate.compareTo(earliestDate) < 0) earliestDate = tripDate;
                if (latestDate == null || tripDate.compareTo(latestDate) > 0) latestDate = tripDate;
            }
        }

        double co2Saved = totalEmission * 0.25;
        double fuelSaved = totalFuel * 0.25;
        double moneySaved = totalCost * 0.25;
        double avgEcoScore = trips.isEmpty() ? 0 : totalStars / trips.size();

        String mostVehicle = "Car";
        int maxCount = 0;
        for (Map.Entry<String, Integer> entry : vehicleCounts.entrySet()) {
            if (entry.getValue() > maxCount) {
                maxCount = entry.getValue();
                mostVehicle = entry.getKey();
            }
        }

        String dateRangeStr = (earliestDate != null && latestDate != null)
                ? (earliestDate.equals(latestDate) ? earliestDate : earliestDate + " to " + latestDate)
                : "N/A";

        // Bind Top 4 Cards with ValueAnimator smooth count-up
        TextView tvCardCo2Saved = sheetView.findViewById(R.id.tvCardCo2Saved);
        TextView tvCardFuelSaved = sheetView.findViewById(R.id.tvCardFuelSaved);
        TextView tvCardMoneySaved = sheetView.findViewById(R.id.tvCardMoneySaved);
        TextView tvCardAvgEcoScore = sheetView.findViewById(R.id.tvCardAvgEcoScore);

        if (tvCardCo2Saved != null) AnimatorHelper.animateCounter(tvCardCo2Saved, 0f, (float) co2Saved, " kg", null, 600);
        if (tvCardFuelSaved != null) AnimatorHelper.animateCounter(tvCardFuelSaved, 0f, (float) fuelSaved, " L", null, 600);
        if (tvCardMoneySaved != null) AnimatorHelper.animateCounter(tvCardMoneySaved, 0f, (float) moneySaved, null, "₹", 600);
        if (tvCardAvgEcoScore != null) AnimatorHelper.animateScoreCounter(tvCardAvgEcoScore, 0f, (float) avgEcoScore, 600);

        // Bind Detailed Metrics
        TextView tvDetailTripsSelected = sheetView.findViewById(R.id.tvDetailTripsSelected);
        TextView tvDetailTotalDistance = sheetView.findViewById(R.id.tvDetailTotalDistance);
        TextView tvDetailTotalDuration = sheetView.findViewById(R.id.tvDetailTotalDuration);
        TextView tvDetailTotalFuel = sheetView.findViewById(R.id.tvDetailTotalFuel);
        TextView tvDetailTotalCost = sheetView.findViewById(R.id.tvDetailTotalCost);
        TextView tvDetailCo2Saved = sheetView.findViewById(R.id.tvDetailCo2Saved);
        TextView tvDetailMostVehicle = sheetView.findViewById(R.id.tvDetailMostVehicle);
        TextView tvDetailDateRange = sheetView.findViewById(R.id.tvDetailDateRange);

        if (tvDetailTripsSelected != null) tvDetailTripsSelected.setText(String.valueOf(trips.size()));
        if (tvDetailTotalDistance != null) tvDetailTotalDistance.setText(String.format(Locale.getDefault(), "%.2f km", totalDist));
        if (tvDetailTotalDuration != null) tvDetailTotalDuration.setText(formatDuration(totalDurationMins));
        if (tvDetailTotalFuel != null) tvDetailTotalFuel.setText(String.format(Locale.getDefault(), "%.2f L", totalFuel));
        if (tvDetailTotalCost != null) tvDetailTotalCost.setText(String.format(Locale.getDefault(), "₹%.2f", totalCost));
        if (tvDetailCo2Saved != null) tvDetailCo2Saved.setText(String.format(Locale.getDefault(), "%.2f kg", co2Saved));
        if (tvDetailMostVehicle != null) tvDetailMostVehicle.setText(mostVehicle + " (" + maxCount + " trips)");
        if (tvDetailDateRange != null) tvDetailDateRange.setText(dateRangeStr);

        // Bind Actions
        MaterialButton btnPdf = sheetView.findViewById(R.id.btnInsightsExportPdf);
        MaterialButton btnCsv = sheetView.findViewById(R.id.btnInsightsExportCsv);
        MaterialButton btnCancel = sheetView.findViewById(R.id.btnInsightsCancel);

        if (btnPdf != null) {
            btnPdf.setOnClickListener(v -> {
                insightsDialog.dismiss();
                executeExport(trips, "PDF");
            });
        }

        if (btnCsv != null) {
            btnCsv.setOnClickListener(v -> {
                insightsDialog.dismiss();
                executeExport(trips, "CSV");
            });
        }

        if (btnCancel != null) {
            btnCancel.setOnClickListener(v -> insightsDialog.dismiss());
        }

        insightsDialog.setContentView(sheetView);
        insightsDialog.show();
    }

    private List<Trip> filterTrips(RadioGroup rgExportType, Spinner spVehicleFilter) {
        if (tripList == null) return new ArrayList<>();
        int checkedId = rgExportType != null ? rgExportType.getCheckedRadioButtonId() : R.id.rbEntireHistory;

        List<Trip> result = new ArrayList<>();
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd", Locale.getDefault());
        String todayStr = sdf.format(new Date());
        String currentMonthStr = new SimpleDateFormat("yyyy-MM", Locale.getDefault()).format(new Date());

        if (checkedId == R.id.rbEntireHistory) {
            result.addAll(tripList);
        } else if (checkedId == R.id.rbToday) {
            for (Trip t : tripList) {
                if (t.getDate() != null && t.getDate().contains(todayStr)) {
                    result.add(t);
                } else if (t.getTimestamp() > 0) {
                    String tripDate = sdf.format(new Date(t.getTimestamp()));
                    if (todayStr.equals(tripDate)) result.add(t);
                }
            }
        } else if (checkedId == R.id.rbThisMonth) {
            for (Trip t : tripList) {
                if (t.getDate() != null && t.getDate().contains(currentMonthStr)) {
                    result.add(t);
                } else if (t.getTimestamp() > 0) {
                    String tripMonth = new SimpleDateFormat("yyyy-MM", Locale.getDefault()).format(new Date(t.getTimestamp()));
                    if (currentMonthStr.equals(tripMonth)) result.add(t);
                }
            }
        } else if (checkedId == R.id.rbByVehicle) {
            String targetVehicle = spVehicleFilter != null && spVehicleFilter.getSelectedItem() != null ? spVehicleFilter.getSelectedItem().toString() : "Car";
            for (Trip t : tripList) {
                if (t.getVehicle() != null && t.getVehicle().equalsIgnoreCase(targetVehicle)) {
                    result.add(t);
                }
            }
        } else if (checkedId == R.id.rbCustomDate) {
            long fromTime = fromDateSelected ? fromCalendar.getTimeInMillis() : 0;
            long toTime = toDateSelected ? toCalendar.getTimeInMillis() : System.currentTimeMillis();
            for (Trip t : tripList) {
                long time = t.getTimestamp();
                if (time >= fromTime && time <= toTime) {
                    result.add(t);
                }
            }
        } else {
            result.addAll(tripList);
        }

        return result;
    }

    private void executeExport(List<Trip> tripsToExport, String format) {
        String userEmail = mAuth.getCurrentUser() != null ? mAuth.getCurrentUser().getEmail() : "User";
        String userName = mAuth.getCurrentUser() != null && mAuth.getCurrentUser().getDisplayName() != null ? mAuth.getCurrentUser().getDisplayName() : "Valued User";

        Toast.makeText(this, "Exporting " + tripsToExport.size() + " trips as " + format + "...", Toast.LENGTH_SHORT).show();

        if ("PDF".equalsIgnoreCase(format)) {
            ReportExporter.exportPdf(this, tripsToExport, userEmail, userName, new ReportExporter.ExportCallback() {
                @Override
                public void onSuccess(Uri fileUri, String fileName) {
                    runOnUiThread(() -> showExportSuccessBottomSheet(fileUri, fileName, "PDF", tripsToExport.size()));
                }

                @Override
                public void onError(String errorMessage) {
                    runOnUiThread(() -> Toast.makeText(HistoryActivity.this, errorMessage, Toast.LENGTH_LONG).show());
                }
            });
        } else {
            ReportExporter.exportCsv(this, tripsToExport, userEmail, new ReportExporter.ExportCallback() {
                @Override
                public void onSuccess(Uri fileUri, String fileName) {
                    runOnUiThread(() -> showExportSuccessBottomSheet(fileUri, fileName, "CSV", tripsToExport.size()));
                }

                @Override
                public void onError(String errorMessage) {
                    runOnUiThread(() -> Toast.makeText(HistoryActivity.this, errorMessage, Toast.LENGTH_LONG).show());
                }
            });
        }
    }

    private void showExportSuccessBottomSheet(Uri fileUri, String fileName, String format, int tripCount) {
        BottomSheetDialog successDialog = new BottomSheetDialog(this);
        View sheetView = getLayoutInflater().inflate(R.layout.layout_export_success_bottom_sheet, null);

        TextView tvSuccessTripsCount = sheetView.findViewById(R.id.tvSuccessTripsCount);
        TextView tvSuccessFormat = sheetView.findViewById(R.id.tvSuccessFormat);
        TextView tvSuccessFileLocation = sheetView.findViewById(R.id.tvSuccessFileLocation);
        MaterialButton btnShare = sheetView.findViewById(R.id.btnShareExportedFile);
        MaterialButton btnDone = sheetView.findViewById(R.id.btnDoneExport);

        if (tvSuccessTripsCount != null) tvSuccessTripsCount.setText(tripCount + " Trips");
        if (tvSuccessFormat != null) tvSuccessFormat.setText(format);
        if (tvSuccessFileLocation != null) tvSuccessFileLocation.setText("Documents/GreenRoute/" + fileName);

        String mimeType = "PDF".equalsIgnoreCase(format) ? "application/pdf" : "text/csv";

        if (btnShare != null) {
            btnShare.setOnClickListener(v -> {
                successDialog.dismiss();
                ReportExporter.shareReportFile(HistoryActivity.this, fileUri, mimeType);
            });
        }

        if (btnDone != null) {
            btnDone.setOnClickListener(v -> {
                successDialog.dismiss();
                exitSelectionMode();
            });
        }

        successDialog.setContentView(sheetView);
        successDialog.show();
    }

    private long parseDurationMins(String durationStr) {
        if (durationStr == null || durationStr.isEmpty()) return 0;
        try {
            if (durationStr.contains("hrs")) {
                String[] parts = durationStr.split("hrs");
                long hrs = Long.parseLong(parts[0].replaceAll("[^0-9]", ""));
                long mins = 0;
                if (parts.length > 1 && parts[1].contains("mins")) {
                    mins = Long.parseLong(parts[1].replaceAll("[^0-9]", ""));
                }
                return (hrs * 60) + mins;
            } else if (durationStr.contains("mins")) {
                return Long.parseLong(durationStr.replaceAll("[^0-9]", ""));
            }
        } catch (Exception ignored) {}
        return 0;
    }

    private String formatDuration(long totalMins) {
        long hrs = totalMins / 60;
        long mins = totalMins % 60;
        if (hrs > 0) {
            return hrs + " hrs " + mins + " mins";
        } else {
            return mins + " mins";
        }
    }

    private double parseNumber(String str) {
        if (str == null || str.isEmpty()) return 0.0;
        try {
            return Double.parseDouble(str.replaceAll("[^0-9.]", ""));
        } catch (Exception e) {
            return 0.0;
        }
    }

    private int parseStars(String stars) {
        if (stars == null) return 0;
        int count = 0;
        for (int i = 0; i < stars.length(); i++) {
            if (stars.charAt(i) == '★') count++;
        }
        return count;
    }

    private void loadHistory() {
        String userId = FirestoreHelper.getCurrentUid();
        if (userId == null) {
            Log.d("HistoryActivity", "loadHistory: User not logged in");
            if (swipeRefreshHistory != null) swipeRefreshHistory.setRefreshing(false);
            if (tvHistory != null) {
                tvHistory.setVisibility(View.VISIBLE);
                tvHistory.setText("User not logged in");
            }
            if (rvHistory != null) rvHistory.setVisibility(View.GONE);
            return;
        }

        Log.d("HistoryActivity", "loadHistory: Fetching trips for UID=" + userId);

        View layoutLoadingHistory = findViewById(R.id.layoutLoadingHistory);
        if (layoutLoadingHistory != null && (swipeRefreshHistory == null || !swipeRefreshHistory.isRefreshing())) {
            layoutLoadingHistory.setVisibility(View.VISIBLE);
        } else if (progressBarHistory != null && (swipeRefreshHistory == null || !swipeRefreshHistory.isRefreshing())) {
            progressBarHistory.setVisibility(View.VISIBLE);
        }

        FirestoreHelper.getUserTrips(userId, task -> {
            if (layoutLoadingHistory != null) layoutLoadingHistory.setVisibility(View.GONE);
            if (progressBarHistory != null) progressBarHistory.setVisibility(View.GONE);
            if (swipeRefreshHistory != null) swipeRefreshHistory.setRefreshing(false);

            tripList.clear();

            if (task.isSuccessful() && task.getResult() != null && !task.getResult().isEmpty()) {
                Log.d("HistoryActivity", "loadHistory: Retrieved " + task.getResult().size() + " trips");
                for (QueryDocumentSnapshot document : task.getResult()) {
                    if (document == null) continue;
                    String docUserId = parseString(document, FirestoreHelper.FIELD_USER_ID);
                    String docEmail = parseString(document, FirestoreHelper.FIELD_EMAIL);

                    String source = parseString(document, FirestoreHelper.FIELD_SOURCE);
                    String destination = parseString(document, FirestoreHelper.FIELD_DESTINATION);
                    String vehicle = parseString(document, FirestoreHelper.FIELD_VEHICLE);
                    String distance = parseDistance(document);
                    String duration = parseDuration(document);
                    String fuel = parseFuel(document);
                    String cost = parseCost(document);
                    double emission = parseEmission(document);
                    String ecoScore = parseEcoScore(document);
                    String recommendation = parseString(document, FirestoreHelper.FIELD_RECOMMENDATION);
                    String date = parseString(document, FirestoreHelper.FIELD_DATE);
                    String time = parseString(document, FirestoreHelper.FIELD_TIME);
                    long timestamp = parseTimestamp(document);

                    Trip trip = new Trip(
                            document.getId(),
                            docUserId,
                            docEmail,
                            source,
                            destination,
                            vehicle,
                            distance,
                            duration,
                            fuel,
                            cost,
                            emission,
                            ecoScore,
                            recommendation,
                            date,
                            time,
                            timestamp
                    );
                    tripList.add(trip);
                }

                // Sort newest trips first by timestamp descending
                Collections.sort(tripList, (t1, t2) -> Long.compare(t2.getTimestamp(), t1.getTimestamp()));
            } else {
                if (!task.isSuccessful()) {
                    Log.e("HistoryActivity", "loadHistory: Failed to load history", task.getException());
                    View rootView = findViewById(android.R.id.content);
                    if (rootView != null) {
                        ErrorHandler.showErrorSnackbar(rootView, task.getException(), this::loadHistory);
                    }
                } else {
                    Log.d("HistoryActivity", "loadHistory: No trips found for UID=" + userId);
                }
            }

            if (tripAdapter != null) {
                tripAdapter.setTrips(tripList);
                if (etSearchHistory != null && etSearchHistory.getText() != null && !etSearchHistory.getText().toString().isEmpty()) {
                    tripAdapter.filter(etSearchHistory.getText().toString());
                }
            }
            checkEmptyState();
        });
    }

    private String parseString(QueryDocumentSnapshot document, String fieldName) {
        if (document == null || fieldName == null) return "";
        try {
            String val = document.getString(fieldName);
            if (val != null) return val;
        } catch (Exception ignored) {}
        Object raw = document.get(fieldName);
        return raw != null ? raw.toString() : "";
    }

    private String parseDistance(QueryDocumentSnapshot document) {
        if (document == null) return "0.00 km";
        try {
            Double valDouble = document.getDouble(FirestoreHelper.FIELD_DISTANCE);
            if (valDouble != null) {
                double d = valDouble;
                return d > 500 ? String.format(Locale.getDefault(), "%.2f km", d / 1000.0)
                        : String.format(Locale.getDefault(), "%.2f km", d);
            }
        } catch (Exception ignored) {}

        try {
            Long valLong = document.getLong(FirestoreHelper.FIELD_DISTANCE);
            if (valLong != null) {
                double d = valLong.doubleValue();
                return d > 500 ? String.format(Locale.getDefault(), "%.2f km", d / 1000.0)
                        : String.format(Locale.getDefault(), "%.2f km", d);
            }
        } catch (Exception ignored) {}

        try {
            String valStr = document.getString(FirestoreHelper.FIELD_DISTANCE);
            if (valStr != null && !valStr.isEmpty()) return valStr;
        } catch (Exception ignored) {}

        Object raw = document.get(FirestoreHelper.FIELD_DISTANCE);
        return raw != null ? raw.toString() : "0.00 km";
    }

    private String parseDuration(QueryDocumentSnapshot document) {
        if (document == null) return "N/A";
        try {
            Double valDouble = document.getDouble(FirestoreHelper.FIELD_DURATION);
            if (valDouble != null) {
                int totalMins = (int) (valDouble / 60);
                if (totalMins == 0 && valDouble > 0) totalMins = valDouble.intValue();
                int hrs = totalMins / 60;
                int mins = totalMins % 60;
                return hrs > 0 ? hrs + " hrs " + mins + " mins" : mins + " mins";
            }
        } catch (Exception ignored) {}

        try {
            Long valLong = document.getLong(FirestoreHelper.FIELD_DURATION);
            if (valLong != null) {
                int totalMins = (int) (valLong / 60);
                if (totalMins == 0 && valLong > 0) totalMins = valLong.intValue();
                int hrs = totalMins / 60;
                int mins = totalMins % 60;
                return hrs > 0 ? hrs + " hrs " + mins + " mins" : mins + " mins";
            }
        } catch (Exception ignored) {}

        try {
            String valStr = document.getString(FirestoreHelper.FIELD_DURATION);
            if (valStr != null && !valStr.isEmpty()) return valStr;
        } catch (Exception ignored) {}

        Object raw = document.get(FirestoreHelper.FIELD_DURATION);
        return raw != null ? raw.toString() : "N/A";
    }

    private String parseFuel(QueryDocumentSnapshot document) {
        if (document == null) return "0.00 L";
        try {
            Double valDouble = document.getDouble(FirestoreHelper.FIELD_FUEL);
            if (valDouble != null) {
                return String.format(Locale.getDefault(), "%.2f L", valDouble);
            }
        } catch (Exception ignored) {}

        try {
            Long valLong = document.getLong(FirestoreHelper.FIELD_FUEL);
            if (valLong != null) {
                return String.format(Locale.getDefault(), "%.2f L", valLong.doubleValue());
            }
        } catch (Exception ignored) {}

        try {
            String valStr = document.getString(FirestoreHelper.FIELD_FUEL);
            if (valStr != null && !valStr.isEmpty()) return valStr;
        } catch (Exception ignored) {}

        Object raw = document.get(FirestoreHelper.FIELD_FUEL);
        return raw != null ? raw.toString() : "0.00 L";
    }

    private String parseCost(QueryDocumentSnapshot document) {
        if (document == null) return "₹0.00";
        try {
            Double valDouble = document.getDouble(FirestoreHelper.FIELD_COST);
            if (valDouble != null) {
                return String.format(Locale.getDefault(), "₹%.2f", valDouble);
            }
        } catch (Exception ignored) {}

        try {
            Long valLong = document.getLong(FirestoreHelper.FIELD_COST);
            if (valLong != null) {
                return String.format(Locale.getDefault(), "₹%.2f", valLong.doubleValue());
            }
        } catch (Exception ignored) {}

        try {
            String valStr = document.getString(FirestoreHelper.FIELD_COST);
            if (valStr != null && !valStr.isEmpty()) return valStr;
        } catch (Exception ignored) {}

        Object raw = document.get(FirestoreHelper.FIELD_COST);
        return raw != null ? raw.toString() : "₹0.00";
    }

    private double parseEmission(QueryDocumentSnapshot document) {
        if (document == null) return 0.0;
        try {
            Double valDouble = document.getDouble(FirestoreHelper.FIELD_EMISSION);
            if (valDouble != null) return valDouble;
        } catch (Exception ignored) {}

        try {
            Long valLong = document.getLong(FirestoreHelper.FIELD_EMISSION);
            if (valLong != null) return valLong.doubleValue();
        } catch (Exception ignored) {}

        Object raw = document.get(FirestoreHelper.FIELD_EMISSION);
        if (raw != null) {
            try {
                return Double.parseDouble(raw.toString().replaceAll("[^0-9.]", ""));
            } catch (Exception ignored) {}
        }
        return 0.0;
    }

    private String parseEcoScore(QueryDocumentSnapshot document) {
        if (document == null) return "★★★☆☆";
        try {
            Double valDouble = document.getDouble(FirestoreHelper.FIELD_ECO_SCORE_ROUTE);
            if (valDouble != null) {
                int score = valDouble.intValue();
                StringBuilder sb = new StringBuilder();
                for (int i = 0; i < 5; i++) sb.append(i < score ? "★" : "☆");
                return sb.toString();
            }
        } catch (Exception ignored) {}

        try {
            Long valLong = document.getLong(FirestoreHelper.FIELD_ECO_SCORE_ROUTE);
            if (valLong != null) {
                int score = valLong.intValue();
                StringBuilder sb = new StringBuilder();
                for (int i = 0; i < 5; i++) sb.append(i < score ? "★" : "☆");
                return sb.toString();
            }
        } catch (Exception ignored) {}

        try {
            String valStr = document.getString(FirestoreHelper.FIELD_ECO_SCORE_ROUTE);
            if (valStr != null && !valStr.isEmpty()) return valStr;
        } catch (Exception ignored) {}

        Object raw = document.get(FirestoreHelper.FIELD_ECO_SCORE_ROUTE);
        return raw != null ? raw.toString() : "★★★☆☆";
    }

    private long parseTimestamp(QueryDocumentSnapshot document) {
        if (document == null) return 0L;
        try {
            com.google.firebase.Timestamp ts = document.getTimestamp(FirestoreHelper.FIELD_TIMESTAMP);
            if (ts != null) return ts.toDate().getTime();
        } catch (Exception ignored) {}

        try {
            Long valLong = document.getLong(FirestoreHelper.FIELD_TIMESTAMP);
            if (valLong != null) return valLong;
        } catch (Exception ignored) {}

        try {
            Double valDouble = document.getDouble(FirestoreHelper.FIELD_TIMESTAMP);
            if (valDouble != null) return valDouble.longValue();
        } catch (Exception ignored) {}

        return 0L;
    }

    private void checkEmptyState() {
        if (tvHistory == null || rvHistory == null) return;
        if (tripAdapter == null || tripAdapter.getItemCount() == 0) {
            rvHistory.setVisibility(View.GONE);
            tvHistory.setVisibility(View.VISIBLE);
            tvHistory.setText("No travel history yet.");
        } else {
            rvHistory.setVisibility(View.VISIBLE);
            tvHistory.setVisibility(View.GONE);
        }
    }

    private void openMapForTrip(Trip trip) {
        if (trip == null) return;
        Intent intent = new Intent(HistoryActivity.this, MapActivity.class);
        intent.putExtra("source", trip.getSource());
        intent.putExtra("destination", trip.getDestination());
        startActivity(intent);
    }

    private void confirmDeleteTrip(Trip trip, int position) {
        if (trip == null) return;
        new AlertDialog.Builder(this)
                .setTitle("Delete Trip")
                .setMessage("Are you sure you want to delete this trip from history?")
                .setPositiveButton("Delete", (dialog, which) -> deleteTripFromFirestore(trip, position))
                .setNegativeButton("Cancel", null)
                .show();
    }

    private void deleteTripFromFirestore(Trip trip, int position) {
        if (trip == null || trip.getDocumentId() == null) return;

        Log.d("HistoryActivity", "deleteTripFromFirestore: Deleting trip ID=" + trip.getDocumentId());
        FirestoreHelper.deleteRouteTrip(trip.getDocumentId(), task -> {
            View view = findViewById(android.R.id.content);
            if (task.isSuccessful()) {
                if (view != null) {
                    ErrorHandler.showSuccessSnackbar(view, "Trip deleted successfully");
                }
                if (tripAdapter != null) {
                    tripAdapter.removeTripAt(position);
                }
                checkEmptyState();
            } else {
                Log.e("HistoryActivity", "deleteTripFromFirestore: Failed to delete trip ID=" + trip.getDocumentId(), task.getException());
                if (view != null) {
                    ErrorHandler.showErrorSnackbar(view, task.getException(), () -> deleteTripFromFirestore(trip, position));
                }
            }
        });
    }
}