package com.greenroute.app;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.github.mikephil.charting.charts.BarChart;
import com.github.mikephil.charting.charts.LineChart;
import com.github.mikephil.charting.charts.PieChart;
import com.github.mikephil.charting.charts.RadarChart;
import com.github.mikephil.charting.components.Legend;
import com.github.mikephil.charting.components.XAxis;
import com.github.mikephil.charting.components.YAxis;
import com.github.mikephil.charting.data.BarData;
import com.github.mikephil.charting.data.BarDataSet;
import com.github.mikephil.charting.data.BarEntry;
import com.github.mikephil.charting.data.Entry;
import com.github.mikephil.charting.data.LineData;
import com.github.mikephil.charting.data.LineDataSet;
import com.github.mikephil.charting.data.PieData;
import com.github.mikephil.charting.data.PieDataSet;
import com.github.mikephil.charting.data.PieEntry;
import com.github.mikephil.charting.data.RadarData;
import com.github.mikephil.charting.data.RadarDataSet;
import com.github.mikephil.charting.data.RadarEntry;
import com.github.mikephil.charting.formatter.IndexAxisValueFormatter;
import com.github.mikephil.charting.formatter.ValueFormatter;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.firestore.ListenerRegistration;
import com.google.firebase.firestore.QueryDocumentSnapshot;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class AnalyticsActivity extends AppCompatActivity {

    private static final String TAG = "AnalyticsActivity";

    private ImageView btnBackToolbar;
    private TextView tvUser;
    private TextView tvTripsCount, tvCarbonCount, tvCo2Saved, tvEcoScore, tvDistanceCount, tvFuelSaved, tvMoneyCount;
    private TextView tvBadge, tvEcoScoreBadge;
    private View btnBackToHome;

    // 6 Analytics Graphs (strictly matching Website design using REAL DATA)
    private LineChart chartCarbonSavedTrend;
    private BarChart chartWeeklyTrips;
    private BarChart chartMonthlyDistance;
    private PieChart chartFuelSavedBreakdown;
    private PieChart chartVehicleUsage;
    private RadarChart chartEcoScoreRating;

    private FirebaseAuth mAuth;
    private ListenerRegistration tripsListenerRegistration;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_eco_analytics);

        initViews();
        setupListeners();

        mAuth = FirebaseAuth.getInstance();
        FirebaseUser user = mAuth.getCurrentUser();
        if (user != null) {
            String email = user.getEmail();
            if (email != null && tvUser != null) {
                tvUser.setText(email.split("@")[0]);
            }
        }

        loadAnalyticsData();
    }

    private void initViews() {
        btnBackToolbar = findViewById(R.id.btnBackToolbar);
        tvUser = findViewById(R.id.tvUser);
        tvTripsCount = findViewById(R.id.tvTripsCount);
        tvCo2Saved = findViewById(R.id.tvCo2Saved);
        tvCarbonCount = tvCo2Saved;
        tvEcoScore = null;
        tvDistanceCount = findViewById(R.id.tvDistanceCount);
        tvFuelSaved = null;
        tvMoneyCount = findViewById(R.id.tvMoneyCount);
        tvBadge = findViewById(R.id.tvBadge);
        tvEcoScoreBadge = findViewById(R.id.tvEcoScoreBadge);
        btnBackToHome = findViewById(R.id.btnBackToHome);

        // Bind the 6 chart views
        chartCarbonSavedTrend = findViewById(R.id.chartCarbonSavedTrend);
        chartWeeklyTrips = findViewById(R.id.chartWeeklyTrips);
        chartMonthlyDistance = findViewById(R.id.chartMonthlyDistance);
        chartFuelSavedBreakdown = findViewById(R.id.chartFuelSavedBreakdown);
        chartVehicleUsage = findViewById(R.id.chartVehicleUsage);
        chartEcoScoreRating = findViewById(R.id.chartEcoScoreRating);
    }

    private void setupListeners() {
        if (btnBackToolbar != null) {
            btnBackToolbar.setOnClickListener(v -> finish());
        }
        if (btnBackToHome != null) {
            btnBackToHome.setOnClickListener(v -> {
                Intent intent = new Intent(AnalyticsActivity.this, HomeActivity.class);
                intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                startActivity(intent);
                finish();
            });
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (tripsListenerRegistration != null) {
            tripsListenerRegistration.remove();
            tripsListenerRegistration = null;
        }
    }

    private void loadAnalyticsData() {
        String uid = FirestoreHelper.getCurrentUid();
        if (uid == null) {
            displayRealValues(0, 0, 0, 0, 0, 0, new double[7], new int[4], new double[4], getMonthlyLabels(), 0, 0, 0, 0, 0, 0, 0, 0);
            return;
        }

        tripsListenerRegistration = FirestoreHelper.listenToUserTrips(uid, (queryDocumentSnapshots, e) -> {
            if (e != null || queryDocumentSnapshots == null || queryDocumentSnapshots.isEmpty()) {
                displayRealValues(0, 0, 0, 0, 0, 0, new double[7], new int[4], new double[4], getMonthlyLabels(), 0, 0, 0, 0, 0, 0, 0, 0);
                return;
            }

            double totalDistance = 0;
            double totalCarbonSaved = 0;
            double totalMoneySaved = 0;
            double totalFuelSaved = 0;
            double totalBaselineFuel = 0;
            double totalScoreSum = 0;
            double activeCommuteDistance = 0;

            int todayTrips = 0;
            int weekTrips = 0;
            int monthTrips = 0;

            double[] weeklyCarbonSaved = new double[7];
            int[] weeklyTripsMonth = new int[4];
            double[] monthlyDistances = new double[4];
            String[] monthlyLabels = getMonthlyLabels();

            boolean[] activeDaysThisWeek = new boolean[7];

            double petrolSavedL = 0;
            double dieselSavedL = 0;
            double electricPowerKwh = 0;

            int carTrips = 0;
            int bikeTrips = 0;
            int busTrips = 0;
            int cycleTrips = 0;

            Calendar calNow = Calendar.getInstance();

            for (QueryDocumentSnapshot doc : queryDocumentSnapshots) {
                if (doc == null) continue;

                double distanceKm = parseDistanceNumeric(doc);
                totalDistance += distanceKm;

                String vehicle = parseStringSafely(doc, FirestoreHelper.FIELD_VEHICLE);
                if (vehicle == null) vehicle = "Car";

                double actualEmission = parseDoubleSafely(doc, FirestoreHelper.FIELD_EMISSION);
                double baselineEmission = distanceKm * 0.12;
                double carbonSaved = 0.0;
                if (doc.contains("co2Saved") && doc.get("co2Saved") != null) {
                    carbonSaved = parseDoubleSafely(doc, "co2Saved");
                } else {
                    carbonSaved = Math.max(0, baselineEmission - actualEmission);
                }
                totalCarbonSaved += carbonSaved;

                double baselineFuel = distanceKm / 15.0;
                totalBaselineFuel += baselineFuel;

                double actualFuel = calculateActualFuel(distanceKm, vehicle);
                double fuelSaved = 0.0;
                if (doc.contains("fuel") && doc.get("fuel") != null) {
                    fuelSaved = parseDoubleSafely(doc, "fuel");
                } else {
                    fuelSaved = Math.max(0, baselineFuel - actualFuel);
                }
                totalFuelSaved += fuelSaved;

                double moneySaved = 0.0;
                if (doc.contains("cost") && doc.get("cost") != null) {
                    moneySaved = parseDoubleSafely(doc, "cost");
                } else {
                    moneySaved = (fuelSaved * SettingsManager.getInstance(this).getApplicableFuelPrice(vehicle));
                }
                totalMoneySaved += moneySaved;

                totalScoreSum += parseEcoScoreNumeric(doc);

                // Categorize Fuel Saved & Vehicle Usage by Vehicle
                String vLower = vehicle.toLowerCase(Locale.ROOT);
                if (vLower.contains("car")) {
                    carTrips++;
                    petrolSavedL += fuelSaved;
                } else if (vLower.contains("bike") || vLower.contains("motorcycle")) {
                    bikeTrips++;
                    petrolSavedL += fuelSaved;
                } else if (vLower.contains("bus")) {
                    busTrips++;
                    dieselSavedL += fuelSaved;
                } else if (vLower.contains("cycle") || vLower.contains("bicycle") || vLower.contains("walk")) {
                    cycleTrips++;
                    electricPowerKwh += (distanceKm * 0.15);
                    activeCommuteDistance += distanceKm;
                } else if (vLower.contains("electric") || vLower.contains("ev")) {
                    carTrips++;
                    electricPowerKwh += (distanceKm * 0.15);
                } else {
                    carTrips++;
                    petrolSavedL += fuelSaved;
                }

                // Date & Time aggregations
                String dateStr = parseStringSafely(doc, FirestoreHelper.FIELD_DATE);
                Calendar calTrip = parseCalendar(dateStr);
                if (calTrip == null) {
                    long ts = parseLongSafely(doc, FirestoreHelper.FIELD_TIMESTAMP);
                    if (ts > 0) {
                        calTrip = Calendar.getInstance();
                        calTrip.setTimeInMillis(ts);
                    }
                }

                if (calTrip != null) {
                    if (isSameDay(calNow, calTrip)) todayTrips++;

                    if (isSameWeek(calNow, calTrip)) {
                        weekTrips++;
                        int dayIdx = (calTrip.get(Calendar.DAY_OF_WEEK) + 5) % 7; // Mon=0 .. Sun=6
                        if (dayIdx >= 0 && dayIdx < 7) {
                            weeklyCarbonSaved[dayIdx] += carbonSaved;
                            activeDaysThisWeek[dayIdx] = true;
                        }
                    }

                    if (isSameMonth(calNow, calTrip)) {
                        monthTrips++;
                        int dayOfMonth = calTrip.get(Calendar.DAY_OF_MONTH);
                        int weekIdx = Math.min(3, (dayOfMonth - 1) / 7);
                        weeklyTripsMonth[weekIdx]++;
                    }

                    // Calculate month difference for 4-month distance chart
                    int monthsDiff = (calNow.get(Calendar.YEAR) - calTrip.get(Calendar.YEAR)) * 12
                            + (calNow.get(Calendar.MONTH) - calTrip.get(Calendar.MONTH));
                    if (monthsDiff >= 0 && monthsDiff < 4) {
                        monthlyDistances[3 - monthsDiff] += distanceKm;
                    }
                }
            }

            int totalTrips = queryDocumentSnapshots.size();
            double avgEcoScore = totalTrips > 0 ? (totalScoreSum / totalTrips) : 0;

            int activeDaysCount = 0;
            for (boolean b : activeDaysThisWeek) {
                if (b) activeDaysCount++;
            }

            displayRealValues(
                    totalTrips, totalDistance, totalCarbonSaved, totalMoneySaved, totalFuelSaved, avgEcoScore,
                    weeklyCarbonSaved, weeklyTripsMonth, monthlyDistances, monthlyLabels,
                    petrolSavedL, dieselSavedL, electricPowerKwh,
                    carTrips, bikeTrips, busTrips, cycleTrips,
                    activeDaysCount
            );
            updateBadgeText(todayTrips, weekTrips, monthTrips, totalFuelSaved, avgEcoScore);
        });
    }

    private String[] getMonthlyLabels() {
        Calendar calNow = Calendar.getInstance();
        SimpleDateFormat monthFormat = new SimpleDateFormat("MMM", Locale.getDefault());
        String[] labels = new String[4];
        for (int i = 0; i < 4; i++) {
            Calendar calMonth = (Calendar) calNow.clone();
            calMonth.add(Calendar.MONTH, -(3 - i));
            labels[i] = monthFormat.format(calMonth.getTime());
        }
        return labels;
    }

    private void displayRealValues(
            int totalTrips, double totalDistance, double totalCarbonSaved, double totalMoneySaved, double totalFuelSaved, double avgEcoScore,
            double[] weeklyCarbonSaved, int[] weeklyTripsMonth, double[] monthlyDistances, String[] monthlyLabels,
            double petrolSavedL, double dieselSavedL, double electricPowerKwh,
            int carTrips, int bikeTrips, int busTrips, int cycleTrips,
            int activeDaysCount
    ) {
        updateUI(totalTrips, totalDistance, totalCarbonSaved, totalMoneySaved, totalFuelSaved, avgEcoScore);
        updateCarbonSavedTrendChart(weeklyCarbonSaved);
        updateWeeklyTripsChart(weeklyTripsMonth);
        updateMonthlyDistanceChart(monthlyDistances, monthlyLabels);
        updateFuelSavedBreakdownChart(petrolSavedL, dieselSavedL, electricPowerKwh);
        updateVehicleUsageChart(carTrips, bikeTrips, busTrips, cycleTrips);
        updateEcoScoreRatingChart(avgEcoScore, totalCarbonSaved, totalDistance, totalFuelSaved, activeDaysCount);
    }

    private void updateUI(int trips, double distance, double carbon, double money, double fuelSaved, double score) {
        if (tvTripsCount != null) tvTripsCount.setText(String.valueOf(trips));
        if (tvCarbonCount != null) tvCarbonCount.setText(formatNumber(carbon) + " kg");
        if (tvCo2Saved != null) tvCo2Saved.setText(formatNumber(carbon) + " kg");
        if (tvEcoScore != null) tvEcoScore.setText(formatNumber(score) + " ★");
        if (tvDistanceCount != null) tvDistanceCount.setText(formatNumber(distance) + " km");
        if (tvFuelSaved != null) tvFuelSaved.setText(formatNumber(fuelSaved) + " L");
        if (tvMoneyCount != null) tvMoneyCount.setText("₹" + formatNumber(money));
    }

    private void updateBadgeText(int today, int week, int month, double fuelSaved, double score) {
        if (tvBadge != null) {
            String badgeName = score >= 4.0 ? "Carbon Saver Pro" : "Eco Explorer";
            String formattedFuel = formatNumber(fuelSaved);
            String formattedScore = formatNumber(score);
            tvBadge.setText(String.format(Locale.getDefault(),
                    "Eco Badge: 🏆 %s | Today: %d | Week: %d | Month: %d | Fuel Saved: %s L | Eco Score: %s ★",
                    badgeName, today, week, month, formattedFuel, formattedScore));
        }
    }

    // 1. Carbon Saved Trend (Line/Area Chart - 100% REAL DATA)
    private void updateCarbonSavedTrendChart(double[] weeklyCarbonSaved) {
        if (chartCarbonSavedTrend == null) return;

        boolean isNight = com.greenroute.app.auth.ThemeManager.isNightMode(this);
        int labelColor = isNight ? Color.parseColor("#E0E0E0") : Color.parseColor("#333333");

        List<Entry> entries = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            float val = (weeklyCarbonSaved != null && i < weeklyCarbonSaved.length) ? (float) weeklyCarbonSaved[i] : 0f;
            entries.add(new Entry(i, val));
        }

        LineDataSet dataSet = new LineDataSet(entries, "Carbon Saved (kg CO₂e)");
        dataSet.setColor(Color.parseColor("#166534"));
        dataSet.setCircleColor(Color.parseColor("#16A34A"));
        dataSet.setLineWidth(2.8f);
        dataSet.setCircleRadius(4.5f);
        dataSet.setDrawCircleHole(false);
        dataSet.setMode(LineDataSet.Mode.CUBIC_BEZIER);
        dataSet.setDrawFilled(true);
        dataSet.setFillColor(Color.parseColor("#22C55E"));
        dataSet.setFillAlpha(50);
        dataSet.setValueTextColor(labelColor);
        dataSet.setValueTextSize(10f);
        dataSet.setValueFormatter(new ValueFormatter() {
            @Override
            public String getFormattedValue(float value) {
                return String.format(Locale.getDefault(), "%.1f", value);
            }
        });

        LineData lineData = new LineData(dataSet);
        chartCarbonSavedTrend.setData(lineData);

        String[] days = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};
        XAxis xAxis = chartCarbonSavedTrend.getXAxis();
        xAxis.setValueFormatter(new IndexAxisValueFormatter(days));
        xAxis.setPosition(XAxis.XAxisPosition.BOTTOM);
        xAxis.setDrawGridLines(false);
        xAxis.setGranularity(1f);
        xAxis.setTextColor(labelColor);

        chartCarbonSavedTrend.getAxisLeft().setDrawGridLines(true);
        chartCarbonSavedTrend.getAxisLeft().setTextColor(labelColor);
        chartCarbonSavedTrend.getAxisLeft().setAxisMinimum(0f);
        chartCarbonSavedTrend.getAxisRight().setEnabled(false);

        chartCarbonSavedTrend.getDescription().setEnabled(false);

        Legend legend = chartCarbonSavedTrend.getLegend();
        legend.setEnabled(true);
        legend.setForm(Legend.LegendForm.SQUARE);
        legend.setTextColor(labelColor);

        chartCarbonSavedTrend.animateX(1000);
        chartCarbonSavedTrend.invalidate();
    }

    // 2. Weekly Trips Activity (Bar Chart - 100% REAL DATA)
    private void updateWeeklyTripsChart(int[] weeklyTripsMonth) {
        if (chartWeeklyTrips == null) return;

        boolean isNight = com.greenroute.app.auth.ThemeManager.isNightMode(this);
        int labelColor = isNight ? Color.parseColor("#E0E0E0") : Color.parseColor("#333333");

        List<BarEntry> entries = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            float val = (weeklyTripsMonth != null && i < weeklyTripsMonth.length) ? (float) weeklyTripsMonth[i] : 0f;
            entries.add(new BarEntry(i, val));
        }

        BarDataSet dataSet = new BarDataSet(entries, "Trips Completed");
        dataSet.setColor(Color.parseColor("#16A34A"));
        dataSet.setValueTextColor(labelColor);
        dataSet.setValueTextSize(11f);
        dataSet.setValueFormatter(new ValueFormatter() {
            @Override
            public String getFormattedValue(float value) {
                return String.valueOf(Math.round(value));
            }
        });

        BarData barData = new BarData(dataSet);
        barData.setBarWidth(0.45f);
        chartWeeklyTrips.setData(barData);

        String[] weeks = {"Week 1", "Week 2", "Week 3", "Week 4"};
        XAxis xAxis = chartWeeklyTrips.getXAxis();
        xAxis.setValueFormatter(new IndexAxisValueFormatter(weeks));
        xAxis.setPosition(XAxis.XAxisPosition.BOTTOM);
        xAxis.setDrawGridLines(false);
        xAxis.setGranularity(1f);
        xAxis.setTextColor(labelColor);

        chartWeeklyTrips.getAxisLeft().setDrawGridLines(true);
        chartWeeklyTrips.getAxisLeft().setTextColor(labelColor);
        chartWeeklyTrips.getAxisLeft().setAxisMinimum(0f);
        chartWeeklyTrips.getAxisRight().setEnabled(false);

        chartWeeklyTrips.getDescription().setEnabled(false);
        chartWeeklyTrips.setDrawValueAboveBar(true);

        Legend legend = chartWeeklyTrips.getLegend();
        legend.setEnabled(true);
        legend.setForm(Legend.LegendForm.SQUARE);
        legend.setTextColor(labelColor);

        chartWeeklyTrips.animateY(1000);
        chartWeeklyTrips.invalidate();
    }

    // 3. Monthly Distance (Bar Chart - 100% REAL DATA)
    private void updateMonthlyDistanceChart(double[] monthlyDistances, String[] monthlyLabels) {
        if (chartMonthlyDistance == null) return;

        boolean isNight = com.greenroute.app.auth.ThemeManager.isNightMode(this);
        int labelColor = isNight ? Color.parseColor("#E0E0E0") : Color.parseColor("#333333");

        List<BarEntry> entries = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            float val = (monthlyDistances != null && i < monthlyDistances.length) ? (float) monthlyDistances[i] : 0f;
            entries.add(new BarEntry(i, val));
        }

        BarDataSet dataSet = new BarDataSet(entries, "Distance (km)");
        dataSet.setColor(Color.parseColor("#0F766E"));
        dataSet.setValueTextColor(labelColor);
        dataSet.setValueTextSize(11f);
        dataSet.setValueFormatter(new ValueFormatter() {
            @Override
            public String getFormattedValue(float value) {
                return String.format(Locale.getDefault(), "%.1f km", value);
            }
        });

        BarData barData = new BarData(dataSet);
        barData.setBarWidth(0.45f);
        chartMonthlyDistance.setData(barData);

        XAxis xAxis = chartMonthlyDistance.getXAxis();
        xAxis.setValueFormatter(new IndexAxisValueFormatter(monthlyLabels != null ? monthlyLabels : getMonthlyLabels()));
        xAxis.setPosition(XAxis.XAxisPosition.BOTTOM);
        xAxis.setDrawGridLines(false);
        xAxis.setGranularity(1f);
        xAxis.setTextColor(labelColor);

        chartMonthlyDistance.getAxisLeft().setDrawGridLines(true);
        chartMonthlyDistance.getAxisLeft().setTextColor(labelColor);
        chartMonthlyDistance.getAxisLeft().setAxisMinimum(0f);
        chartMonthlyDistance.getAxisRight().setEnabled(false);

        chartMonthlyDistance.getDescription().setEnabled(false);
        chartMonthlyDistance.setDrawValueAboveBar(true);

        Legend legend = chartMonthlyDistance.getLegend();
        legend.setEnabled(true);
        legend.setForm(Legend.LegendForm.SQUARE);
        legend.setTextColor(labelColor);

        chartMonthlyDistance.animateY(1000);
        chartMonthlyDistance.invalidate();
    }

    // 4. Fuel Saved Breakdown (Donut Chart - 100% REAL DATA)
    private void updateFuelSavedBreakdownChart(double petrolSavedL, double dieselSavedL, double electricPowerKwh) {
        if (chartFuelSavedBreakdown == null) return;

        boolean isNight = com.greenroute.app.auth.ThemeManager.isNightMode(this);
        int labelColor = isNight ? Color.parseColor("#E0E0E0") : Color.parseColor("#333333");
        int holeColor = isNight ? Color.parseColor("#1E241E") : Color.WHITE;
        int centerTextColor = isNight ? Color.parseColor("#F5F5F5") : Color.parseColor("#222222");

        List<PieEntry> entries = new ArrayList<>();
        List<Integer> colors = new ArrayList<>();

        entries.add(new PieEntry((float) Math.max(0, petrolSavedL), "Petrol Saved (L)"));
        colors.add(Color.parseColor("#16A34A"));

        entries.add(new PieEntry((float) Math.max(0, dieselSavedL), "Diesel Saved (L)"));
        colors.add(Color.parseColor("#0F766E"));

        entries.add(new PieEntry((float) Math.max(0, electricPowerKwh), "Electric Power (kWh)"));
        colors.add(Color.parseColor("#14B8A6"));

        PieDataSet dataSet = new PieDataSet(entries, "Fuel Saved");
        dataSet.setColors(colors);
        dataSet.setSliceSpace(3f);
        dataSet.setValueTextColor(labelColor);
        dataSet.setValueTextSize(11f);
        dataSet.setValueFormatter(new ValueFormatter() {
            @Override
            public String getFormattedValue(float value) {
                return String.format(Locale.getDefault(), "%.1f", value);
            }
        });

        PieData pieData = new PieData(dataSet);
        chartFuelSavedBreakdown.setData(pieData);
        chartFuelSavedBreakdown.getDescription().setEnabled(false);

        chartFuelSavedBreakdown.setDrawHoleEnabled(true);
        chartFuelSavedBreakdown.setHoleColor(holeColor);
        chartFuelSavedBreakdown.setHoleRadius(52f);
        chartFuelSavedBreakdown.setTransparentCircleRadius(57f);

        chartFuelSavedBreakdown.setCenterText("Fuel Saved");
        chartFuelSavedBreakdown.setCenterTextColor(centerTextColor);
        chartFuelSavedBreakdown.setCenterTextSize(14f);

        Legend legend = chartFuelSavedBreakdown.getLegend();
        legend.setEnabled(true);
        legend.setForm(Legend.LegendForm.SQUARE);
        legend.setTextColor(labelColor);
        legend.setWordWrapEnabled(true);

        chartFuelSavedBreakdown.animateXY(1000, 1000);
        chartFuelSavedBreakdown.invalidate();
    }

    // 5. Vehicle Usage (Donut Chart - 100% REAL DATA)
    private void updateVehicleUsageChart(int carTrips, int bikeTrips, int busTrips, int cycleTrips) {
        if (chartVehicleUsage == null) return;

        boolean isNight = com.greenroute.app.auth.ThemeManager.isNightMode(this);
        int labelColor = isNight ? Color.parseColor("#E0E0E0") : Color.parseColor("#333333");
        int holeColor = isNight ? Color.parseColor("#1E241E") : Color.WHITE;
        int centerTextColor = isNight ? Color.parseColor("#F5F5F5") : Color.parseColor("#222222");

        List<PieEntry> entries = new ArrayList<>();
        List<Integer> colors = new ArrayList<>();

        entries.add(new PieEntry((float) Math.max(0, carTrips), carTrips + " Car"));
        colors.add(Color.parseColor("#2E7D32")); // Car: Dark/forest green (#2E7D32)

        entries.add(new PieEntry((float) Math.max(0, bikeTrips), bikeTrips + " Bike"));
        colors.add(Color.parseColor("#FBC02D")); // Bike: Golden yellow/orange (#FBC02D)

        entries.add(new PieEntry((float) Math.max(0, busTrips), busTrips + " Bus"));
        colors.add(Color.parseColor("#E53935")); // Bus: Red (#E53935)

        entries.add(new PieEntry((float) Math.max(0, cycleTrips), cycleTrips + " Cycle"));
        colors.add(Color.parseColor("#1976D2")); // Cycle: Blue (#1976D2)

        PieDataSet dataSet = new PieDataSet(entries, "Vehicle Usage");
        dataSet.setColors(colors);
        dataSet.setSliceSpace(3f);
        dataSet.setDrawValues(false); // Hide raw numeric values so only white label is shown

        PieData pieData = new PieData(dataSet);
        chartVehicleUsage.setData(pieData);
        chartVehicleUsage.getDescription().setEnabled(false);

        chartVehicleUsage.setDrawHoleEnabled(true);
        chartVehicleUsage.setHoleColor(holeColor);
        chartVehicleUsage.setHoleRadius(52f);
        chartVehicleUsage.setTransparentCircleRadius(57f);

        // Display white labels inside donut segments (e.g., "86 Car")
        chartVehicleUsage.setDrawEntryLabels(true);
        chartVehicleUsage.setEntryLabelColor(Color.WHITE);
        chartVehicleUsage.setEntryLabelTextSize(11f);

        chartVehicleUsage.setCenterText("Vehicle Usage");
        chartVehicleUsage.setCenterTextColor(centerTextColor);
        chartVehicleUsage.setCenterTextSize(14f);

        Legend legend = chartVehicleUsage.getLegend();
        legend.setEnabled(true);
        legend.setForm(Legend.LegendForm.SQUARE);
        legend.setTextColor(labelColor);
        legend.setWordWrapEnabled(true);

        chartVehicleUsage.animateXY(1000, 1000);
        chartVehicleUsage.invalidate();
    }

    // 6. Eco Score Rating (Radar / Spider Chart - 100% REAL DATA)
    private void updateEcoScoreRatingChart(double avgEcoScore, double totalCarbonSaved, double totalDistance, double totalFuelSaved, int activeDaysCount) {
        if (chartEcoScoreRating == null) return;

        boolean isNight = com.greenroute.app.auth.ThemeManager.isNightMode(this);
        int labelColor = isNight ? Color.parseColor("#E0E0E0") : Color.parseColor("#333333");
        int webColor = isNight ? Color.parseColor("#0F766E") : Color.parseColor("#86EFAC");

        int overallScore = (int) Math.min(100, Math.max(0, Math.round(avgEcoScore * 20.0)));
        if (tvEcoScoreBadge != null) {
            tvEcoScoreBadge.setText(overallScore + " / 100");
        }

        // Calculate REAL dimension performance metrics:
        float sustainabilityScore = totalDistance > 0 ? (float) Math.min(100, Math.max(0, Math.round((totalCarbonSaved / (totalDistance * 0.12)) * 100.0))) : 0f;
        float fuelSavingsScore = totalDistance > 0 ? (float) Math.min(100, Math.max(0, Math.round((totalFuelSaved / (totalDistance / 15.0)) * 100.0))) : 0f;
        float activeCommuteScore = (float) Math.min(100, overallScore);
        float tripEfficiencyScore = (float) overallScore;
        float consistencyScore = (float) Math.min(100, Math.round((activeDaysCount / 7.0) * 100.0));

        List<RadarEntry> entries = new ArrayList<>();
        entries.add(new RadarEntry(sustainabilityScore));
        entries.add(new RadarEntry(fuelSavingsScore));
        entries.add(new RadarEntry(activeCommuteScore));
        entries.add(new RadarEntry(tripEfficiencyScore));
        entries.add(new RadarEntry(consistencyScore));

        RadarDataSet dataSet = new RadarDataSet(entries, "Eco Performance");
        dataSet.setColor(Color.parseColor("#16A34A"));
        dataSet.setFillColor(Color.parseColor("#22C55E"));
        dataSet.setDrawFilled(true);
        dataSet.setFillAlpha(50);
        dataSet.setLineWidth(2.5f);
        dataSet.setValueTextColor(labelColor);
        dataSet.setValueTextSize(10f);

        RadarData radarData = new RadarData(dataSet);
        chartEcoScoreRating.setData(radarData);

        String[] categories = {"Sustainability", "Fuel Savings", "Active Commute", "Trip Efficiency", "Consistency"};
        XAxis xAxis = chartEcoScoreRating.getXAxis();
        xAxis.setValueFormatter(new IndexAxisValueFormatter(categories));
        xAxis.setTextColor(labelColor);
        xAxis.setTextSize(10f);

        YAxis yAxis = chartEcoScoreRating.getYAxis();
        yAxis.setAxisMinimum(0f);
        yAxis.setAxisMaximum(100f);
        yAxis.setDrawLabels(false);

        chartEcoScoreRating.setWebColor(webColor);
        chartEcoScoreRating.setWebColorInner(webColor);
        chartEcoScoreRating.setWebLineWidth(1f);
        chartEcoScoreRating.setWebLineWidthInner(0.75f);
        chartEcoScoreRating.getDescription().setEnabled(false);

        Legend legend = chartEcoScoreRating.getLegend();
        legend.setEnabled(true);
        legend.setForm(Legend.LegendForm.SQUARE);
        legend.setTextColor(labelColor);

        chartEcoScoreRating.animateXY(1000, 1000);
        chartEcoScoreRating.invalidate();
    }

    private String formatNumber(double val) {
        if (Math.abs(val - Math.round(val)) < 0.0001) {
            return String.format(Locale.getDefault(), "%d", Math.round(val));
        } else {
            return String.format(Locale.getDefault(), "%.1f", val);
        }
    }

    private Calendar parseCalendar(String dateStr) {
        if (dateStr == null || dateStr.trim().isEmpty()) return null;
        String trimmed = dateStr.trim();
        String[] formats = new String[] {
            "yyyy-MM-dd",
            "dd-MM-yyyy",
            "yyyy/MM/dd",
            "dd/MM/yyyy"
        };
        for (String format : formats) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat(format, Locale.getDefault());
                Date date = sdf.parse(trimmed);
                if (date != null) {
                    Calendar cal = Calendar.getInstance();
                    cal.setTime(date);
                    return cal;
                }
            } catch (Exception ignored) {}
        }
        return null;
    }

    private boolean isSameDay(Calendar c1, Calendar c2) {
        return c1.get(Calendar.YEAR) == c2.get(Calendar.YEAR) &&
                c1.get(Calendar.DAY_OF_YEAR) == c2.get(Calendar.DAY_OF_YEAR);
    }

    private boolean isSameWeek(Calendar c1, Calendar c2) {
        return c1.get(Calendar.YEAR) == c2.get(Calendar.YEAR) &&
                c1.get(Calendar.WEEK_OF_YEAR) == c2.get(Calendar.WEEK_OF_YEAR);
    }

    private boolean isSameMonth(Calendar c1, Calendar c2) {
        return c1.get(Calendar.YEAR) == c2.get(Calendar.YEAR) &&
                c1.get(Calendar.MONTH) == c2.get(Calendar.MONTH);
    }

    private double calculateActualFuel(double distanceKm, String vehicle) {
        if (vehicle == null) return distanceKm / 15.0;
        String v = vehicle.trim().toLowerCase(Locale.ROOT);
        if (v.contains("car")) return distanceKm / 15.0;
        if (v.contains("bike") || v.contains("motorcycle")) return distanceKm / 45.0;
        if (v.contains("bus")) return distanceKm / 4.0;
        if (v.contains("cycle") || v.contains("bicycle") || v.contains("walk")) return 0;
        return distanceKm / 15.0;
    }

    private String parseStringSafely(QueryDocumentSnapshot doc, String field) {
        if (doc == null || field == null) return null;
        Object val = doc.get(field);
        if (val == null) return null;
        return val.toString().trim();
    }

    private double parseDoubleSafely(QueryDocumentSnapshot doc, String field) {
        if (doc == null || field == null) return 0.0;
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
        if (doc == null || field == null) return 0L;
        Object val = doc.get(field);
        if (val == null) return 0L;
        if (val instanceof com.google.firebase.Timestamp) {
            return ((com.google.firebase.Timestamp) val).toDate().getTime();
        }
        if (val instanceof Date) {
            return ((Date) val).getTime();
        }
        if (val instanceof Number) {
            return ((Number) val).longValue();
        }
        try {
            return Long.parseLong(val.toString().trim());
        } catch (Exception ignored) {
            return 0L;
        }
    }

    private double parseEcoScoreNumeric(QueryDocumentSnapshot doc) {
        if (doc == null) return 0.0;
        Object val = doc.get(FirestoreHelper.FIELD_ECO_SCORE_ROUTE);
        if (val == null) return 0.0;
        if (val instanceof Number) return ((Number) val).doubleValue();
        String str = val.toString().trim();
        int starCount = 0;
        for (int i = 0; i < str.length(); i++) {
            if (str.charAt(i) == '★') starCount++;
        }
        if (starCount > 0) return starCount;
        try {
            String numericOnly = str.replaceAll("[^0-9.]", "");
            if (!numericOnly.isEmpty()) return Double.parseDouble(numericOnly);
        } catch (Exception ignored) {}
        return 0.0;
    }

    private double parseDistanceNumeric(QueryDocumentSnapshot doc) {
        double d = parseDoubleSafely(doc, FirestoreHelper.FIELD_DISTANCE);
        return d > 500 ? d / 1000.0 : d;
    }
}
