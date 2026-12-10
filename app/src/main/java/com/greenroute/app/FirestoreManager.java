package com.greenroute.app;

import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.google.android.gms.tasks.OnCompleteListener;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.firestore.DocumentReference;
import com.google.firebase.firestore.DocumentSnapshot;
import com.google.firebase.firestore.EventListener;
import com.google.firebase.firestore.FieldValue;
import com.google.firebase.firestore.FirebaseFirestore;
import com.google.firebase.firestore.FirebaseFirestoreSettings;
import com.google.firebase.firestore.ListenerRegistration;
import com.google.firebase.firestore.QuerySnapshot;
import com.google.firebase.firestore.SetOptions;

import java.util.HashMap;
import java.util.Map;

public class FirestoreManager {

    private static final String TAG = "FirestoreManager";
    private static FirestoreManager instance;

    // Collections
    public static final String COLLECTION_USERS = "users";
    public static final String COLLECTION_ROUTE_HISTORY = "RouteHistory";
    public static final String COLLECTION_ROUTES = "routes";

    // Document Fields
    public static final String FIELD_UID = "uid";
    public static final String FIELD_NAME = "name";
    public static final String FIELD_USERNAME = "username";
    public static final String FIELD_EMAIL = "email";
    public static final String FIELD_PHONE = "phone";
    public static final String FIELD_PROFILE_IMAGE = "profileImage";
    public static final String FIELD_PHOTO_URL = "photoUrl";
    public static final String FIELD_GENDER = "gender";
    public static final String FIELD_DOB = "dob";
    public static final String FIELD_CITY = "city";
    public static final String FIELD_STATE = "state";
    public static final String FIELD_COUNTRY = "country";
    public static final String FIELD_BIO = "bio";
    public static final String FIELD_THEME = "theme";
    public static final String FIELD_NOTIFICATIONS_ENABLED = "notificationsEnabled";
    public static final String FIELD_UPDATED_AT = "updatedAt";
    public static final String FIELD_CREATED_AT = "createdAt";
    public static final String FIELD_LAST_LOGIN = "lastLogin";
    public static final String FIELD_TOTAL_TRIPS = "totalTrips";
    public static final String FIELD_CO2_SAVED = "co2Saved";
    public static final String FIELD_DISTANCE_TRAVELLED = "distanceTravelled";
    public static final String FIELD_ECO_SCORE = "ecoScore";

    // Route History Fields
    public static final String FIELD_USER_ID = "userId";
    public static final String FIELD_SOURCE = "source";
    public static final String FIELD_DESTINATION = "destination";
    public static final String FIELD_VEHICLE = "vehicle";
    public static final String FIELD_DISTANCE = "distance";
    public static final String FIELD_DURATION = "duration";
    public static final String FIELD_EMISSION = "emission";
    public static final String FIELD_ECO_SCORE_ROUTE = "ecoScore";
    public static final String FIELD_FUEL = "fuel";
    public static final String FIELD_COST = "cost";
    public static final String FIELD_RECOMMENDATION = "recommendation";
    public static final String FIELD_DATE = "date";
    public static final String FIELD_TIME = "time";
    public static final String FIELD_TIMESTAMP = "timestamp";

    private final FirebaseFirestore db;

    private FirestoreManager() {
        db = FirebaseFirestore.getInstance();
        try {
            FirebaseFirestoreSettings settings = new FirebaseFirestoreSettings.Builder()
                    .setPersistenceEnabled(true)
                    .setCacheSizeBytes(FirebaseFirestoreSettings.CACHE_SIZE_UNLIMITED)
                    .build();
            db.setFirestoreSettings(settings);
            Log.d(TAG, "Firestore offline persistence enabled successfully");
        } catch (Exception e) {
            Log.e(TAG, "Firestore persistence setting info (already initialized or set)", e);
        }
    }

    public static synchronized FirestoreManager getInstance() {
        if (instance == null) {
            instance = new FirestoreManager();
        }
        return instance;
    }

    public FirebaseFirestore getDb() {
        return db;
    }

    @Nullable
    public String getCurrentUid() {
        FirebaseUser user = FirebaseAuth.getInstance().getCurrentUser();
        return user != null ? user.getUid() : null;
    }

    @Nullable
    public FirebaseUser getCurrentUser() {
        return FirebaseAuth.getInstance().getCurrentUser();
    }

    /**
     * Determine sync status text from Snapshot Metadata
     */
    @NonNull
    public static String getSyncStatusText(boolean isFromCache, boolean hasPendingWrites) {
        if (isFromCache) {
            return "Offline Mode";
        } else if (hasPendingWrites) {
            return "Syncing...";
        } else {
            return "Synced";
        }
    }

    /**
     * Create a new user profile document in Firestore
     */
    public void createUser(@NonNull FirebaseUser user, @Nullable OnCompleteListener<Void> listener) {
        String uid = user.getUid();
        Log.d(TAG, "createUser: Creating user document for UID=" + uid);

        Map<String, Object> userData = new HashMap<>();
        userData.put(FIELD_UID, uid);
        userData.put(FIELD_NAME, user.getDisplayName() != null ? user.getDisplayName() : "Eco Explorer");
        userData.put(FIELD_EMAIL, user.getEmail() != null ? user.getEmail() : "");
        userData.put(FIELD_PHONE, user.getPhoneNumber() != null ? user.getPhoneNumber() : "");
        userData.put(FIELD_PROFILE_IMAGE, user.getPhotoUrl() != null ? user.getPhotoUrl().toString() : "");
        userData.put(FIELD_CREATED_AT, FieldValue.serverTimestamp());
        userData.put(FIELD_LAST_LOGIN, FieldValue.serverTimestamp());
        userData.put(FIELD_TOTAL_TRIPS, 0);
        userData.put(FIELD_CO2_SAVED, 0.0);
        userData.put(FIELD_DISTANCE_TRAVELLED, 0.0);
        userData.put(FIELD_ECO_SCORE, 0.0);

        db.collection(COLLECTION_USERS).document(uid)
                .set(userData, SetOptions.merge())
                .addOnCompleteListener(task -> {
                    if (task.isSuccessful()) {
                        Log.d(TAG, "createUser: User created successfully for UID=" + uid);
                    } else {
                        Log.e(TAG, "createUser: Failed to create user for UID=" + uid, task.getException());
                    }
                    if (listener != null) listener.onComplete(task);
                });
    }

    /**
     * Update fields of an existing user document
     */
    public void updateUser(@NonNull String uid, @NonNull Map<String, Object> updateData, @Nullable OnCompleteListener<Void> listener) {
        Log.d(TAG, "updateUser: Updating fields for UID=" + uid);
        invalidateProfileCache(uid);
        db.collection(COLLECTION_USERS).document(uid)
                .set(updateData, SetOptions.merge())
                .addOnCompleteListener(task -> {
                    if (task.isSuccessful()) {
                        Log.d(TAG, "updateUser: Successfully updated fields for UID=" + uid);
                    } else {
                        Log.e(TAG, "updateUser: Failed to update fields for UID=" + uid, task.getException());
                    }
                    if (listener != null) listener.onComplete(task);
                });
    }

    /**
     * Invalidate in-memory profile cache for a given UID or all UIDs
     */
    public void invalidateProfileCache(@Nullable String uid) {
        if (uid != null) {
            profileRamCache.remove(uid);
            profileRamCacheTime.remove(uid);
        } else {
            profileRamCache.clear();
            profileRamCacheTime.clear();
        }
    }

    /**
     * Save a completed trip to RouteHistory
     */
    public void saveTrip(@NonNull Map<String, Object> tripData, @Nullable OnCompleteListener<DocumentReference> listener) {
        String uid = getCurrentUid();
        Log.d(TAG, "saveTrip: Saving trip for UID=" + uid);
        if (uid != null && !tripData.containsKey(FIELD_USER_ID)) {
            tripData.put(FIELD_USER_ID, uid);
        }
        InputSanitizer.sanitizeMap(tripData);
        db.collection(COLLECTION_ROUTE_HISTORY).add(tripData)
                .addOnCompleteListener(task -> {
                    if (task.isSuccessful()) {
                        Log.d(TAG, "saveTrip: Trip saved successfully with ID=" + (task.getResult() != null ? task.getResult().getId() : "null"));
                    } else {
                        Log.e(TAG, "saveTrip: Failed to save trip", task.getException());
                    }
                    if (listener != null) listener.onComplete(task);
                });
    }

    private final Map<String, DocumentSnapshot> profileRamCache = new HashMap<>();
    private final Map<String, Long> profileRamCacheTime = new HashMap<>();

    /**
     * Retrieve user profile snapshot with in-memory caching to eliminate duplicate Firestore reads
     */
    public void getUser(@NonNull String uid, @NonNull OnCompleteListener<DocumentSnapshot> listener) {
        long now = System.currentTimeMillis();
        if (profileRamCache.containsKey(uid) && (now - profileRamCacheTime.getOrDefault(uid, 0L) < 10000)) {
            Log.d(TAG, "getUser: Returning in-memory cached profile for UID=" + uid);
            DocumentSnapshot cachedDoc = profileRamCache.get(uid);
            listener.onComplete(com.google.android.gms.tasks.Tasks.forResult(cachedDoc));
            return;
        }

        Log.d(TAG, "getUser: Fetching user profile for UID=" + uid);
        db.collection(COLLECTION_USERS).document(uid).get()
                .addOnCompleteListener(task -> {
                    if (task.isSuccessful() && task.getResult() != null) {
                        profileRamCache.put(uid, task.getResult());
                        profileRamCacheTime.put(uid, now);
                        boolean isFromCache = task.getResult().getMetadata().isFromCache();
                        Log.d(TAG, "getUser: Profile retrieved for UID=" + uid + " | Cache=" + isFromCache);
                    } else {
                        Log.e(TAG, "getUser: Failed to retrieve profile for UID=" + uid, task.getException());
                    }
                    listener.onComplete(task);
                });
    }

    /**
     * Retrieve trip history filtered by current user ID
     */
    public void getTripHistory(@NonNull String uid, @NonNull OnCompleteListener<QuerySnapshot> listener) {
        Log.d(TAG, "getTripHistory: Fetching trips for UID=" + uid);
        db.collection(COLLECTION_ROUTE_HISTORY)
                .whereEqualTo(FIELD_USER_ID, uid)
                .get()
                .addOnCompleteListener(task -> {
                    if (task.isSuccessful()) {
                        boolean isFromCache = task.getResult() != null && task.getResult().getMetadata().isFromCache();
                        int count = task.getResult() != null ? task.getResult().size() : 0;
                        Log.d(TAG, "getTripHistory: Retrieved " + count + " trips for UID=" + uid + " | Cache=" + isFromCache);
                    } else {
                        Log.e(TAG, "getTripHistory: Failed to retrieve trips for UID=" + uid, task.getException());
                    }
                    listener.onComplete(task);
                });
    }

    /**
     * Subscribe to real-time trip history updates for dashboard & analytics
     */
    public ListenerRegistration getDashboardStats(@NonNull String uid, @NonNull EventListener<QuerySnapshot> listener) {
        Log.d(TAG, "getDashboardStats: Registering snapshot listener for UID=" + uid);
        return db.collection(COLLECTION_ROUTE_HISTORY)
                .whereEqualTo(FIELD_USER_ID, uid)
                .addSnapshotListener((snapshots, e) -> {
                    if (e != null) {
                        Log.e(TAG, "getDashboardStats: Listener error for UID=" + uid, e);
                    } else if (snapshots != null) {
                        boolean isFromCache = snapshots.getMetadata().isFromCache();
                        boolean hasPendingWrites = snapshots.getMetadata().hasPendingWrites();
                        String syncState = getSyncStatusText(isFromCache, hasPendingWrites);
                        Log.d(TAG, "getDashboardStats: Updated (" + snapshots.size() + " trips) | SyncState=" + syncState);
                    }
                    listener.onEvent(snapshots, e);
                });
    }

    /**
     * Update Eco Score for user document
     */
    public void updateEcoScore(@NonNull String uid, double newScore, @Nullable OnCompleteListener<Void> listener) {
        Log.d(TAG, "updateEcoScore: Updating eco score for UID=" + uid + " to " + newScore);
        Map<String, Object> updateMap = new HashMap<>();
        updateMap.put(FIELD_ECO_SCORE, newScore);
        updateUser(uid, updateMap, listener);
    }

    /**
     * Update lastLogin timestamp for user document
     */
    public void updateLastLogin(@NonNull String uid, @Nullable OnCompleteListener<Void> listener) {
        Log.d(TAG, "updateLastLogin: Updating lastLogin for UID=" + uid);
        Map<String, Object> updateMap = new HashMap<>();
        updateMap.put(FIELD_LAST_LOGIN, FieldValue.serverTimestamp());
        updateUser(uid, updateMap, listener);
    }

    /**
     * Delete trip document by ID
     */
    public void deleteTrip(@NonNull String docId, @Nullable OnCompleteListener<Void> listener) {
        Log.d(TAG, "deleteTrip: Deleting document ID=" + docId);
        db.collection(COLLECTION_ROUTE_HISTORY).document(docId).delete()
                .addOnCompleteListener(task -> {
                    if (task.isSuccessful()) {
                        Log.d(TAG, "deleteTrip: Deleted trip ID=" + docId);
                    } else {
                        Log.e(TAG, "deleteTrip: Failed to delete trip ID=" + docId, task.getException());
                    }
                    if (listener != null) listener.onComplete(task);
                });
    }
}
