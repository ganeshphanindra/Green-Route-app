package com.greenroute.app.auth;

import android.graphics.Color;

public class PasswordStrengthUtils {

    public enum StrengthLevel {
        WEAK("Weak", Color.parseColor("#F44336"), 33),
        MEDIUM("Medium", Color.parseColor("#FF9800"), 66),
        STRONG("Strong", Color.parseColor("#4CAF50"), 100);

        private final String label;
        private final int color;
        private final int progressPercentage;

        StrengthLevel(String label, int color, int progressPercentage) {
            this.label = label;
            this.color = color;
            this.progressPercentage = progressPercentage;
        }

        public String getLabel() {
            return label;
        }

        public int getColor() {
            return color;
        }

        public int getProgressPercentage() {
            return progressPercentage;
        }
    }

    public static class PasswordCriteria {
        public boolean minLength;
        public boolean hasUppercase;
        public boolean hasLowercase;
        public boolean hasNumber;
        public boolean hasSpecialChar;

        public PasswordCriteria(boolean minLength, boolean hasUppercase, boolean hasLowercase, boolean hasNumber, boolean hasSpecialChar) {
            this.minLength = minLength;
            this.hasUppercase = hasUppercase;
            this.hasLowercase = hasLowercase;
            this.hasNumber = hasNumber;
            this.hasSpecialChar = hasSpecialChar;
        }
    }

    public static PasswordCriteria evaluateCriteria(String password) {
        if (password == null) {
            return new PasswordCriteria(false, false, false, false, false);
        }

        boolean minLength = password.length() >= 8;
        boolean hasUppercase = password.matches(".*[A-Z].*");
        boolean hasLowercase = password.matches(".*[a-z].*");
        boolean hasNumber = password.matches(".*[0-9].*");
        boolean hasSpecialChar = password.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?].*");

        return new PasswordCriteria(minLength, hasUppercase, hasLowercase, hasNumber, hasSpecialChar);
    }

    public static StrengthLevel calculateStrength(PasswordCriteria criteria) {
        int metCount = 0;
        if (criteria.minLength) metCount++;
        if (criteria.hasUppercase) metCount++;
        if (criteria.hasLowercase) metCount++;
        if (criteria.hasNumber) metCount++;
        if (criteria.hasSpecialChar) metCount++;

        if (metCount <= 2) {
            return StrengthLevel.WEAK;
        } else if (metCount <= 4) {
            return StrengthLevel.MEDIUM;
        } else {
            return StrengthLevel.STRONG;
        }
    }
}
