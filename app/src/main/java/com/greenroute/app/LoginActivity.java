package com.greenroute.app;

import android.content.Intent;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.Log;
import android.util.Patterns;
import android.view.MotionEvent;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.view.animation.DecelerateInterpolator;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;

import com.airbnb.lottie.LottieAnimationView;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.tasks.Task;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.card.MaterialCardView;
import com.google.android.material.checkbox.MaterialCheckBox;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;
import com.google.firebase.auth.AuthCredential;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.auth.GoogleAuthProvider;
import com.greenroute.app.auth.AuthPreferences;
import com.greenroute.app.auth.DialogUtils;
import com.greenroute.app.auth.NetworkUtils;
import com.greenroute.app.auth.UserManager;

public class LoginActivity extends AppCompatActivity {

    private static final String TAG = "LoginActivity";
    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long LOCKOUT_DURATION_MS = 60000; // 60 seconds

    private TextInputEditText etEmailOrPhone, etPassword;
    private TextInputLayout tilEmailOrPhone, tilPassword;
    private MaterialCheckBox cbRememberMe;
    private MaterialButton btnLogin, btnGoogleLogin, btnPasskeyLogin;
    private TextView tvForgotPassword, tvCreateAccount;

    private MaterialCardView cardAppIcon, cardLogin;
    private ImageView imgLoginSuccessCheck;
    private View layoutLoginLoading;
    private LottieAnimationView lottieLoading;

    private FirebaseAuth mAuth;
    private GoogleSignInClient mGoogleSignInClient;
    private AuthPreferences authPreferences;
    private UserManager userManager;

    private ActivityResultLauncher<Intent> googleSignInLauncher;

    private int failedAttempts = 0;
    private long lockoutUntil = 0;
    private boolean isAuthenticating = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        mAuth = FirebaseAuth.getInstance();
        authPreferences = new AuthPreferences(this);
        userManager = new UserManager();

        // Check Auto Login
        if (mAuth.getCurrentUser() != null && authPreferences.isAutoLogin()) {
            navigateToHome();
            return;
        }

        setContentView(R.layout.activity_login);

        initViews();
        setupGoogleSignIn();
        setupListeners();
        loadSavedCredentials();
        animateEntrance();
        startLogoFloatingAnimation();
    }

    private void initViews() {
        etEmailOrPhone = findViewById(R.id.etEmailOrPhone);
        etPassword = findViewById(R.id.etPassword);
        tilEmailOrPhone = findViewById(R.id.tilEmailOrPhone);
        tilPassword = findViewById(R.id.tilPassword);
        cbRememberMe = findViewById(R.id.cbRememberMe);
        btnLogin = findViewById(R.id.btnLogin);
        btnGoogleLogin = findViewById(R.id.btnGoogleLogin);
        btnPasskeyLogin = findViewById(R.id.btnPasskeyLogin);
        tvForgotPassword = findViewById(R.id.tvForgotPassword);
        tvCreateAccount = findViewById(R.id.tvCreateAccount);

        cardAppIcon = findViewById(R.id.cardAppIcon);
        cardLogin = findViewById(R.id.cardLogin);
        layoutLoginLoading = findViewById(R.id.layoutLoginLoading);
        lottieLoading = findViewById(R.id.lottieLoading);
        imgLoginSuccessCheck = findViewById(R.id.imgLoginSuccessCheck);
    }

    private void animateEntrance() {
        if (cardAppIcon != null) {
            cardAppIcon.setAlpha(0f);
            cardAppIcon.setScaleX(0.7f);
            cardAppIcon.setScaleY(0.7f);
            cardAppIcon.animate()
                    .alpha(1.0f)
                    .scaleX(1.0f)
                    .scaleY(1.0f)
                    .setDuration(1000)
                    .setInterpolator(new DecelerateInterpolator())
                    .start();
        }

        if (cardLogin != null) {
            cardLogin.setTranslationY(300f);
            cardLogin.setAlpha(0f);
            cardLogin.animate()
                    .translationY(0f)
                    .alpha(1.0f)
                    .setDuration(850)
                    .setInterpolator(new DecelerateInterpolator(1.5f))
                    .start();
        }
    }

    private void startLogoFloatingAnimation() {
        if (cardAppIcon == null) return;
        cardAppIcon.animate()
                .translationYBy(-14f)
                .setDuration(2000)
                .setInterpolator(new android.view.animation.AccelerateDecelerateInterpolator())
                .setListener(new android.animation.AnimatorListenerAdapter() {
                    @Override
                    public void onAnimationEnd(android.animation.Animator animation) {
                        if (cardAppIcon == null) return;
                        cardAppIcon.animate()
                                .translationYBy(14f)
                                .setDuration(2000)
                                .setInterpolator(new android.view.animation.AccelerateDecelerateInterpolator())
                                .setListener(new android.animation.AnimatorListenerAdapter() {
                                    @Override
                                    public void onAnimationEnd(android.animation.Animator animation) {
                                        startLogoFloatingAnimation();
                                    }
                                }).start();
                    }
                }).start();
    }

    private void loadSavedCredentials() {
        if (authPreferences.isRememberMe()) {
            cbRememberMe.setChecked(true);
            etEmailOrPhone.setText(authPreferences.getSavedEmailOrPhone());
            etPassword.setText(authPreferences.getSavedPassword());
        }
    }

    private void setupGoogleSignIn() {
        String webClientId = getString(R.string.default_web_client_id);
        
        GoogleSignInOptions gso = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestIdToken(webClientId)
                .requestEmail()
                .build();

        mGoogleSignInClient = GoogleSignIn.getClient(this, gso);

        googleSignInLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    if (result.getResultCode() == RESULT_OK && result.getData() != null) {
                        Task<GoogleSignInAccount> task = GoogleSignIn.getSignedInAccountFromIntent(result.getData());
                        handleGoogleSignInResult(task);
                    } else {
                        showLoading(false);
                    }
                }
        );
    }

    private void setupListeners() {
        if (btnLogin != null) {
            bindTouchScale(btnLogin);
            btnLogin.setOnClickListener(v -> attemptLogin());
        }

        if (btnGoogleLogin != null) {
            bindTouchScale(btnGoogleLogin);
            btnGoogleLogin.setOnClickListener(v -> {
                if (isAuthenticating) return;
                if (!NetworkUtils.isConnected(this)) {
                    DialogUtils.showNoInternetDialog(this);
                    return;
                }
                showLoading(true);
                Intent signInIntent = mGoogleSignInClient.getSignInIntent();
                googleSignInLauncher.launch(signInIntent);
            });
        }

        if (btnPasskeyLogin != null) {
            bindTouchScale(btnPasskeyLogin);
            btnPasskeyLogin.setOnClickListener(v -> {
                if (isAuthenticating) return;
                DialogUtils.showPasskeyUnavailableDialog(
                        LoginActivity.this,
                        () -> {
                            if (btnGoogleLogin != null) {
                                btnGoogleLogin.performClick();
                            }
                        },
                        () -> {
                            if (etEmailOrPhone != null) {
                                etEmailOrPhone.requestFocus();
                                android.view.inputmethod.InputMethodManager imm =
                                        (android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
                                if (imm != null) {
                                    imm.showSoftInput(etEmailOrPhone, android.view.inputmethod.InputMethodManager.SHOW_IMPLICIT);
                                }
                            }
                        }
                );
            });
        }

        tvForgotPassword.setOnClickListener(v -> {
            if (isAuthenticating) return;
            DialogUtils.showForgotPasswordDialog(LoginActivity.this, mAuth);
        });

        tvCreateAccount.setOnClickListener(v -> {
            if (isAuthenticating) return;
            Intent intent = new Intent(LoginActivity.this, RegisterActivity.class);
            startActivity(intent);
            overridePendingTransition(R.anim.slide_in_right, R.anim.slide_out_left);
        });
    }

    private void bindTouchScale(View view) {
        if (view == null) return;
        view.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_DOWN) {
                v.animate().scaleX(0.96f).scaleY(0.96f).setDuration(100).start();
            } else if (event.getAction() == MotionEvent.ACTION_UP || event.getAction() == MotionEvent.ACTION_CANCEL) {
                v.animate().scaleX(1.0f).scaleY(1.0f).setDuration(100).start();
            }
            return false;
        });
    }

    private void showLoading(boolean loading) {
        this.isAuthenticating = loading;

        if (layoutLoginLoading != null) {
            layoutLoginLoading.setVisibility(loading ? View.VISIBLE : View.GONE);
        }
        if (lottieLoading != null) {
            lottieLoading.setVisibility(loading ? View.VISIBLE : View.GONE);
            if (loading) lottieLoading.playAnimation(); else lottieLoading.cancelAnimation();
        }
        if (imgLoginSuccessCheck != null) {
            imgLoginSuccessCheck.setVisibility(View.GONE);
        }

        if (btnLogin != null) {
            btnLogin.setEnabled(!loading);
        }
        if (btnGoogleLogin != null) {
            btnGoogleLogin.setEnabled(!loading);
        }
        if (btnPasskeyLogin != null) {
            btnPasskeyLogin.setEnabled(!loading);
        }
        if (etEmailOrPhone != null) {
            etEmailOrPhone.setEnabled(!loading);
        }
        if (etPassword != null) {
            etPassword.setEnabled(!loading);
        }
    }

    private void shakeField(TextInputLayout til) {
        if (til == null) return;
        Animation shake = AnimationUtils.loadAnimation(this, R.anim.shake);
        til.startAnimation(shake);
    }

    private void attemptLogin() {
        if (isAuthenticating) return;

        long now = System.currentTimeMillis();
        if (now < lockoutUntil) {
            long remainingSec = (lockoutUntil - now) / 1000;
            DialogUtils.showErrorDialog(this, "Lockout Active", "Too many failed login attempts. Please wait " + remainingSec + " seconds before trying again.");
            return;
        }

        if (!NetworkUtils.isConnected(this)) {
            DialogUtils.showNoInternetDialog(this);
            return;
        }

        String input = etEmailOrPhone.getText() != null ? etEmailOrPhone.getText().toString().trim() : "";
        String password = etPassword.getText() != null ? etPassword.getText().toString().trim() : "";

        if (TextUtils.isEmpty(input)) {
            tilEmailOrPhone.setError("Enter Email or Phone Number");
            shakeField(tilEmailOrPhone);
            return;
        } else {
            tilEmailOrPhone.setError(null);
        }

        if (TextUtils.isEmpty(password)) {
            tilPassword.setError("Enter Password");
            shakeField(tilPassword);
            return;
        } else {
            tilPassword.setError(null);
        }

        String formattedEmail = input;
        if (input.contains("@")) {
            if (!Patterns.EMAIL_ADDRESS.matcher(input).matches()) {
                shakeField(tilEmailOrPhone);
                DialogUtils.showInvalidEmailDialog(this);
                return;
            }
        } else if (TextUtils.isDigitsOnly(input)) {
            formattedEmail = input + "@greenroute.app";
        }

        performEmailLogin(formattedEmail, password);
    }

    private void performEmailLogin(String email, String password) {
        showLoading(true);
        mAuth.signInWithEmailAndPassword(email, password)
                .addOnCompleteListener(this, task -> {
                    if (task.isSuccessful()) {
                        failedAttempts = 0;
                        handleLoginSuccess(email, password);
                    } else {
                        showLoading(false);
                        failedAttempts++;
                        if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
                            lockoutUntil = System.currentTimeMillis() + LOCKOUT_DURATION_MS;
                            DialogUtils.showErrorDialog(LoginActivity.this, "Account Temporarily Locked", "Too many failed login attempts. Account locked for 60 seconds.");
                        } else {
                            shakeField(tilPassword);
                            DialogUtils.showIncorrectCredentialsDialog(LoginActivity.this);
                        }
                    }
                });
    }

    private void handleGoogleSignInResult(Task<GoogleSignInAccount> completedTask) {
        try {
            GoogleSignInAccount account = completedTask.getResult(ApiException.class);
            if (account != null) {
                String idToken = account.getIdToken();
                if (idToken != null) {
                    firebaseAuthWithGoogle(idToken);
                } else {
                    showLoading(false);
                    Toast.makeText(this, "Google Sign-In failed: No ID Token", Toast.LENGTH_LONG).show();
                }
            }
        } catch (ApiException e) {
            showLoading(false);
            String message = "Google Sign-In failed: " + e.getLocalizedMessage();
            if (e.getStatusCode() == 10) {
                message = "Developer Error: Check SHA1 in Firebase Console.";
            }
            DialogUtils.showErrorDialog(this, "Google Sign-In Failed", message);
        }
    }

    private void firebaseAuthWithGoogle(String idToken) {
        AuthCredential credential = GoogleAuthProvider.getCredential(idToken, null);
        mAuth.signInWithCredential(credential)
                .addOnCompleteListener(this, task -> {
                    if (task.isSuccessful()) {
                        FirebaseUser user = mAuth.getCurrentUser();
                        if (user != null) {
                            onGoogleAuthSuccess(user);
                        }
                    } else {
                        showLoading(false);
                        DialogUtils.showErrorDialog(LoginActivity.this, "Authentication Failed", "Unable to sign in with Google. Please try again.");
                    }
                });
    }

    private void onGoogleAuthSuccess(FirebaseUser user) {
        userManager.syncUserOnAuth(user, new UserManager.UserCallback() {
            @Override
            public void onSuccess() {
                handleLoginSuccess(user.getEmail() != null ? user.getEmail() : user.getPhoneNumber(), "");
            }

            @Override
            public void onFailure(Exception e) {
                Log.e(TAG, "Error syncing user document during Google Sign-In", e);
                handleLoginSuccess(user.getEmail() != null ? user.getEmail() : user.getPhoneNumber(), "");
            }
        });
    }

    private void handleLoginSuccess(String identifier, String password) {
        if (cbRememberMe.isChecked()) {
            authPreferences.setRememberMe(true);
            authPreferences.saveCredentials(identifier, password);
        } else {
            authPreferences.setRememberMe(false);
            authPreferences.saveCredentials("", "");
        }
        authPreferences.setAutoLogin(true);

        showLoading(false);
        if (imgLoginSuccessCheck != null) {
            imgLoginSuccessCheck.setVisibility(View.VISIBLE);
            imgLoginSuccessCheck.setScaleX(0f);
            imgLoginSuccessCheck.setScaleY(0f);
            imgLoginSuccessCheck.animate()
                    .scaleX(1.2f)
                    .scaleY(1.2f)
                    .setDuration(350)
                    .withEndAction(() -> imgLoginSuccessCheck.animate()
                            .scaleX(1.0f)
                            .scaleY(1.0f)
                            .setDuration(350)
                            .withEndAction(() -> {
                                Toast.makeText(LoginActivity.this, "Welcome to GreenRoute!", Toast.LENGTH_SHORT).show();
                                navigateToHome();
                            }).start())
                    .start();
        } else {
            navigateToHome();
        }
    }

    private void navigateToHome() {
        FirebaseUser user = mAuth.getCurrentUser();
        if (user != null) {
            FirestoreHelper.invalidateProfileCache(user.getUid());
        }
        Intent intent = new Intent(LoginActivity.this, HomeActivity.class);
        startActivity(intent);
        overridePendingTransition(R.anim.slide_in_right, R.anim.slide_out_left);
        finish();
    }
}
