package com.greenroute.app;

import android.text.TextUtils;
import android.util.Patterns;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import java.util.Map;

public class InputSanitizer {

    /**
     * Sanitize string input to prevent nulls, leading/trailing whitespace, and XSS injection
     */
    @NonNull
    public static String sanitize(@Nullable String input) {
        if (input == null) return "";
        String clean = input.trim();
        // Remove HTML/script tag injections
        clean = clean.replaceAll("<[^>]*>", "");
        return clean;
    }

    /**
     * Validate email format
     */
    public static boolean isValidEmail(@Nullable String email) {
        return email != null && !email.trim().isEmpty() && Patterns.EMAIL_ADDRESS.matcher(email.trim()).matches();
    }

    /**
     * Validate phone format
     */
    public static boolean isValidPhone(@Nullable String phone) {
        return phone != null && !phone.trim().isEmpty() && Patterns.PHONE.matcher(phone.trim()).matches();
    }

    /**
     * Ensure a map contains no null values before writing to Firestore
     */
    public static void sanitizeMap(@NonNull Map<String, Object> map) {
        for (Map.Entry<String, Object> entry : map.entrySet()) {
            if (entry.getValue() == null) {
                map.put(entry.getKey(), "");
            } else if (entry.getValue() instanceof String) {
                map.put(entry.getKey(), sanitize((String) entry.getValue()));
            }
        }
    }
}
