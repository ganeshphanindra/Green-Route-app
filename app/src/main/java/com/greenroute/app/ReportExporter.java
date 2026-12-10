package com.greenroute.app;

import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Log;

import androidx.core.content.FileProvider;

import com.greenroute.app.model.Trip;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class ReportExporter {

    private static final String TAG = "ReportExporter";

    public interface ExportCallback {
        void onSuccess(Uri fileUri, String fileName);
        void onError(String errorMessage);
    }

    public static void exportPdf(Context context, List<Trip> trips, String userEmail, String userName, ExportCallback callback) {
        if (trips == null || trips.isEmpty()) {
            if (callback != null) callback.onError("No trip history available to export.");
            return;
        }

        new Thread(() -> {
            try {
                PdfDocument pdfDocument = new PdfDocument();
                Paint titlePaint = new Paint();
                Paint headerPaint = new Paint();
                Paint textPaint = new Paint();
                Paint borderPaint = new Paint();
                Paint fillPaint = new Paint();

                titlePaint.setColor(Color.parseColor("#2E7D32"));
                titlePaint.setTextSize(20);
                titlePaint.setFakeBoldText(true);

                headerPaint.setColor(Color.parseColor("#212121"));
                headerPaint.setTextSize(12);
                headerPaint.setFakeBoldText(true);

                textPaint.setColor(Color.parseColor("#424242"));
                textPaint.setTextSize(10);

                borderPaint.setColor(Color.parseColor("#E0E0E0"));
                borderPaint.setStyle(Paint.Style.STROKE);
                borderPaint.setStrokeWidth(1);

                fillPaint.setColor(Color.parseColor("#E8F5E9"));
                fillPaint.setStyle(Paint.Style.FILL);

                int pageWidth = 595;
                int pageHeight = 842;
                int pageNumber = 1;

                PdfDocument.PageInfo pageInfo = new PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNumber).create();
                PdfDocument.Page page = pdfDocument.startPage(pageInfo);
                Canvas canvas = page.getCanvas();

                int y = 40;

                // Title & Header
                canvas.drawText("GreenRoute Trip Report", 36, y, titlePaint);
                y += 24;

                String dateStr = new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.getDefault()).format(new Date());
                canvas.drawText("User: " + (userName != null ? userName : "Valued User") + " (" + (userEmail != null ? userEmail : "No Email") + ")", 36, y, textPaint);
                y += 16;
                canvas.drawText("Export Date: " + dateStr, 36, y, textPaint);
                y += 24;

                // Calculate Summary Statistics
                double totalDist = 0;
                double totalFuel = 0;
                double totalCost = 0;
                double totalEmission = 0;
                double totalScore = 0;

                for (Trip t : trips) {
                    totalDist += parseNumber(t.getDistance());
                    totalFuel += parseNumber(t.getFuel());
                    totalCost += parseNumber(t.getCost());
                    totalEmission += t.getEmission();
                    totalScore += parseStars(t.getEcoScore());
                }
                double avgScore = trips.isEmpty() ? 0 : totalScore / trips.size();

                // Draw Summary Box
                canvas.drawRect(36, y, pageWidth - 36, y + 60, fillPaint);
                canvas.drawRect(36, y, pageWidth - 36, y + 60, borderPaint);

                canvas.drawText("Summary:", 48, y + 20, headerPaint);
                canvas.drawText("Trips: " + trips.size() + "   |   Distance: " + String.format(Locale.getDefault(), "%.2f km", totalDist) + "   |   Fuel: " + String.format(Locale.getDefault(), "%.2f L", totalFuel), 48, y + 36, textPaint);
                canvas.drawText("Cost: " + String.format(Locale.getDefault(), "₹%.2f", totalCost) + "   |   CO₂: " + String.format(Locale.getDefault(), "%.2f kg", totalEmission) + "   |   Avg Eco Score: " + String.format(Locale.getDefault(), "%.1f/5 ★", avgScore), 48, y + 50, textPaint);

                y += 80;

                // Table Header
                canvas.drawText("Trip Details Table", 36, y, headerPaint);
                y += 16;

                int startX = 36;
                canvas.drawRect(startX, y, pageWidth - 36, y + 20, fillPaint);
                canvas.drawRect(startX, y, pageWidth - 36, y + 20, borderPaint);

                canvas.drawText("Date", startX + 6, y + 14, headerPaint);
                canvas.drawText("Source", startX + 70, y + 14, headerPaint);
                canvas.drawText("Destination", startX + 160, y + 14, headerPaint);
                canvas.drawText("Vehicle", startX + 260, y + 14, headerPaint);
                canvas.drawText("Dist", startX + 320, y + 14, headerPaint);
                canvas.drawText("Cost", startX + 380, y + 14, headerPaint);
                canvas.drawText("CO₂", startX + 440, y + 14, headerPaint);
                canvas.drawText("Score", startX + 490, y + 14, headerPaint);

                y += 20;

                for (Trip t : trips) {
                    if (y > pageHeight - 60) {
                        // Footer for current page
                        canvas.drawText("Generated by GreenRoute - Page " + pageNumber, startX, pageHeight - 30, textPaint);
                        pdfDocument.finishPage(page);

                        pageNumber++;
                        pageInfo = new PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNumber).create();
                        page = pdfDocument.startPage(pageInfo);
                        canvas = page.getCanvas();
                        y = 40;

                        // Redraw table header on new page
                        canvas.drawRect(startX, y, pageWidth - 36, y + 20, fillPaint);
                        canvas.drawRect(startX, y, pageWidth - 36, y + 20, borderPaint);
                        canvas.drawText("Date", startX + 6, y + 14, headerPaint);
                        canvas.drawText("Source", startX + 70, y + 14, headerPaint);
                        canvas.drawText("Destination", startX + 160, y + 14, headerPaint);
                        canvas.drawText("Vehicle", startX + 260, y + 14, headerPaint);
                        canvas.drawText("Dist", startX + 320, y + 14, headerPaint);
                        canvas.drawText("Cost", startX + 380, y + 14, headerPaint);
                        canvas.drawText("CO₂", startX + 440, y + 14, headerPaint);
                        canvas.drawText("Score", startX + 490, y + 14, headerPaint);
                        y += 20;
                    }

                    canvas.drawRect(startX, y, pageWidth - 36, y + 20, borderPaint);
                    canvas.drawText(truncate(t.getDate(), 10), startX + 6, y + 14, textPaint);
                    canvas.drawText(truncate(t.getSource(), 14), startX + 70, y + 14, textPaint);
                    canvas.drawText(truncate(t.getDestination(), 14), startX + 160, y + 14, textPaint);
                    canvas.drawText(truncate(t.getVehicle(), 8), startX + 260, y + 14, textPaint);
                    canvas.drawText(truncate(t.getDistance(), 8), startX + 320, y + 14, textPaint);
                    canvas.drawText(truncate(t.getCost(), 8), startX + 380, y + 14, textPaint);
                    canvas.drawText(String.format(Locale.getDefault(), "%.1f", t.getEmission()), startX + 440, y + 14, textPaint);
                    canvas.drawText(truncate(t.getEcoScore(), 6), startX + 490, y + 14, textPaint);

                    y += 20;
                }

                // Footer for final page
                canvas.drawText("Generated by GreenRoute - Page " + pageNumber, startX, pageHeight - 30, textPaint);
                pdfDocument.finishPage(page);

                ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
                pdfDocument.writeTo(outputStream);
                pdfDocument.close();

                String timeStamp = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(new Date());
                String fileName = "GreenRoute_TripReport_" + timeStamp + ".pdf";

                Uri fileUri = saveFileToDocuments(context, fileName, "application/pdf", outputStream.toByteArray());

                if (fileUri != null && callback != null) {
                    callback.onSuccess(fileUri, fileName);
                } else if (callback != null) {
                    callback.onError("Failed to save PDF to Documents folder.");
                }
            } catch (Exception e) {
                Log.e(TAG, "Error generating PDF report", e);
                if (callback != null) callback.onError("PDF Export Error: " + e.getMessage());
            }
        }).start();
    }

    public static void exportCsv(Context context, List<Trip> trips, String userEmail, ExportCallback callback) {
        if (trips == null || trips.isEmpty()) {
            if (callback != null) callback.onError("No trip history available to export.");
            return;
        }

        new Thread(() -> {
            try {
                StringBuilder sb = new StringBuilder();
                sb.append("Date,Source,Destination,Vehicle,Distance,Duration,Fuel,Cost,CO2,EcoScore\n");

                for (Trip t : trips) {
                    sb.append(escapeCsv(t.getDate())).append(",")
                            .append(escapeCsv(t.getSource())).append(",")
                            .append(escapeCsv(t.getDestination())).append(",")
                            .append(escapeCsv(t.getVehicle())).append(",")
                            .append(escapeCsv(t.getDistance())).append(",")
                            .append(escapeCsv(t.getDuration())).append(",")
                            .append(escapeCsv(t.getFuel())).append(",")
                            .append(escapeCsv(t.getCost())).append(",")
                            .append(t.getEmission()).append(",")
                            .append(escapeCsv(t.getEcoScore())).append("\n");
                }

                String timeStamp = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(new Date());
                String fileName = "GreenRoute_TripReport_" + timeStamp + ".csv";

                byte[] bytes = sb.toString().getBytes(StandardCharsets.UTF_8);
                Uri fileUri = saveFileToDocuments(context, fileName, "text/csv", bytes);

                if (fileUri != null && callback != null) {
                    callback.onSuccess(fileUri, fileName);
                } else if (callback != null) {
                    callback.onError("Failed to save CSV to Documents folder.");
                }
            } catch (Exception e) {
                Log.e(TAG, "Error generating CSV report", e);
                if (callback != null) callback.onError("CSV Export Error: " + e.getMessage());
            }
        }).start();
    }

    private static Uri saveFileToDocuments(Context context, String fileName, String mimeType, byte[] bytes) throws IOException {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME, fileName);
            values.put(MediaStore.MediaColumns.MIME_TYPE, mimeType);
            values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOCUMENTS + "/GreenRoute");

            Uri uri = context.getContentResolver().insert(MediaStore.Files.getContentUri("external"), values);
            if (uri != null) {
                try (OutputStream os = context.getContentResolver().openOutputStream(uri)) {
                    if (os != null) {
                        os.write(bytes);
                        os.flush();
                    }
                }
                return uri;
            }
        }

        // Fallback for older API levels
        File docDir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS), "GreenRoute");
        if (!docDir.exists()) {
            docDir.mkdirs();
        }
        File file = new File(docDir, fileName);
        try (FileOutputStream fos = new FileOutputStream(file)) {
            fos.write(bytes);
            fos.flush();
        }
        return FileProvider.getUriForFile(context, context.getPackageName() + ".fileprovider", file);
    }

    public static void shareReportFile(Context context, Uri fileUri, String mimeType) {
        if (context == null || fileUri == null) return;
        Intent shareIntent = new Intent(Intent.ACTION_SEND);
        shareIntent.setType(mimeType);
        shareIntent.putExtra(Intent.EXTRA_STREAM, fileUri);
        shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        context.startActivity(Intent.createChooser(shareIntent, "Share Trip Report"));
    }

    private static String escapeCsv(String str) {
        if (str == null) return "";
        String escaped = str.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }

    private static String truncate(String str, int maxLen) {
        if (str == null) return "";
        if (str.length() <= maxLen) return str;
        return str.substring(0, maxLen - 1) + "…";
    }

    private static double parseNumber(String str) {
        if (str == null || str.isEmpty()) return 0.0;
        try {
            return Double.parseDouble(str.replaceAll("[^0-9.]", ""));
        } catch (Exception e) {
            return 0.0;
        }
    }

    private static int parseStars(String stars) {
        if (stars == null) return 0;
        int count = 0;
        for (int i = 0; i < stars.length(); i++) {
            if (stars.charAt(i) == '★') count++;
        }
        return count;
    }
}
