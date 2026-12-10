package com.greenroute.app;

public class Constants {

    public static final String API_KEY =
            "5b3ce3597851110001cf6248dae477433a334b22a99554ddafb57be5";

    // Firestore Collections
    public static final String COLLECTION_USERS = FirestoreHelper.COLLECTION_USERS;
    public static final String COLLECTION_ROUTE_HISTORY = FirestoreHelper.COLLECTION_ROUTE_HISTORY;
    public static final String COLLECTION_ROUTES = FirestoreHelper.COLLECTION_ROUTES;

    // Document Field Constants
    public static final String FIELD_USER_ID = FirestoreHelper.FIELD_USER_ID;
    public static final String FIELD_NAME = FirestoreHelper.FIELD_NAME;
    public static final String FIELD_EMAIL = FirestoreHelper.FIELD_EMAIL;
    public static final String FIELD_PROFILE_IMAGE = FirestoreHelper.FIELD_PROFILE_IMAGE;
}