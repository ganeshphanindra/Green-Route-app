package com.greenroute.app.auth;

import android.content.Context;
import android.content.SharedPreferences;

public class AuthPreferences {

    private static final String PREF_NAME = "greenroute_auth_prefs";
    private static final String KEY_REMEMBER_ME = "remember_me";
    private static final String KEY_EMAIL_PHONE = "saved_email_phone";
    private static final String KEY_PASSWORD = "saved_password";
    private static final String KEY_AUTO_LOGIN = "auto_login";

    private final SharedPreferences prefs;

    public AuthPreferences(Context context) {
        prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
    }

    public void setRememberMe(boolean remember) {
        prefs.edit().putBoolean(KEY_REMEMBER_ME, remember).apply();
    }

    public boolean isRememberMe() {
        return prefs.getBoolean(KEY_REMEMBER_ME, false);
    }

    public void saveCredentials(String emailOrPhone, String password) {
        prefs.edit()
                .putString(KEY_EMAIL_PHONE, emailOrPhone)
                .putString(KEY_PASSWORD, password)
                .apply();
    }

    public String getSavedEmailOrPhone() {
        return prefs.getString(KEY_EMAIL_PHONE, "");
    }

    public String getSavedPassword() {
        return prefs.getString(KEY_PASSWORD, "");
    }

    public void setAutoLogin(boolean autoLogin) {
        prefs.edit().putBoolean(KEY_AUTO_LOGIN, autoLogin).apply();
    }

    public boolean isAutoLogin() {
        return prefs.getBoolean(KEY_AUTO_LOGIN, true);
    }

    public void clear() {
        prefs.edit().clear().apply();
    }
}
