package com.greenroute.app;

import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.AutoCompleteTextView;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.bumptech.glide.Glide;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.textfield.TextInputLayout;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.auth.UserProfileChangeRequest;
import com.google.firebase.firestore.DocumentSnapshot;
import com.google.firebase.firestore.FieldValue;

import java.util.HashMap;
import java.util.Map;

public class EditProfileActivity extends AppCompatActivity {

    private static final String TAG = "EditProfileActivity";

    private MaterialToolbar toolbar;
    private ImageView imgProfilePhoto;
    private TextView tvAvatarInitial;
    private View btnChangePhoto;
    private EditText etFullName, etEmail, etPhone, etCity, etBio;
    private AutoCompleteTextView actGender, actPreferredVehicle;
    private TextInputLayout tilPreferredVehicle;
    private Button btnSaveProfile, btnCancel;
    private ProgressBar progressBarSave;

    private FirebaseAuth mAuth;
    private FirebaseUser currentUser;
    private Uri selectedImageUri = null;
    private String existingPhotoUrl = "";

    private final ActivityResultLauncher<String> imagePickerLauncher = registerForActivityResult(
            new ActivityResultContracts.GetContent(),
            uri -> {
                if (uri != null) {
                    selectedImageUri = uri;
                    if (imgProfilePhoto != null) {
                        try {
                            Glide.with(EditProfileActivity.this)
                                    .load(uri)
                                    .circleCrop()
                                    .into(imgProfilePhoto);
                            imgProfilePhoto.setVisibility(View.VISIBLE);
                        } catch (Exception e) {
                            imgProfilePhoto.setImageURI(uri);
                            imgProfilePhoto.setVisibility(View.VISIBLE);
                        }
                    }
                    if (tvAvatarInitial != null) {
                        tvAvatarInitial.setVisibility(View.GONE);
                    }
                }
            }
    );

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_edit_profile);

        mAuth = FirebaseAuth.getInstance();
        currentUser = mAuth.getCurrentUser();

        initViews();
        setupDropdowns();
        loadUserData();
        setupListeners();
    }

    private void initViews() {
        toolbar = findViewById(R.id.toolbarEditProfile);
        if (toolbar != null) {
            toolbar.setNavigationOnClickListener(v -> finish());
        }

        imgProfilePhoto = findViewById(R.id.imgProfilePhoto);
        tvAvatarInitial = findViewById(R.id.tvAvatarInitial);
        btnChangePhoto = findViewById(R.id.btnChangePhoto);

        etFullName = findViewById(R.id.etFullName);
        etEmail = findViewById(R.id.etEmail);
        etPhone = findViewById(R.id.etPhone);
        etCity = findViewById(R.id.etCity);
        etBio = findViewById(R.id.etBio);
        actGender = findViewById(R.id.actGender);
        actPreferredVehicle = findViewById(R.id.actPreferredVehicle);
        tilPreferredVehicle = findViewById(R.id.tilPreferredVehicle);

        btnSaveProfile = findViewById(R.id.btnSaveProfile);
        btnCancel = findViewById(R.id.btnCancel);
        progressBarSave = findViewById(R.id.progressBarSave);
    }

    private void setupDropdowns() {
        // Gender options
        String[] genders = {"Male", "Female", "Other", "Prefer not to say"};
        ArrayAdapter<String> genderAdapter = new ArrayAdapter<>(this, android.R.layout.simple_dropdown_item_1line, genders);
        if (actGender != null) {
            actGender.setAdapter(genderAdapter);
        }

        // Vehicle options
        String[] vehicles = {"Car", "Bike", "Bus", "Cycle", "Walk"};
        ArrayAdapter<String> vehicleAdapter = new ArrayAdapter<>(this, android.R.layout.simple_dropdown_item_1line, vehicles);
        if (actPreferredVehicle != null) {
            actPreferredVehicle.setAdapter(vehicleAdapter);
        }
    }

    private void updateVehicleIcon(String vehicle) {
        if (tilPreferredVehicle == null) return;
        int iconRes = ProfileActivity.getVehicleIconResId(vehicle);
        tilPreferredVehicle.setStartIconDrawable(iconRes);
    }

    private void loadUserData() {
        if (currentUser == null) {
            Toast.makeText(this, "User not authenticated", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        String email = currentUser.getEmail();
        if (etEmail != null) {
            etEmail.setText(email != null ? email : "");
        }

        String uid = currentUser.getUid();
        FirestoreHelper.getUserProfile(uid, task -> {
            if (isFinishing() || isDestroyed()) return;

            if (task.isSuccessful() && task.getResult() != null && task.getResult().exists()) {
                DocumentSnapshot doc = task.getResult();

                // Name
                String name = doc.getString(FirestoreHelper.FIELD_NAME);
                if (name == null || name.trim().isEmpty()) {
                    name = doc.getString(FirestoreHelper.FIELD_USERNAME);
                }
                if (name == null || name.trim().isEmpty()) {
                    name = currentUser.getDisplayName();
                }
                if (etFullName != null) etFullName.setText(name != null ? name : "");

                // Phone
                String phone = doc.getString(FirestoreHelper.FIELD_PHONE);
                if (phone == null || phone.trim().isEmpty()) {
                    phone = currentUser.getPhoneNumber();
                }
                if (etPhone != null) etPhone.setText(phone != null ? phone : "");

                // City
                String city = doc.getString(FirestoreHelper.FIELD_CITY);
                if (etCity != null && city != null) {
                    etCity.setText(city);
                }

                // Gender
                String gender = doc.getString(FirestoreHelper.FIELD_GENDER);
                if (actGender != null && gender != null && !gender.trim().isEmpty()) {
                    actGender.setText(gender.trim(), false);
                }

                // Bio
                String bio = doc.getString(FirestoreHelper.FIELD_BIO);
                if (etBio != null && bio != null) {
                    etBio.setText(bio);
                }

                // Preferred Vehicle
                String vehicle = doc.getString(FirestoreHelper.FIELD_VEHICLE);
                if (vehicle == null || vehicle.trim().isEmpty()) {
                    vehicle = doc.getString("preferredVehicle");
                }
                if (vehicle == null || vehicle.trim().isEmpty()) {
                    SharedPreferences prefs = getSharedPreferences("GreenRouteSettings", MODE_PRIVATE);
                    vehicle = prefs.getString("default_vehicle", "Car");
                }
                if (actPreferredVehicle != null && vehicle != null) {
                    actPreferredVehicle.setText(vehicle, false);
                    updateVehicleIcon(vehicle);
                }

                // Photo
                String photoUrl = doc.getString(FirestoreHelper.FIELD_PHOTO_URL);
                if (photoUrl == null || photoUrl.isEmpty()) {
                    photoUrl = doc.getString(FirestoreHelper.FIELD_PROFILE_IMAGE);
                }
                if (photoUrl == null || photoUrl.isEmpty()) {
                    if (currentUser.getPhotoUrl() != null) {
                        photoUrl = currentUser.getPhotoUrl().toString();
                    }
                }

                existingPhotoUrl = photoUrl != null ? photoUrl : "";
                displayPhoto(existingPhotoUrl, name);
            } else {
                String name = currentUser.getDisplayName();
                if (etFullName != null) etFullName.setText(name != null ? name : "");
                String photo = currentUser.getPhotoUrl() != null ? currentUser.getPhotoUrl().toString() : "";
                existingPhotoUrl = photo;
                displayPhoto(photo, name);
                updateVehicleIcon("Car");
            }
        });
    }

    private void displayPhoto(String photoUrl, String name) {
        if (photoUrl != null && !photoUrl.trim().isEmpty() && imgProfilePhoto != null) {
            try {
                Glide.with(this)
                        .load(photoUrl.trim())
                        .placeholder(R.drawable.ic_account_circle_rounded)
                        .error(R.drawable.ic_account_circle_rounded)
                        .circleCrop()
                        .into(imgProfilePhoto);
                imgProfilePhoto.setVisibility(View.VISIBLE);
                if (tvAvatarInitial != null) tvAvatarInitial.setVisibility(View.GONE);
                return;
            } catch (Exception e) {
                Log.e(TAG, "Error loading avatar image", e);
            }
        }

        if (tvAvatarInitial != null) {
            String initial = (name != null && !name.trim().isEmpty()) ? name.substring(0, 1).toUpperCase() : "G";
            tvAvatarInitial.setText(initial);
            tvAvatarInitial.setVisibility(View.VISIBLE);
        }
        if (imgProfilePhoto != null) {
            imgProfilePhoto.setVisibility(View.GONE);
        }
    }

    private void setupListeners() {
        if (btnChangePhoto != null) {
            btnChangePhoto.setOnClickListener(v -> imagePickerLauncher.launch("image/*"));
        }
        if (imgProfilePhoto != null) {
            imgProfilePhoto.setOnClickListener(v -> imagePickerLauncher.launch("image/*"));
        }
        if (tvAvatarInitial != null) {
            tvAvatarInitial.setOnClickListener(v -> imagePickerLauncher.launch("image/*"));
        }

        if (actPreferredVehicle != null) {
            actPreferredVehicle.setOnItemClickListener((parent, view, position, id) -> {
                String selectedVehicle = (String) parent.getItemAtPosition(position);
                updateVehicleIcon(selectedVehicle);
            });
            actPreferredVehicle.addTextChangedListener(new TextWatcher() {
                @Override
                public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

                @Override
                public void onTextChanged(CharSequence s, int start, int before, int count) {
                    if (s != null) {
                        updateVehicleIcon(s.toString());
                    }
                }

                @Override
                public void afterTextChanged(Editable s) {}
            });
        }

        if (btnCancel != null) {
            btnCancel.setOnClickListener(v -> finish());
        }

        if (btnSaveProfile != null) {
            btnSaveProfile.setOnClickListener(v -> saveProfileChanges());
        }
    }

    private void saveProfileChanges() {
        if (currentUser == null) {
            Toast.makeText(this, "User session expired", Toast.LENGTH_SHORT).show();
            return;
        }

        final String name = etFullName != null ? etFullName.getText().toString().trim() : "";
        final String phone = etPhone != null ? etPhone.getText().toString().trim() : "";
        final String city = etCity != null ? etCity.getText().toString().trim() : "";
        final String gender = actGender != null ? actGender.getText().toString().trim() : "";
        final String bio = etBio != null ? etBio.getText().toString().trim() : "";
        final String vehicle = actPreferredVehicle != null ? actPreferredVehicle.getText().toString().trim() : "Car";

        if (name.isEmpty()) {
            Toast.makeText(this, "Please enter your Full Name", Toast.LENGTH_SHORT).show();
            if (etFullName != null) etFullName.requestFocus();
            return;
        }

        showLoading(true);

        if (selectedImageUri != null) {
            Log.d(TAG, "Uploading selected profile picture to Cloudinary...");
            CloudinaryUploader.uploadImage(EditProfileActivity.this, selectedImageUri, new CloudinaryUploader.UploadCallback() {
                @Override
                public void onSuccess(String secureUrl) {
                    Log.d(TAG, "Cloudinary upload success: " + secureUrl);
                    runOnUiThread(() -> saveToFirestoreAndFinish(name, phone, city, gender, bio, vehicle, secureUrl));
                }

                @Override
                public void onError(String errorMessage) {
                    Log.e(TAG, "Cloudinary upload failed: " + errorMessage);
                    runOnUiThread(() -> {
                        showLoading(false);
                        Toast.makeText(EditProfileActivity.this, "Image upload failed: " + errorMessage, Toast.LENGTH_LONG).show();
                    });
                }
            });
        } else {
            saveToFirestoreAndFinish(name, phone, city, gender, bio, vehicle, existingPhotoUrl);
        }
    }

    private void saveToFirestoreAndFinish(String name, String phone, String city, String gender, String bio, String vehicle, String photoUrl) {
        String uid = currentUser.getUid();

        // 1. Update Firebase Auth Profile Display Name & Photo URL
        try {
            UserProfileChangeRequest.Builder requestBuilder = new UserProfileChangeRequest.Builder()
                    .setDisplayName(name);
            if (photoUrl != null && !photoUrl.trim().isEmpty()) {
                requestBuilder.setPhotoUri(Uri.parse(photoUrl.trim()));
            }
            currentUser.updateProfile(requestBuilder.build());
        } catch (Exception e) {
            Log.e(TAG, "Error updating FirebaseUser profile", e);
        }

        // 2. Prepare Firestore update map
        Map<String, Object> updateMap = new HashMap<>();
        updateMap.put(FirestoreHelper.FIELD_NAME, name);
        updateMap.put(FirestoreHelper.FIELD_PHONE, phone);
        updateMap.put(FirestoreHelper.FIELD_CITY, city);
        updateMap.put(FirestoreHelper.FIELD_GENDER, gender);
        updateMap.put(FirestoreHelper.FIELD_BIO, bio);
        updateMap.put(FirestoreHelper.FIELD_VEHICLE, vehicle);
        updateMap.put("preferredVehicle", vehicle);
        if (photoUrl != null && !photoUrl.trim().isEmpty()) {
            updateMap.put(FirestoreHelper.FIELD_PHOTO_URL, photoUrl.trim());
            updateMap.put(FirestoreHelper.FIELD_PROFILE_IMAGE, photoUrl.trim());
        }
        updateMap.put(FirestoreHelper.FIELD_UPDATED_AT, FieldValue.serverTimestamp());

        // 3. Save to Firestore user document
        FirestoreManager.getInstance().updateUser(uid, updateMap, task -> {
            showLoading(false);
            if (task.isSuccessful()) {
                // Save vehicle to SharedPreferences for route calculation sync
                SharedPreferences prefs = getSharedPreferences("GreenRouteSettings", MODE_PRIVATE);
                prefs.edit().putString("default_vehicle", vehicle).apply();

                FirestoreHelper.invalidateProfileCache(uid);

                Toast.makeText(EditProfileActivity.this, "Profile Updated Successfully", Toast.LENGTH_SHORT).show();
                setResult(RESULT_OK);
                finish();
            } else {
                String errorMsg = task.getException() != null ? task.getException().getMessage() : "Unknown error";
                Toast.makeText(EditProfileActivity.this, "Failed to update profile: " + errorMsg, Toast.LENGTH_LONG).show();
            }
        });
    }

    private void showLoading(boolean loading) {
        if (progressBarSave != null) progressBarSave.setVisibility(loading ? View.VISIBLE : View.GONE);
        if (btnSaveProfile != null) btnSaveProfile.setEnabled(!loading);
        if (btnCancel != null) btnCancel.setEnabled(!loading);
        if (btnChangePhoto != null) btnChangePhoto.setEnabled(!loading);
    }
}
