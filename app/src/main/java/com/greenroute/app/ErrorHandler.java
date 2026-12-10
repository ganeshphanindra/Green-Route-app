package com.greenroute.app;

import android.view.View;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.google.android.material.snackbar.Snackbar;
import com.google.firebase.FirebaseNetworkException;
import com.google.firebase.auth.FirebaseAuthInvalidCredentialsException;
import com.google.firebase.auth.FirebaseAuthInvalidUserException;
import com.google.firebase.auth.FirebaseAuthUserCollisionException;
import com.google.firebase.firestore.FirebaseFirestoreException;

public class ErrorHandler {

    public interface RetryCallback {
        void onRetry();
    }

    /**
     * Parse Firebase and general exceptions to return meaningful user-facing messages
     */
    @NonNull
    public static String getReadableErrorMessage(@Nullable Throwable throwable) {
        if (throwable == null) {
            return "Unable to complete request. Please try again.";
        }

        if (throwable instanceof FirebaseNetworkException) {
            return "No Internet Connection";
        }

        if (throwable instanceof FirebaseFirestoreException) {
            FirebaseFirestoreException fe = (FirebaseFirestoreException) throwable;
            switch (fe.getCode()) {
                case PERMISSION_DENIED:
                    return "Access denied. Please check your account permissions.";
                case NOT_FOUND:
                    return "Requested document was not found.";
                case ALREADY_EXISTS:
                    return "Document already exists.";
                case UNAVAILABLE:
                    return "Service temporarily unavailable. Please retry.";
                case DEADLINE_EXCEEDED:
                    return "Connection timed out. Please try again.";
                case RESOURCE_EXHAUSTED:
                    return "Quota limit reached. Please try again later.";
                default:
                    return "Firestore service error: " + fe.getCode().name();
            }
        }

        if (throwable instanceof FirebaseAuthInvalidUserException) {
            return "Account not found or has been disabled.";
        }

        if (throwable instanceof FirebaseAuthInvalidCredentialsException) {
            return "Invalid credentials. Please verify your details.";
        }

        if (throwable instanceof FirebaseAuthUserCollisionException) {
            return "An account with this email already exists.";
        }

        String msg = throwable.getLocalizedMessage();
        if (msg != null && !msg.trim().isEmpty()) {
            if (msg.contains("NETWORK") || msg.contains("network") || msg.contains("UnknownHost")) {
                return "No Internet Connection";
            }
            return msg;
        }

        return "An unexpected error occurred. Please try again.";
    }

    /**
     * Show a Material Snackbar with meaningful message and optional Retry button
     */
    public static void showSnackbar(@Nullable View rootView, @NonNull String message, @Nullable RetryCallback retryCallback) {
        if (rootView == null) return;
        try {
            Snackbar snackbar = Snackbar.make(rootView, message, Snackbar.LENGTH_LONG);
            if (retryCallback != null) {
                snackbar.setAction("RETRY", v -> retryCallback.onRetry());
            }
            snackbar.show();
        } catch (Exception ignored) {}
    }

    /**
     * Show a Material Snackbar parsed directly from an exception
     */
    public static void showErrorSnackbar(@Nullable View rootView, @Nullable Throwable throwable, @Nullable RetryCallback retryCallback) {
        String message = getReadableErrorMessage(throwable);
        showSnackbar(rootView, message, retryCallback);
    }

    /**
     * Show a success Material Snackbar
     */
    public static void showSuccessSnackbar(@Nullable View rootView, @NonNull String message) {
        if (rootView == null) return;
        try {
            Snackbar.make(rootView, message, Snackbar.LENGTH_SHORT).show();
        } catch (Exception ignored) {}
    }

    // Contextual Error & Success Presets
    public static void showNoInternet(@Nullable View rootView, @Nullable RetryCallback retryCallback) {
        showSnackbar(rootView, "No Internet Connection", retryCallback);
    }

    public static void showUnableToLoadDashboard(@Nullable View rootView, @Nullable RetryCallback retryCallback) {
        showSnackbar(rootView, "Unable to load dashboard", retryCallback);
    }

    public static void showUnableToLoadProfile(@Nullable View rootView, @Nullable RetryCallback retryCallback) {
        showSnackbar(rootView, "Unable to load profile", retryCallback);
    }

    public static void showTripSavedSuccess(@Nullable View rootView) {
        showSuccessSnackbar(rootView, "Trip saved successfully");
    }

    public static void showHistoryLoadedSuccess(@Nullable View rootView) {
        showSuccessSnackbar(rootView, "History loaded successfully");
    }

    public static void showProfileUpdatedSuccess(@Nullable View rootView) {
        showSuccessSnackbar(rootView, "Profile updated");
    }

    public static void showGoogleLoginSuccess(@Nullable View rootView) {
        showSuccessSnackbar(rootView, "Google Login Successful");
    }

    public static void showPhoneVerifiedSuccess(@Nullable View rootView) {
        showSuccessSnackbar(rootView, "Phone Verified");
    }
}
