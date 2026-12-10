package com.greenroute.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.text.Editable;
import android.text.TextUtils;
import android.text.TextWatcher;
import android.util.Log;
import android.util.Patterns;
import android.view.KeyEvent;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.ArrayAdapter;
import android.widget.AutoCompleteTextView;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.FileProvider;
import androidx.transition.TransitionManager;

import com.google.android.gms.auth.api.phone.SmsRetriever;
import com.google.android.gms.auth.api.phone.SmsRetrieverClient;
import com.google.android.gms.common.api.CommonStatusCodes;
import com.google.android.gms.common.api.Status;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.card.MaterialCardView;
import com.google.android.material.checkbox.MaterialCheckBox;
import com.google.android.material.progressindicator.LinearProgressIndicator;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;
import com.google.firebase.FirebaseException;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthInvalidCredentialsException;
import com.google.firebase.auth.FirebaseAuthUserCollisionException;
import com.google.firebase.auth.FirebaseAuthWeakPasswordException;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.auth.PhoneAuthCredential;
import com.google.firebase.auth.PhoneAuthOptions;
import com.google.firebase.auth.PhoneAuthProvider;
import com.greenroute.app.auth.AuthPreferences;
import com.greenroute.app.auth.ConfettiView;
import com.greenroute.app.auth.DialogUtils;
import com.greenroute.app.auth.NetworkUtils;
import com.greenroute.app.auth.PasswordStrengthUtils;
import com.greenroute.app.auth.UserManager;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import de.hdodenhof.circleimageview.CircleImageView;

public class RegisterActivity extends AppCompatActivity {

    // Step indicators
    private TextView tvStep1Badge, tvStep2Badge, tvStep3Badge;

    // Step 1 Views
    private LinearLayout layoutStep1, layoutEmailFields, layoutPhoneFields;
    private RadioGroup rgVerificationMethod;
    private RadioButton rbMethodEmail, rbMethodPhone;
    private MaterialCardView cardMethodEmail, cardMethodPhone;
    private TextView tvMethodEmailTitle, tvMethodPhoneTitle;

    private AutoCompleteTextView actvCountryCode;
    private TextInputEditText etRegEmail, etRegPassword, etRegConfirmPassword, etRegPhone;
    private TextInputLayout tilRegEmail, tilRegPassword, tilRegConfirmPassword, tilRegPhone, tilCountryCode;
    private MaterialButton btnCreateAccount, btnSendOtp;

    // Password Strength Views
    private LinearLayout layoutPasswordStrength;
    private TextView tvPasswordStrengthLabel;
    private LinearProgressIndicator progressPasswordStrength;
    private TextView tvCheckMinLength, tvCheckUppercase, tvCheckLowercase, tvCheckNumber, tvCheckSpecial;

    // Step 2 Views
    private LinearLayout layoutStep2, layoutStep2Email, layoutStep2Phone;
    private TextView tvEmailSentNotice, tvPhoneSentNotice, tvOtpTimer, btnResendOtp;
    private EditText etOtpCode;
    private TextInputEditText etOtp1, etOtp2, etOtp3, etOtp4, etOtp5, etOtp6;
    private ImageView imgOtpSuccessCheck;
    private MaterialButton btnRefreshVerification, btnVerifyOtp;

    // Step 3 Views
    private LinearLayout layoutStep3;
    private CircleImageView imgProfilePicture;
    private MaterialCardView btnCameraBadge;
    private ImageView imgProfilePictureSuccess;
    private LinearProgressIndicator progressProfilePictureUpload;
    private TextView tvAddPhoto;
    private ConfettiView confettiView;

    private TextInputEditText etProfileUsername, etProfileAge, etProfileCity, etProfileCountry;
    private TextInputLayout tilProfileUsername, tilProfileAge, tilProfileCity, tilProfileCountry;
    private AutoCompleteTextView actvGender;
    private MaterialCheckBox cbAcceptTerms;
    private MaterialButton btnFinishRegistration;
    private TextView tvToLogin;

    // Firebase & Helpers
    private FirebaseAuth mAuth;
    private UserManager userManager;
    private AuthPreferences authPreferences;

    private String selectedMethod = "EMAIL"; // "EMAIL" or "PHONE"
    private String lastUsedPhone = "";
    private String verificationId;
    private PhoneAuthProvider.ForceResendingToken resendToken;
    private CountDownTimer otpTimer;
    private Handler emailCheckHandler;
    private Runnable emailCheckRunnable;

    // Profile Picture Picker & Storage
    private Uri tempCameraImageUri;
    private Bitmap selectedProfileBitmap;
    private String uploadedProfileImageUrl = "";

    private BroadcastReceiver smsReceiver;
    private ActivityResultLauncher<Intent> cameraLauncher;
    private ActivityResultLauncher<String> galleryLauncher;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_register);

        mAuth = FirebaseAuth.getInstance();
        userManager = new UserManager();
        authPreferences = new AuthPreferences(this);

        initViews();
        setupOtpBoxes();
        setupCountryCodeDropdown();
        setupGenderDropdown();
        setupImagePickerLaunchers();
        setupListeners();
        showStep(1);
        selectVerificationMethod("EMAIL");
    }

    private void initViews() {
        // Badges
        tvStep1Badge = findViewById(R.id.tvStep1Badge);
        tvStep2Badge = findViewById(R.id.tvStep2Badge);
        tvStep3Badge = findViewById(R.id.tvStep3Badge);

        // Step 1
        layoutStep1 = findViewById(R.id.layoutStep1);
        layoutEmailFields = findViewById(R.id.layoutEmailFields);
        layoutPhoneFields = findViewById(R.id.layoutPhoneFields);
        rgVerificationMethod = findViewById(R.id.rgVerificationMethod);
        rbMethodEmail = findViewById(R.id.rbMethodEmail);
        rbMethodPhone = findViewById(R.id.rbMethodPhone);

        cardMethodEmail = findViewById(R.id.cardMethodEmail);
        cardMethodPhone = findViewById(R.id.cardMethodPhone);
        tvMethodEmailTitle = findViewById(R.id.tvMethodEmailTitle);
        tvMethodPhoneTitle = findViewById(R.id.tvMethodPhoneTitle);

        actvCountryCode = findViewById(R.id.actvCountryCode);
        tilCountryCode = findViewById(R.id.tilCountryCode);

        etRegEmail = findViewById(R.id.etRegEmail);
        etRegPassword = findViewById(R.id.etRegPassword);
        etRegConfirmPassword = findViewById(R.id.etRegConfirmPassword);
        etRegPhone = findViewById(R.id.etRegPhone);

        tilRegEmail = findViewById(R.id.tilRegEmail);
        tilRegPassword = findViewById(R.id.tilRegPassword);
        tilRegConfirmPassword = findViewById(R.id.tilRegConfirmPassword);
        tilRegPhone = findViewById(R.id.tilRegPhone);

        btnCreateAccount = findViewById(R.id.btnCreateAccount);
        btnSendOtp = findViewById(R.id.btnSendOtp);

        // Password Strength
        layoutPasswordStrength = findViewById(R.id.layoutPasswordStrength);
        tvPasswordStrengthLabel = findViewById(R.id.tvPasswordStrengthLabel);
        progressPasswordStrength = findViewById(R.id.progressPasswordStrength);
        tvCheckMinLength = findViewById(R.id.tvCheckMinLength);
        tvCheckUppercase = findViewById(R.id.tvCheckUppercase);
        tvCheckLowercase = findViewById(R.id.tvCheckLowercase);
        tvCheckNumber = findViewById(R.id.tvCheckNumber);
        tvCheckSpecial = findViewById(R.id.tvCheckSpecial);

        // Step 2
        layoutStep2 = findViewById(R.id.layoutStep2);
        layoutStep2Email = findViewById(R.id.layoutStep2Email);
        layoutStep2Phone = findViewById(R.id.layoutStep2Phone);
        tvEmailSentNotice = findViewById(R.id.tvEmailSentNotice);
        tvPhoneSentNotice = findViewById(R.id.tvPhoneSentNotice);
        tvOtpTimer = findViewById(R.id.tvOtpTimer);
        btnResendOtp = findViewById(R.id.btnResendOtp);
        etOtpCode = findViewById(R.id.etOtpCode);

        etOtp1 = findViewById(R.id.etOtp1);
        etOtp2 = findViewById(R.id.etOtp2);
        etOtp3 = findViewById(R.id.etOtp3);
        etOtp4 = findViewById(R.id.etOtp4);
        etOtp5 = findViewById(R.id.etOtp5);
        etOtp6 = findViewById(R.id.etOtp6);
        imgOtpSuccessCheck = findViewById(R.id.imgOtpSuccessCheck);

        btnRefreshVerification = findViewById(R.id.btnRefreshVerification);
        btnVerifyOtp = findViewById(R.id.btnVerifyOtp);

        // Step 3
        layoutStep3 = findViewById(R.id.layoutStep3);
        imgProfilePicture = findViewById(R.id.imgProfilePicture);
        btnCameraBadge = findViewById(R.id.btnCameraBadge);
        imgProfilePictureSuccess = findViewById(R.id.imgProfilePictureSuccess);
        progressProfilePictureUpload = findViewById(R.id.progressProfilePictureUpload);
        tvAddPhoto = findViewById(R.id.tvAddPhoto);

        etProfileUsername = findViewById(R.id.etProfileUsername);
        etProfileAge = findViewById(R.id.etProfileAge);
        etProfileCity = findViewById(R.id.etProfileCity);
        etProfileCountry = findViewById(R.id.etProfileCountry);

        tilProfileUsername = findViewById(R.id.tilProfileUsername);
        tilProfileAge = findViewById(R.id.tilProfileAge);
        tilProfileCity = findViewById(R.id.tilProfileCity);
        tilProfileCountry = findViewById(R.id.tilProfileCountry);

        actvGender = findViewById(R.id.actvGender);
        cbAcceptTerms = findViewById(R.id.cbAcceptTerms);
        btnFinishRegistration = findViewById(R.id.btnFinishRegistration);
        tvToLogin = findViewById(R.id.tvToLogin);
        confettiView = findViewById(R.id.confettiView);
    }

    private void setupOtpBoxes() {
        if (etOtp1 == null) return;

        TextInputEditText[] boxes = new TextInputEditText[]{etOtp1, etOtp2, etOtp3, etOtp4, etOtp5, etOtp6};

        for (int i = 0; i < boxes.length; i++) {
            final int index = i;

            boxes[i].addTextChangedListener(new TextWatcher() {
                @Override
                public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

                @Override
                public void onTextChanged(CharSequence s, int start, int before, int count) {}

                @Override
                public void afterTextChanged(Editable s) {
                    if (s.length() == 1 && index < boxes.length - 1) {
                        boxes[index + 1].requestFocus();
                    }
                    syncOtpCode(boxes);
                }
            });

            boxes[i].setOnKeyListener((v, keyCode, event) -> {
                if (keyCode == KeyEvent.KEYCODE_DEL && event.getAction() == KeyEvent.ACTION_DOWN) {
                    if (boxes[index].getText().length() == 0 && index > 0) {
                        boxes[index - 1].requestFocus();
                        boxes[index - 1].setText("");
                        return true;
                    }
                }
                return false;
            });
        }
    }

    private void syncOtpCode(TextInputEditText[] boxes) {
        StringBuilder sb = new StringBuilder();
        for (TextInputEditText box : boxes) {
            if (box != null && box.getText() != null) {
                sb.append(box.getText().toString());
            }
        }
        String fullCode = sb.toString();
        if (etOtpCode != null) {
            etOtpCode.setText(fullCode);
        }

        if (fullCode.length() == 6) {
            processStep2VerifyOtp();
        }
    }

    private void fillOtpBoxes(String code) {
        if (code == null || code.length() < 6) return;
        TextInputEditText[] boxes = new TextInputEditText[]{etOtp1, etOtp2, etOtp3, etOtp4, etOtp5, etOtp6};
        for (int i = 0; i < 6 && i < boxes.length; i++) {
            if (boxes[i] != null) {
                boxes[i].setText(String.valueOf(code.charAt(i)));
            }
        }
        if (etOtpCode != null) {
            etOtpCode.setText(code);
        }
    }

    private void setupCountryCodeDropdown() {
        if (actvCountryCode != null) {
            String[] countryCodes = new String[]{
                    "+91 (India)", "+1 (US/Canada)", "+44 (UK)", "+61 (Australia)",
                    "+971 (UAE)", "+65 (Singapore)", "+49 (Germany)", "+33 (France)"
            };
            ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_dropdown_item_1line, countryCodes);
            actvCountryCode.setAdapter(adapter);
            actvCountryCode.setText("+91", false);
        }
    }

    private void setupGenderDropdown() {
        String[] genders = getResources().getStringArray(R.array.gender_options);
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_dropdown_item_1line, genders);
        actvGender.setAdapter(adapter);
    }

    private void setupImagePickerLaunchers() {
        // Camera launcher using FileProvider
        cameraLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    if (result.getResultCode() == RESULT_OK && tempCameraImageUri != null) {
                        processSelectedImageUri(tempCameraImageUri);
                    }
                }
        );

        // Gallery launcher
        galleryLauncher = registerForActivityResult(
                new ActivityResultContracts.GetContent(),
                uri -> {
                    if (uri != null) {
                        processSelectedImageUri(uri);
                    }
                }
        );
    }

    private void showProfilePictureBottomSheet() {
        BottomSheetDialog dialog = new BottomSheetDialog(this);
        View view = LayoutInflater.from(this).inflate(R.layout.layout_profile_picture_bottom_sheet, null);
        dialog.setContentView(view);

        View btnOptionCamera = view.findViewById(R.id.btnOptionCamera);
        View btnOptionGallery = view.findViewById(R.id.btnOptionGallery);
        View btnOptionRemove = view.findViewById(R.id.btnOptionRemove);

        btnOptionCamera.setOnClickListener(v -> {
            dialog.dismiss();
            launchCamera();
        });

        btnOptionGallery.setOnClickListener(v -> {
            dialog.dismiss();
            galleryLauncher.launch("image/*");
        });

        btnOptionRemove.setOnClickListener(v -> {
            dialog.dismiss();
            selectedProfileBitmap = null;
            uploadedProfileImageUrl = "";
            if (imgProfilePicture != null) {
                imgProfilePicture.setImageResource(R.drawable.ic_account_circle_rounded);
            }
            Toast.makeText(RegisterActivity.this, "Default avatar restored", Toast.LENGTH_SHORT).show();
        });

        dialog.show();
    }

    private void launchCamera() {
        try {
            File photoFile = new File(getCacheDir(), "camera_profile_temp.jpg");
            tempCameraImageUri = FileProvider.getUriForFile(
                    this,
                    getPackageName() + ".fileprovider",
                    photoFile
            );

            Intent cameraIntent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            cameraIntent.putExtra(MediaStore.EXTRA_OUTPUT, tempCameraImageUri);
            cameraLauncher.launch(cameraIntent);
        } catch (Exception e) {
            Toast.makeText(this, "Could not open camera: " + e.getLocalizedMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private void processSelectedImageUri(Uri uri) {
        try {
            InputStream inputStream = getContentResolver().openInputStream(uri);
            Bitmap rawBitmap = BitmapFactory.decodeStream(inputStream);
            if (inputStream != null) inputStream.close();

            if (rawBitmap != null) {
                Bitmap circularBitmap = createCircularCompressedBitmap(rawBitmap);
                selectedProfileBitmap = circularBitmap;
                if (imgProfilePicture != null) {
                    imgProfilePicture.setImageBitmap(circularBitmap);
                }
            }
        } catch (Exception e) {
            Toast.makeText(this, "Failed to load image: " + e.getLocalizedMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private Bitmap createCircularCompressedBitmap(Bitmap source) {
        int width = source.getWidth();
        int height = source.getHeight();
        int size = Math.min(width, height);

        int x = (width - size) / 2;
        int y = (height - size) / 2;

        Bitmap croppedSquare = Bitmap.createBitmap(source, x, y, size, size);
        Bitmap circularBitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);

        Canvas canvas = new Canvas(circularBitmap);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);

        Rect rect = new Rect(0, 0, size, size);
        canvas.drawARGB(0, 0, 0, 0);
        canvas.drawCircle(size / 2f, size / 2f, size / 2f, paint);

        paint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_IN));
        canvas.drawBitmap(croppedSquare, rect, rect, paint);

        return circularBitmap;
    }

    private void bindButtonScale(View button) {
        if (button == null) return;
        button.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_DOWN) {
                v.animate().scaleX(0.96f).scaleY(0.96f).setDuration(100).start();
            } else if (event.getAction() == MotionEvent.ACTION_UP || event.getAction() == MotionEvent.ACTION_CANCEL) {
                v.animate().scaleX(1.0f).scaleY(1.0f).setDuration(100).start();
            }
            return false;
        });
    }

    private void shakeField(TextInputLayout til) {
        if (til == null) return;
        Animation shake = AnimationUtils.loadAnimation(this, R.anim.shake);
        til.startAnimation(shake);
    }

    private void setupListeners() {
        // Card and Radio Click Listeners for instant switching
        if (cardMethodEmail != null) {
            cardMethodEmail.setOnClickListener(v -> selectVerificationMethod("EMAIL"));
        }
        if (cardMethodPhone != null) {
            cardMethodPhone.setOnClickListener(v -> selectVerificationMethod("PHONE"));
        }
        if (rbMethodEmail != null) {
            rbMethodEmail.setOnClickListener(v -> selectVerificationMethod("EMAIL"));
        }
        if (rbMethodPhone != null) {
            rbMethodPhone.setOnClickListener(v -> selectVerificationMethod("PHONE"));
        }

        bindButtonScale(btnCreateAccount);
        bindButtonScale(btnSendOtp);
        bindButtonScale(btnRefreshVerification);
        bindButtonScale(btnVerifyOtp);
        bindButtonScale(btnFinishRegistration);

        // Step 1: Password Strength Listener
        if (etRegPassword != null) {
            etRegPassword.addTextChangedListener(new TextWatcher() {
                @Override
                public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

                @Override
                public void onTextChanged(CharSequence s, int start, int before, int count) {
                    updatePasswordStrength(s.toString());
                }

                @Override
                public void afterTextChanged(Editable s) {}
            });
        }

        // Step 1: Create Account with Email
        btnCreateAccount.setOnClickListener(v -> processStep1Email());

        // Step 1: Send OTP for Phone
        btnSendOtp.setOnClickListener(v -> processStep1Phone());

        // Step 2: Refresh Email Verification
        btnRefreshVerification.setOnClickListener(v -> checkEmailVerificationState(true));

        // Step 2: Verify Phone OTP
        btnVerifyOtp.setOnClickListener(v -> processStep2VerifyOtp());

        // Step 2: Resend OTP
        btnResendOtp.setOnClickListener(v -> {
            if (resendToken != null && !TextUtils.isEmpty(lastUsedPhone)) {
                sendPhoneOtp(lastUsedPhone, resendToken);
            }
        });

        // Step 3 Profile Picture Bottom Sheet Trigger
        if (imgProfilePicture != null) {
            imgProfilePicture.setOnClickListener(v -> showProfilePictureBottomSheet());
        }
        if (btnCameraBadge != null) {
            btnCameraBadge.setOnClickListener(v -> showProfilePictureBottomSheet());
        }
        if (tvAddPhoto != null) {
            tvAddPhoto.setOnClickListener(v -> showProfilePictureBottomSheet());
        }

        // Step 3: Finish Registration
        btnFinishRegistration.setOnClickListener(v -> processStep3Finish());

        // Navigate to Login
        tvToLogin.setOnClickListener(v -> finish());
    }

    private void updatePasswordStrength(String password) {
        if (layoutPasswordStrength == null) return;

        if (TextUtils.isEmpty(password)) {
            layoutPasswordStrength.setVisibility(View.GONE);
            return;
        }

        layoutPasswordStrength.setVisibility(View.VISIBLE);
        PasswordStrengthUtils.PasswordCriteria criteria = PasswordStrengthUtils.evaluateCriteria(password);
        PasswordStrengthUtils.StrengthLevel strength = PasswordStrengthUtils.calculateStrength(criteria);

        if (tvPasswordStrengthLabel != null) {
            tvPasswordStrengthLabel.setText(strength.getLabel());
            tvPasswordStrengthLabel.setTextColor(strength.getColor());
        }

        if (progressPasswordStrength != null) {
            progressPasswordStrength.setProgress(strength.getProgressPercentage());
            progressPasswordStrength.setIndicatorColor(strength.getColor());
        }

        updateCriteriaCheck(tvCheckMinLength, "Min 8 characters", criteria.minLength);
        updateCriteriaCheck(tvCheckUppercase, "Uppercase letter", criteria.hasUppercase);
        updateCriteriaCheck(tvCheckLowercase, "Lowercase letter", criteria.hasLowercase);
        updateCriteriaCheck(tvCheckNumber, "Number", criteria.hasNumber);
        updateCriteriaCheck(tvCheckSpecial, "Special character", criteria.hasSpecialChar);
    }

    private void updateCriteriaCheck(TextView tv, String label, boolean met) {
        if (tv == null) return;
        if (met) {
            tv.setText("✓ " + label);
            tv.setTextColor(Color.parseColor("#0F9D58"));
        } else {
            tv.setText("✗ " + label);
            tv.setTextColor(Color.parseColor("#9E9E9E"));
        }
    }

    private void selectVerificationMethod(String method) {
        this.selectedMethod = method;
        if ("EMAIL".equalsIgnoreCase(method)) {
            if (rbMethodEmail != null) rbMethodEmail.setChecked(true);
            if (rbMethodPhone != null) rbMethodPhone.setChecked(false);

            if (cardMethodEmail != null) {
                cardMethodEmail.setCardBackgroundColor(Color.parseColor("#F4FBF7"));
                cardMethodEmail.setStrokeColor(getResources().getColor(R.color.primary));
                cardMethodEmail.setStrokeWidth(4);
            }
            if (tvMethodEmailTitle != null) {
                tvMethodEmailTitle.setTextColor(getResources().getColor(R.color.primary));
            }

            if (cardMethodPhone != null) {
                cardMethodPhone.setCardBackgroundColor(Color.parseColor("#FFFFFF"));
                cardMethodPhone.setStrokeColor(getResources().getColor(R.color.divider));
                cardMethodPhone.setStrokeWidth(2);
            }
            if (tvMethodPhoneTitle != null) {
                tvMethodPhoneTitle.setTextColor(getResources().getColor(R.color.text_primary));
            }

            layoutEmailFields.setVisibility(View.VISIBLE);
            layoutPhoneFields.setVisibility(View.GONE);
        } else {
            if (rbMethodEmail != null) rbMethodEmail.setChecked(false);
            if (rbMethodPhone != null) rbMethodPhone.setChecked(true);

            if (cardMethodPhone != null) {
                cardMethodPhone.setCardBackgroundColor(Color.parseColor("#F4FBF7"));
                cardMethodPhone.setStrokeColor(getResources().getColor(R.color.primary));
                cardMethodPhone.setStrokeWidth(4);
            }
            if (tvMethodPhoneTitle != null) {
                tvMethodPhoneTitle.setTextColor(getResources().getColor(R.color.primary));
            }

            if (cardMethodEmail != null) {
                cardMethodEmail.setCardBackgroundColor(Color.parseColor("#FFFFFF"));
                cardMethodEmail.setStrokeColor(getResources().getColor(R.color.divider));
                cardMethodEmail.setStrokeWidth(2);
            }
            if (tvMethodEmailTitle != null) {
                tvMethodEmailTitle.setTextColor(getResources().getColor(R.color.text_primary));
            }

            layoutEmailFields.setVisibility(View.GONE);
            layoutPhoneFields.setVisibility(View.VISIBLE);
        }
    }

    private void showStep(int step) {
        if (layoutStep1 != null && layoutStep1.getParent() instanceof ViewGroup) {
            TransitionManager.beginDelayedTransition((ViewGroup) layoutStep1.getParent());
        }

        layoutStep1.setVisibility(step == 1 ? View.VISIBLE : View.GONE);
        layoutStep2.setVisibility(step == 2 ? View.VISIBLE : View.GONE);
        layoutStep3.setVisibility(step == 3 ? View.VISIBLE : View.GONE);

        // Update step badges
        updateBadge(tvStep1Badge, step >= 1);
        updateBadge(tvStep2Badge, step >= 2);
        updateBadge(tvStep3Badge, step >= 3);
    }

    private void updateBadge(TextView badge, boolean active) {
        if (active) {
            badge.setBackgroundResource(R.drawable.bg_green_gradient_button);
            badge.setTextColor(getResources().getColor(R.color.white));
        } else {
            badge.setBackgroundResource(R.drawable.bg_rounded_card);
            badge.setTextColor(getResources().getColor(R.color.textSecondary));
        }
    }

    // ==================== STEP 1 LOGIC ====================
    private void processStep1Email() {
        if (!NetworkUtils.isConnected(this)) {
            DialogUtils.showNoInternetDialog(this);
            return;
        }

        String email = etRegEmail.getText() != null ? etRegEmail.getText().toString().trim() : "";
        String password = etRegPassword.getText() != null ? etRegPassword.getText().toString().trim() : "";
        String confirmPassword = etRegConfirmPassword.getText() != null ? etRegConfirmPassword.getText().toString().trim() : "";

        if (TextUtils.isEmpty(email) || !Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            shakeField(tilRegEmail);
            DialogUtils.showInvalidEmailDialog(this);
            return;
        }

        if (TextUtils.isEmpty(password) || password.length() < 8) {
            shakeField(tilRegPassword);
            DialogUtils.showWeakPasswordDialog(this);
            return;
        }

        if (!password.equals(confirmPassword)) {
            shakeField(tilRegConfirmPassword);
            DialogUtils.showErrorDialog(this, "Password Mismatch", "Passwords do not match. Please enter the same password in both fields.");
            return;
        }

        mAuth.createUserWithEmailAndPassword(email, password)
                .addOnCompleteListener(this, task -> {
                    if (task.isSuccessful()) {
                        FirebaseUser user = mAuth.getCurrentUser();
                        if (user != null) {
                            user.sendEmailVerification().addOnCompleteListener(verifTask -> {
                                tvEmailSentNotice.setText("Verification email sent to " + email + ". Please check your inbox and click the verification link.");
                                layoutStep2Email.setVisibility(View.VISIBLE);
                                layoutStep2Phone.setVisibility(View.GONE);
                                showStep(2);
                                startEmailVerificationPolling();
                            });
                        }
                    } else {
                        Exception e = task.getException();
                        if (e instanceof FirebaseAuthUserCollisionException) {
                            DialogUtils.showEmailAlreadyExistsDialog(
                                    RegisterActivity.this,
                                    () -> finish(),
                                    () -> DialogUtils.showForgotPasswordDialog(RegisterActivity.this, mAuth)
                            );
                        } else if (e instanceof FirebaseAuthWeakPasswordException) {
                            DialogUtils.showWeakPasswordDialog(RegisterActivity.this);
                        } else if (e instanceof FirebaseAuthInvalidCredentialsException) {
                            DialogUtils.showInvalidEmailDialog(RegisterActivity.this);
                        } else {
                            String msg = e != null ? e.getMessage() : "Failed to create account.";
                            DialogUtils.showErrorDialog(RegisterActivity.this, "Registration Error", msg);
                        }
                    }
                });
    }

    private void processStep1Phone() {
        if (!NetworkUtils.isConnected(this)) {
            DialogUtils.showNoInternetDialog(this);
            return;
        }

        String phoneInput = etRegPhone.getText() != null ? etRegPhone.getText().toString().trim() : "";
        if (TextUtils.isEmpty(phoneInput)) {
            DialogUtils.showErrorDialog(this, "Phone Number Required", "Please enter your mobile phone number.");
            return;
        }

        String fullPhone;
        if (phoneInput.startsWith("+")) {
            fullPhone = phoneInput;
        } else {
            String codeStr = "+91";
            if (actvCountryCode != null && actvCountryCode.getText() != null) {
                String rawCode = actvCountryCode.getText().toString().trim();
                if (!TextUtils.isEmpty(rawCode)) {
                    if (rawCode.contains(" ")) {
                        codeStr = rawCode.split(" ")[0];
                    } else {
                        codeStr = rawCode;
                    }
                }
            }
            fullPhone = codeStr + phoneInput;
        }

        if (fullPhone.length() < 9) {
            DialogUtils.showErrorDialog(this, "Invalid Phone Number", "Please enter a valid mobile phone number.");
            return;
        }

        lastUsedPhone = fullPhone;
        startSmsRetriever();
        sendPhoneOtp(fullPhone, null);
    }

    private void startSmsRetriever() {
        try {
            SmsRetrieverClient client = SmsRetriever.getClient(this);
            client.startSmsRetriever().addOnSuccessListener(aVoid -> registerSmsReceiver());
        } catch (Exception ignored) {}
    }

    private void registerSmsReceiver() {
        if (smsReceiver != null) return;
        smsReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (SmsRetriever.SMS_RETRIEVED_ACTION.equals(intent.getAction())) {
                    Bundle extras = intent.getExtras();
                    if (extras != null) {
                        Status status = (Status) extras.get(SmsRetriever.EXTRA_STATUS);
                        if (status != null && status.getStatusCode() == CommonStatusCodes.SUCCESS) {
                            String message = (String) extras.get(SmsRetriever.EXTRA_SMS_MESSAGE);
                            if (message != null) {
                                Pattern pattern = Pattern.compile("\\d{6}");
                                Matcher matcher = pattern.matcher(message);
                                if (matcher.find()) {
                                    String otp = matcher.group(0);
                                    fillOtpBoxes(otp);
                                }
                            }
                        }
                    }
                }
            }
        };

        IntentFilter filter = new IntentFilter(SmsRetriever.SMS_RETRIEVED_ACTION);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(smsReceiver, filter, Context.RECEIVER_EXPORTED);
        } else {
            registerReceiver(smsReceiver, filter);
        }
    }

    private void sendPhoneOtp(String phone, PhoneAuthProvider.ForceResendingToken token) {
        PhoneAuthOptions.Builder builder = PhoneAuthOptions.newBuilder(mAuth)
                .setPhoneNumber(phone)
                .setTimeout(60L, TimeUnit.SECONDS)
                .setActivity(this)
                .setCallbacks(new PhoneAuthProvider.OnVerificationStateChangedCallbacks() {
                    @Override
                    public void onVerificationCompleted(@NonNull PhoneAuthCredential credential) {
                        if (credential.getSmsCode() != null) {
                            fillOtpBoxes(credential.getSmsCode());
                        }
                        signInWithPhoneCredential(credential);
                    }

                    @Override
                    public void onVerificationFailed(@NonNull FirebaseException e) {
                        DialogUtils.showErrorDialog(RegisterActivity.this, "Verification Failed", e.getLocalizedMessage());
                    }

                    @Override
                    public void onCodeSent(@NonNull String verifId, @NonNull PhoneAuthProvider.ForceResendingToken forceResendingToken) {
                        verificationId = verifId;
                        resendToken = forceResendingToken;

                        tvPhoneSentNotice.setText("Enter the 6-digit OTP code sent to " + phone);
                        layoutStep2Email.setVisibility(View.GONE);
                        layoutStep2Phone.setVisibility(View.VISIBLE);
                        showStep(2);
                        startOtpCountdown();
                    }
                });

        if (token != null) {
            builder.setForceResendingToken(token);
        }

        PhoneAuthProvider.verifyPhoneNumber(builder.build());
    }

    // ==================== STEP 2 LOGIC ====================
    private void startEmailVerificationPolling() {
        emailCheckHandler = new Handler(Looper.getMainLooper());
        emailCheckRunnable = new Runnable() {
            @Override
            public void run() {
                checkEmailVerificationState(false);
            }
        };
        emailCheckHandler.postDelayed(emailCheckRunnable, 3000);
    }

    private void checkEmailVerificationState(boolean manualClick) {
        FirebaseUser user = mAuth.getCurrentUser();
        if (user != null) {
            user.reload().addOnCompleteListener(task -> {
                if (user.isEmailVerified()) {
                    if (emailCheckHandler != null && emailCheckRunnable != null) {
                        emailCheckHandler.removeCallbacks(emailCheckRunnable);
                    }
                    Toast.makeText(RegisterActivity.this, "Email verified successfully!", Toast.LENGTH_SHORT).show();
                    showStep(3);
                } else if (manualClick) {
                    Toast.makeText(RegisterActivity.this, "Email not verified yet. Please check your inbox.", Toast.LENGTH_SHORT).show();
                    if (emailCheckHandler != null && emailCheckRunnable != null) {
                        emailCheckHandler.postDelayed(emailCheckRunnable, 3000);
                    }
                } else {
                    if (emailCheckHandler != null && emailCheckRunnable != null) {
                        emailCheckHandler.postDelayed(emailCheckRunnable, 3000);
                    }
                }
            });
        }
    }

    private void startOtpCountdown() {
        btnResendOtp.setEnabled(false);
        btnResendOtp.setTextColor(getResources().getColor(R.color.textSecondary));

        if (otpTimer != null) {
            otpTimer.cancel();
        }

        otpTimer = new CountDownTimer(60000, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                tvOtpTimer.setText("Resend OTP in " + (millisUntilFinished / 1000) + "s");
            }

            @Override
            public void onFinish() {
                tvOtpTimer.setText("Didn't receive code?");
                btnResendOtp.setEnabled(true);
                btnResendOtp.setTextColor(getResources().getColor(R.color.primary));
            }
        }.start();
    }

    private void processStep2VerifyOtp() {
        if (!NetworkUtils.isConnected(this)) {
            DialogUtils.showNoInternetDialog(this);
            return;
        }

        String code = etOtpCode != null && etOtpCode.getText() != null ? etOtpCode.getText().toString().trim() : "";
        if (TextUtils.isEmpty(code) || code.length() < 6) {
            DialogUtils.showInvalidOTPDialog(this);
            return;
        }

        if (verificationId == null) {
            DialogUtils.showInvalidOTPDialog(this);
            return;
        }

        PhoneAuthCredential credential = PhoneAuthProvider.getCredential(verificationId, code);
        signInWithPhoneCredential(credential);
    }

    private void signInWithPhoneCredential(PhoneAuthCredential credential) {
        mAuth.signInWithCredential(credential)
                .addOnCompleteListener(this, task -> {
                    if (task.isSuccessful()) {
                        FirebaseUser user = mAuth.getCurrentUser();
                        if (user != null && userManager != null) {
                            userManager.syncUserOnAuth(user, new UserManager.UserCallback() {
                                @Override
                                public void onSuccess() {
                                    if (otpTimer != null) otpTimer.cancel();
                                    triggerSuccessFeedback();
                                }

                                @Override
                                public void onFailure(Exception e) {
                                    Log.e("RegisterActivity", "Error syncing user document on Phone Auth", e);
                                    if (otpTimer != null) otpTimer.cancel();
                                    triggerSuccessFeedback();
                                }
                            });
                        } else {
                            if (otpTimer != null) otpTimer.cancel();
                            triggerSuccessFeedback();
                        }
                    } else {
                        DialogUtils.showInvalidOTPDialog(RegisterActivity.this);
                    }
                });
    }

    private void triggerSuccessFeedback() {
        // Trigger vibration
        try {
            Vibrator vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createOneShot(150, VibrationEffect.DEFAULT_AMPLITUDE));
                } else {
                    vibrator.vibrate(150);
                }
            }
        } catch (Exception ignored) {}

        // Checkmark scale animation
        if (imgOtpSuccessCheck != null) {
            imgOtpSuccessCheck.setVisibility(View.VISIBLE);
            imgOtpSuccessCheck.setScaleX(0f);
            imgOtpSuccessCheck.setScaleY(0f);
            imgOtpSuccessCheck.animate()
                    .scaleX(1.2f)
                    .scaleY(1.2f)
                    .setDuration(200)
                    .withEndAction(() -> imgOtpSuccessCheck.animate()
                            .scaleX(1.0f)
                            .scaleY(1.0f)
                            .setDuration(100)
                            .withEndAction(() -> {
                                Toast.makeText(RegisterActivity.this, "Phone verified!", Toast.LENGTH_SHORT).show();
                                showStep(3);
                            }).start())
                    .start();
        } else {
            Toast.makeText(RegisterActivity.this, "Phone verified!", Toast.LENGTH_SHORT).show();
            showStep(3);
        }
    }

    // ==================== STEP 3 LOGIC ====================
    private void processStep3Finish() {
        if (!NetworkUtils.isConnected(this)) {
            DialogUtils.showNoInternetDialog(this);
            return;
        }

        String username = etProfileUsername.getText() != null ? etProfileUsername.getText().toString().trim() : "";
        String ageStr = etProfileAge.getText() != null ? etProfileAge.getText().toString().trim() : "";
        String gender = actvGender.getText() != null ? actvGender.getText().toString().trim() : "";
        String city = etProfileCity.getText() != null ? etProfileCity.getText().toString().trim() : "";
        String country = etProfileCountry.getText() != null ? etProfileCountry.getText().toString().trim() : "";

        if (TextUtils.isEmpty(username)) {
            tilProfileUsername.setError("User Name is required");
            shakeField(tilProfileUsername);
            return;
        } else tilProfileUsername.setError(null);

        if (TextUtils.isEmpty(ageStr)) {
            tilProfileAge.setError("Age is required");
            shakeField(tilProfileAge);
            return;
        } else tilProfileAge.setError(null);

        int age;
        try {
            age = Integer.parseInt(ageStr);
        } catch (NumberFormatException e) {
            tilProfileAge.setError("Enter a valid age");
            shakeField(tilProfileAge);
            return;
        }

        if (TextUtils.isEmpty(gender)) {
            DialogUtils.showErrorDialog(this, "Gender Required", "Please select your gender.");
            return;
        }

        if (TextUtils.isEmpty(city)) {
            tilProfileCity.setError("City is required");
            shakeField(tilProfileCity);
            return;
        } else tilProfileCity.setError(null);

        if (TextUtils.isEmpty(country)) {
            tilProfileCountry.setError("Country is required");
            shakeField(tilProfileCountry);
            return;
        } else tilProfileCountry.setError(null);

        if (!cbAcceptTerms.isChecked()) {
            DialogUtils.showErrorDialog(this, "Terms & Privacy Policy", "You must accept the Terms & Privacy Policy to finish registration.");
            return;
        }

        FirebaseUser currentUser = mAuth.getCurrentUser();
        if (currentUser == null) {
            DialogUtils.showErrorDialog(this, "Session Expired", "Please restart registration process.");
            showStep(1);
            return;
        }

        String uid = currentUser.getUid();
        String email = currentUser.getEmail() != null ? currentUser.getEmail() : etRegEmail.getText().toString().trim();
        String phone = currentUser.getPhoneNumber() != null ? currentUser.getPhoneNumber() : lastUsedPhone;

        if (selectedProfileBitmap != null) {
            uploadProfilePictureAndSaveUser(uid, username, email, phone, age, gender, city, country);
        } else {
            saveUserToFirestore(uid, username, email, phone, age, gender, city, country, uploadedProfileImageUrl);
        }
    }

    private void uploadProfilePictureAndSaveUser(String uid, String username, String email, String phone, int age, String gender, String city, String country) {
        if (progressProfilePictureUpload != null) {
            progressProfilePictureUpload.setVisibility(View.VISIBLE);
            progressProfilePictureUpload.setProgress(50);
        }

        CloudinaryUploader.uploadBitmap(selectedProfileBitmap, new CloudinaryUploader.UploadCallback() {
            @Override
            public void onSuccess(String secureUrl) {
                runOnUiThread(() -> {
                    uploadedProfileImageUrl = secureUrl;
                    if (progressProfilePictureUpload != null) {
                        progressProfilePictureUpload.setVisibility(View.GONE);
                    }

                    if (imgProfilePictureSuccess != null) {
                        imgProfilePictureSuccess.setVisibility(View.VISIBLE);
                        imgProfilePictureSuccess.setScaleX(0f);
                        imgProfilePictureSuccess.setScaleY(0f);
                        imgProfilePictureSuccess.animate()
                                .scaleX(1.2f).scaleY(1.2f)
                                .setDuration(200)
                                .withEndAction(() -> imgProfilePictureSuccess.animate()
                                        .scaleX(1.0f).scaleY(1.0f)
                                        .setDuration(100)
                                        .withEndAction(() -> saveUserToFirestore(uid, username, email, phone, age, gender, city, country, uploadedProfileImageUrl))
                                        .start())
                                .start();
                    } else {
                        saveUserToFirestore(uid, username, email, phone, age, gender, city, country, uploadedProfileImageUrl);
                    }
                });
            }

            @Override
            public void onError(String errorMessage) {
                runOnUiThread(() -> {
                    if (progressProfilePictureUpload != null) {
                        progressProfilePictureUpload.setVisibility(View.GONE);
                    }
                    Toast.makeText(RegisterActivity.this, "Profile picture upload failed. Continuing registration.", Toast.LENGTH_SHORT).show();
                    saveUserToFirestore(uid, username, email, phone, age, gender, city, country, "");
                });
            }
        });
    }

    private void saveUserToFirestore(String uid, String username, String email, String phone, int age, String gender, String city, String country, String profileImage) {
        userManager.saveUserProfile(
                uid,
                username,
                email,
                phone,
                age,
                gender,
                city,
                country,
                profileImage,
                new UserManager.UserCallback() {
                    @Override
                    public void onSuccess() {
                        authPreferences.setAutoLogin(true);
                        authPreferences.setRememberMe(true);
                        authPreferences.saveCredentials(email.isEmpty() ? phone : email, "");

                        if (confettiView != null) {
                            confettiView.startConfetti(null);
                        }

                        DialogUtils.showSuccessDialog(
                                RegisterActivity.this,
                                "Registration Complete",
                                "Welcome to GreenRoute, " + username + "! Your profile has been created successfully.",
                                () -> {
                                    Intent intent = new Intent(RegisterActivity.this, HomeActivity.class);
                                    startActivity(intent);
                                    overridePendingTransition(R.anim.slide_in_right, R.anim.slide_out_left);
                                    finish();
                                }
                        );
                    }

                    @Override
                    public void onFailure(Exception e) {
                        DialogUtils.showErrorDialog(RegisterActivity.this, "Database Error", "Failed to save profile: " + e.getLocalizedMessage());
                    }
                }
        );
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (otpTimer != null) {
            otpTimer.cancel();
        }
        if (emailCheckHandler != null && emailCheckRunnable != null) {
            emailCheckHandler.removeCallbacks(emailCheckRunnable);
        }
        if (smsReceiver != null) {
            try {
                unregisterReceiver(smsReceiver);
            } catch (Exception ignored) {}
        }
    }
}