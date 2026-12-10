package com.greenroute.app;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.google.android.gms.tasks.OnCompleteListener;
import com.google.firebase.auth.FirebaseUser;
import com.google.firebase.firestore.DocumentReference;
import com.google.firebase.firestore.DocumentSnapshot;
import com.google.firebase.firestore.EventListener;
import com.google.firebase.firestore.FirebaseFirestore;
import com.google.firebase.firestore.ListenerRegistration;
import com.google.firebase.firestore.QuerySnapshot;

import java.util.Map;

public class FirestoreHelper {

    public static final String COLLECTION_USERS = FirestoreManager.COLLECTION_USERS;
    public static final String COLLECTION_ROUTE_HISTORY = FirestoreManager.COLLECTION_ROUTE_HISTORY;
    public static final String COLLECTION_ROUTES = FirestoreManager.COLLECTION_ROUTES;

    public static final String FIELD_UID = FirestoreManager.FIELD_UID;
    public static final String FIELD_NAME = FirestoreManager.FIELD_NAME;
    public static final String FIELD_USERNAME = FirestoreManager.FIELD_USERNAME;
    public static final String FIELD_EMAIL = FirestoreManager.FIELD_EMAIL;
    public static final String FIELD_PHONE = FirestoreManager.FIELD_PHONE;
    public static final String FIELD_PROFILE_IMAGE = FirestoreManager.FIELD_PROFILE_IMAGE;
    public static final String FIELD_PHOTO_URL = FirestoreManager.FIELD_PHOTO_URL;
    public static final String FIELD_GENDER = FirestoreManager.FIELD_GENDER;
    public static final String FIELD_DOB = FirestoreManager.FIELD_DOB;
    public static final String FIELD_CITY = FirestoreManager.FIELD_CITY;
    public static final String FIELD_STATE = FirestoreManager.FIELD_STATE;
    public static final String FIELD_COUNTRY = FirestoreManager.FIELD_COUNTRY;
    public static final String FIELD_BIO = FirestoreManager.FIELD_BIO;
    public static final String FIELD_THEME = FirestoreManager.FIELD_THEME;
    public static final String FIELD_NOTIFICATIONS_ENABLED = FirestoreManager.FIELD_NOTIFICATIONS_ENABLED;
    public static final String FIELD_UPDATED_AT = FirestoreManager.FIELD_UPDATED_AT;
    public static final String FIELD_CREATED_AT = FirestoreManager.FIELD_CREATED_AT;
    public static final String FIELD_LAST_LOGIN = FirestoreManager.FIELD_LAST_LOGIN;
    public static final String FIELD_TOTAL_TRIPS = FirestoreManager.FIELD_TOTAL_TRIPS;
    public static final String FIELD_CO2_SAVED = FirestoreManager.FIELD_CO2_SAVED;
    public static final String FIELD_DISTANCE_TRAVELLED = FirestoreManager.FIELD_DISTANCE_TRAVELLED;
    public static final String FIELD_ECO_SCORE = FirestoreManager.FIELD_ECO_SCORE;

    public static final String FIELD_USER_ID = FirestoreManager.FIELD_USER_ID;
    public static final String FIELD_SOURCE = FirestoreManager.FIELD_SOURCE;
    public static final String FIELD_DESTINATION = FirestoreManager.FIELD_DESTINATION;
    public static final String FIELD_VEHICLE = FirestoreManager.FIELD_VEHICLE;
    public static final String FIELD_DISTANCE = FirestoreManager.FIELD_DISTANCE;
    public static final String FIELD_DURATION = FirestoreManager.FIELD_DURATION;
    public static final String FIELD_EMISSION = FirestoreManager.FIELD_EMISSION;
    public static final String FIELD_ECO_SCORE_ROUTE = FirestoreManager.FIELD_ECO_SCORE_ROUTE;
    public static final String FIELD_FUEL = FirestoreManager.FIELD_FUEL;
    public static final String FIELD_COST = FirestoreManager.FIELD_COST;
    public static final String FIELD_RECOMMENDATION = FirestoreManager.FIELD_RECOMMENDATION;
    public static final String FIELD_DATE = FirestoreManager.FIELD_DATE;
    public static final String FIELD_TIME = FirestoreManager.FIELD_TIME;
    public static final String FIELD_TIMESTAMP = FirestoreManager.FIELD_TIMESTAMP;

    public static FirebaseFirestore getDb() {
        return FirestoreManager.getInstance().getDb();
    }

    @Nullable
    public static String getCurrentUid() {
        return FirestoreManager.getInstance().getCurrentUid();
    }

    @Nullable
    public static FirebaseUser getCurrentUser() {
        return FirestoreManager.getInstance().getCurrentUser();
    }

    public static void getUserProfile(@NonNull String uid, @NonNull OnCompleteListener<DocumentSnapshot> listener) {
        FirestoreManager.getInstance().getUser(uid, listener);
    }

    public static void getUserTrips(@NonNull String uid, @NonNull OnCompleteListener<QuerySnapshot> listener) {
        FirestoreManager.getInstance().getTripHistory(uid, listener);
    }

    public static ListenerRegistration listenToUserTrips(@NonNull String uid, @NonNull EventListener<QuerySnapshot> listener) {
        return FirestoreManager.getInstance().getDashboardStats(uid, listener);
    }

    public static void saveRouteTrip(@NonNull Map<String, Object> tripData, @Nullable OnCompleteListener<DocumentReference> listener) {
        FirestoreManager.getInstance().saveTrip(tripData, listener);
    }

    public static void invalidateProfileCache(@Nullable String uid) {
        FirestoreManager.getInstance().invalidateProfileCache(uid);
    }

    public static void updateUser(@NonNull String uid, @NonNull Map<String, Object> updateData, @Nullable OnCompleteListener<Void> listener) {
        FirestoreManager.getInstance().updateUser(uid, updateData, listener);
    }

    public static void deleteRouteTrip(@NonNull String docId, @Nullable OnCompleteListener<Void> listener) {
        FirestoreManager.getInstance().deleteTrip(docId, listener);
    }
}
