package com.greenroute.app.auth;

import android.content.Context;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;
import com.google.firebase.auth.FirebaseAuth;

public class DialogUtils {

    public interface DialogCallback {
        void onConfirm();
    }

    public static void showErrorDialog(Context context, String title, String message) {
        showErrorDialog(context, title, message, null);
    }

    public static void showErrorDialog(Context context, String title, String message, DialogCallback callback) {
        if (context == null) return;
        new MaterialAlertDialogBuilder(context)
                .setTitle(title)
                .setMessage(message)
                .setIcon(android.R.drawable.ic_dialog_alert)
                .setPositiveButton("OK", (dialog, which) -> {
                    dialog.dismiss();
                    if (callback != null) callback.onConfirm();
                })
                .show();
    }

    public static void showNoInternetDialog(Context context) {
        showErrorDialog(
                context,
                "No Internet Connection",
                "Unable to connect. Please check your internet connection and try again."
        );
    }

    public static void showInvalidEmailDialog(Context context) {
        showErrorDialog(
                context,
                "Invalid Email/Phone",
                "Please enter a valid email address or phone number."
        );
    }

    public static void showWeakPasswordDialog(Context context) {
        showErrorDialog(
                context,
                "Weak Password",
                "Your password must be at least 8 characters long and meet the strength requirements."
        );
    }

    public static void showInvalidOTPDialog(Context context) {
        showErrorDialog(
                context,
                "Invalid OTP",
                "The 6-digit verification code you entered is incorrect or expired. Please check and try again."
        );
    }

    public static void showIncorrectCredentialsDialog(Context context) {
        showErrorDialog(
                context,
                "Authentication Failed",
                "Incorrect email/phone or password. Please try again."
        );
    }

    public static void showEmailAlreadyExistsDialog(Context context, DialogCallback onSignInClick, DialogCallback onForgotPasswordClick) {
        if (context == null) return;
        new MaterialAlertDialogBuilder(context)
                .setTitle("Account Already Exists")
                .setMessage("An account with this email already exists.")
                .setIcon(android.R.drawable.ic_dialog_info)
                .setPositiveButton("Sign In", (dialog, which) -> {
                    dialog.dismiss();
                    if (onSignInClick != null) onSignInClick.onConfirm();
                })
                .setNegativeButton("Forgot Password", (dialog, which) -> {
                    dialog.dismiss();
                    if (onForgotPasswordClick != null) onForgotPasswordClick.onConfirm();
                })
                .setNeutralButton("Cancel", null)
                .show();
    }

    public static void showPasskeyUnavailableDialog(Context context, DialogCallback onUseGoogle, DialogCallback onUsePassword) {
        if (context == null) return;
        new MaterialAlertDialogBuilder(context)
                .setTitle("Passkey sign-in isn't available yet on this device.")
                .setMessage("Please use Google or your email and password to sign in.")
                .setIcon(android.R.drawable.ic_lock_lock)
                .setPositiveButton("Use Google", (dialog, which) -> {
                    dialog.dismiss();
                    if (onUseGoogle != null) onUseGoogle.onConfirm();
                })
                .setNegativeButton("Use Password", (dialog, which) -> {
                    dialog.dismiss();
                    if (onUsePassword != null) onUsePassword.onConfirm();
                })
                .setNeutralButton("Cancel", null)
                .show();
    }

    public static void showPasskeyFailedDialog(Context context, DialogCallback onTryAgain, DialogCallback onUseGoogle, DialogCallback onUsePassword) {
        if (context == null) return;
        new MaterialAlertDialogBuilder(context)
                .setTitle("Passkey sign-in couldn't be completed.")
                .setMessage("Please try again or select an alternative sign-in method.")
                .setIcon(android.R.drawable.ic_dialog_alert)
                .setPositiveButton("Try Again", (dialog, which) -> {
                    dialog.dismiss();
                    if (onTryAgain != null) onTryAgain.onConfirm();
                })
                .setNegativeButton("Use Google", (dialog, which) -> {
                    dialog.dismiss();
                    if (onUseGoogle != null) onUseGoogle.onConfirm();
                })
                .setNeutralButton("Use Password", (dialog, which) -> {
                    dialog.dismiss();
                    if (onUsePassword != null) onUsePassword.onConfirm();
                })
                .show();
    }

    public static void showForgotPasswordDialog(Context context, FirebaseAuth auth) {
        if (context == null || auth == null) return;

        if (!NetworkUtils.isConnected(context)) {
            showNoInternetDialog(context);
            return;
        }

        TextInputEditText etResetEmail = new TextInputEditText(context);
        etResetEmail.setHint("Enter email or phone number");
        etResetEmail.setInputType(android.text.InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS);

        TextInputLayout til = new TextInputLayout(context, null, com.google.android.material.R.style.Widget_Material3_TextInputLayout_OutlinedBox);
        til.setPadding(40, 20, 40, 0);
        til.addView(etResetEmail);

        new MaterialAlertDialogBuilder(context)
                .setTitle("Reset Your Password")
                .setMessage("Enter your email or phone number to receive a secure password recovery link.")
                .setView(til)
                .setPositiveButton("Continue", (dialog, which) -> {
                    String resetInput = etResetEmail.getText() != null ? etResetEmail.getText().toString().trim() : "";
                    if (!resetInput.isEmpty()) {
                        String emailToReset = resetInput;
                        if (!emailToReset.contains("@") && android.text.TextUtils.isDigitsOnly(emailToReset)) {
                            emailToReset = emailToReset + "@greenroute.app";
                        }
                        
                        auth.sendPasswordResetEmail(emailToReset)
                                .addOnCompleteListener(task -> {
                                    if (task.isSuccessful()) {
                                        showSuccessDialog(context, "Reset Link Sent", "Reset link sent successfully.", null);
                                    } else {
                                        showErrorDialog(context, "Reset Failed", "Unable to send reset link. Please try again.");
                                    }
                                });
                    } else {
                        showErrorDialog(context, "Email Required", "Please enter your registered email address.");
                    }
                })
                .setNegativeButton("Cancel", null)
                .show();
    }

    public static void showSuccessDialog(Context context, String title, String message, DialogCallback callback) {
        if (context == null) return;
        new MaterialAlertDialogBuilder(context)
                .setTitle(title)
                .setMessage(message)
                .setIcon(android.R.drawable.ic_dialog_info)
                .setPositiveButton("Continue", (dialog, which) -> {
                    dialog.dismiss();
                    if (callback != null) callback.onConfirm();
                })
                .setCancelable(false)
                .show();
    }
}
