package com.greenroute.app;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.bumptech.glide.Glide;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.firestore.DocumentSnapshot;

/**
 * Welcome Screen Activity (Step 1) displaying current user name and profile image
 */
public class HomeActivity extends AppCompatActivity {

    private static final String TAG = "HomeActivity";

    private ImageView imgUserAvatar;
    private TextView tvGreeting, tvUserWelcome;
    private Button btnStartNavigation;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_home);

        initViews();
        loadUserInfo();
        setupListeners();
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadUserInfo();
    }

    private void initViews() {
        imgUserAvatar = findViewById(R.id.imgUserAvatar);
        tvGreeting = findViewById(R.id.tvGreeting);
        tvUserWelcome = findViewById(R.id.tvUserWelcome);
        btnStartNavigation = findViewById(R.id.btnStartNavigation);
    }

    private void loadUserInfo() {
        FirebaseUser user = FirebaseAuth.getInstance().getCurrentUser();

        if (tvGreeting != null) {
            tvGreeting.setText("Hello,");
        }

        if (user == null) {
            if (tvUserWelcome != null) {
                tvUserWelcome.setText("Green Route");
            }
            if (imgUserAvatar != null) {
                try {
                    Glide.with(this)
                            .load(R.drawable.ic_account_circle_rounded)
                            .into(imgUserAvatar);
                } catch (Exception ignored) {}
            }
            return;
        }

        String displayName = user.getDisplayName();
        if (displayName != null && !displayName.trim().isEmpty() && tvUserWelcome != null) {
            tvUserWelcome.setText(displayName.trim());
        } else if (tvUserWelcome != null) {
            tvUserWelcome.setText("Green Route");
        }

        String uid = user.getUid();
        FirestoreHelper.getUserProfile(uid, task -> {
            if (isFinishing() || isDestroyed()) return;

            String photoUrl = null;
            String nameFromDb = null;

            if (task.isSuccessful() && task.getResult() != null && task.getResult().exists()) {
                DocumentSnapshot doc = task.getResult();
                nameFromDb = doc.getString(FirestoreHelper.FIELD_NAME);
                if (nameFromDb == null || nameFromDb.trim().isEmpty()) {
                    nameFromDb = doc.getString(FirestoreHelper.FIELD_USERNAME);
                }

                photoUrl = doc.getString(FirestoreHelper.FIELD_PHOTO_URL);
                if (photoUrl == null || photoUrl.trim().isEmpty()) {
                    photoUrl = doc.getString(FirestoreHelper.FIELD_PROFILE_IMAGE);
                }
            }

            if (nameFromDb != null && !nameFromDb.trim().isEmpty() && tvUserWelcome != null) {
                tvUserWelcome.setText(nameFromDb.trim());
            }

            if ((photoUrl == null || photoUrl.trim().isEmpty()) && user.getPhotoUrl() != null) {
                photoUrl = user.getPhotoUrl().toString();
            }

            if (imgUserAvatar != null && !isFinishing() && !isDestroyed()) {
                try {
                    if (photoUrl != null && !photoUrl.trim().isEmpty()) {
                        Glide.with(HomeActivity.this)
                                .load(photoUrl.trim())
                                .placeholder(R.drawable.ic_account_circle_rounded)
                                .error(R.drawable.ic_account_circle_rounded)
                                .into(imgUserAvatar);
                        Log.d(TAG, "Loaded saved profile image for Welcome screen: " + photoUrl);
                    } else {
                        Glide.with(HomeActivity.this)
                                .load(R.drawable.ic_account_circle_rounded)
                                .into(imgUserAvatar);
                    }
                } catch (Exception e) {
                    Log.e(TAG, "Error loading user avatar image", e);
                }
            }
        });
    }

    private void setupListeners() {
        if (btnStartNavigation != null) {
            btnStartNavigation.setOnClickListener(v -> {
                Intent intent = new Intent(HomeActivity.this, MainActivity.class);
                startActivity(intent);
                finish();
            });
        }
    }
}
