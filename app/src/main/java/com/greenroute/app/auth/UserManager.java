package com.greenroute.app.auth;

import android.util.Log;

import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.firestore.DocumentSnapshot;
import com.google.firebase.firestore.FieldValue;
import com.greenroute.app.FirestoreManager;

import java.util.HashMap;
import java.util.Map;

public class UserManager {

    private static final String TAG = "UserManager";
    private final FirestoreManager firestoreManager;

    public interface UserCallback {
        void onSuccess();
        void onFailure(Exception e);
    }

    public interface UserCheckCallback {
        void onResult(boolean exists, DocumentSnapshot document);
        void onFailure(Exception e);
    }

    public UserManager() {
        this.firestoreManager = FirestoreManager.getInstance();
    }

    public void saveUserProfile(String uid,
                                String username,
                                String email,
                                String phone,
                                int age,
                                String gender,
                                String city,
                                String country,
                                String profileImage,
                                UserCallback callback) {

        Map<String, Object> userMap = new HashMap<>();
        userMap.put(FirestoreManager.FIELD_UID, uid);
        userMap.put(FirestoreManager.FIELD_NAME, username);
        userMap.put(FirestoreManager.FIELD_USERNAME, username);
        userMap.put(FirestoreManager.FIELD_EMAIL, email != null ? email : "");
        userMap.put(FirestoreManager.FIELD_PHONE, phone != null ? phone : "");
        userMap.put(FirestoreManager.FIELD_PROFILE_IMAGE, profileImage != null ? profileImage : "");
        userMap.put("photoUrl", profileImage != null ? profileImage : "");
        userMap.put(FirestoreManager.FIELD_CREATED_AT, FieldValue.serverTimestamp());
        userMap.put(FirestoreManager.FIELD_LAST_LOGIN, FieldValue.serverTimestamp());
        userMap.put("vehicleType", "Car");
        userMap.put("age", age);
        userMap.put("gender", gender != null ? gender : "Unspecified");
        userMap.put("city", city != null ? city : "Unknown");
        userMap.put("country", country != null ? country : "Unknown");
        userMap.put(FirestoreManager.FIELD_TOTAL_TRIPS, 0);
        userMap.put(FirestoreManager.FIELD_CO2_SAVED, 0);
        userMap.put(FirestoreManager.FIELD_DISTANCE_TRAVELLED, 0);
        userMap.put(FirestoreManager.FIELD_ECO_SCORE, 0);

        firestoreManager.updateUser(uid, userMap, task -> {
            if (task.isSuccessful()) {
                if (callback != null) callback.onSuccess();
            } else {
                Log.e(TAG, "Failed to save user profile", task.getException());
                if (callback != null) callback.onFailure(task.getException());
            }
        });
    }

    public void updateLastLogin(String uid) {
        if (uid == null) return;
        firestoreManager.updateLastLogin(uid, task -> {
            if (!task.isSuccessful()) {
                Log.e(TAG, "Failed to update lastLogin for uid: " + uid, task.getException());
            }
        });
    }

    public void syncUserOnAuth(FirebaseUser user, UserCallback callback) {
        if (user == null) {
            if (callback != null) callback.onFailure(new IllegalArgumentException("User is null"));
            return;
        }

        String uid = user.getUid();
        firestoreManager.getUser(uid, task -> {
            if (task.isSuccessful()) {
                DocumentSnapshot doc = task.getResult();
                if (doc != null && doc.exists()) {
                    updateLastLogin(uid);
                    if (callback != null) callback.onSuccess();
                } else {
                    firestoreManager.createUser(user, createTask -> {
                        if (createTask.isSuccessful()) {
                            if (callback != null) callback.onSuccess();
                        } else {
                            Log.e(TAG, "Error creating user profile document", createTask.getException());
                            if (callback != null) callback.onFailure(createTask.getException());
                        }
                    });
                }
            } else {
                Log.e(TAG, "Error checking user document existence", task.getException());
                if (callback != null) callback.onFailure(task.getException());
            }
        });
    }

    public void createGoogleProfileIfNew(FirebaseUser user, UserCallback callback) {
        syncUserOnAuth(user, callback);
    }

    public void checkUserExists(String uid, UserCheckCallback callback) {
        firestoreManager.getUser(uid, task -> {
            if (task.isSuccessful()) {
                DocumentSnapshot doc = task.getResult();
                if (callback != null) callback.onResult(doc != null && doc.exists(), doc);
            } else {
                Log.e(TAG, "Error checking if user exists", task.getException());
                if (callback != null) callback.onFailure(task.getException());
            }
        });
    }
}
