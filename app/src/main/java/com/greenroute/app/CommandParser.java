package com.greenroute.app;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.Arrays;
import java.util.List;
import java.util.Random;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class CommandParser {

    public enum CommandType {
        OPEN_ANALYTICS,
        OPEN_HISTORY,
        OPEN_PROFILE,
        OPEN_SETTINGS,
        OPEN_NAVIGATION,
        OPEN_ECO_TIPS,
        SHOW_BADGE,
        SHOW_RECENT_TRIPS,
        SHOW_WEEKLY_ACTIVITY,
        SHOW_VEHICLE_USAGE,
        UNKNOWN
    }

    public static class ParseResult {
        private final CommandType type;
        private final String responseText;
        private final String source;
        private final String destination;
        private final String vehicle;

        public ParseResult(CommandType type, String responseText) {
            this(type, responseText, null, null, null);
        }

        public ParseResult(CommandType type, String responseText, String source, String destination, String vehicle) {
            this.type = type;
            this.responseText = responseText;
            this.source = source;
            this.destination = destination;
            this.vehicle = vehicle;
        }

        public CommandType getType() {
            return type;
        }

        public String getResponseText() {
            return responseText;
        }

        public String getSource() {
            return source;
        }

        public String getDestination() {
            return destination;
        }

        public String getVehicle() {
            return vehicle;
        }
    }

    private static final List<String> ECO_TIPS = Arrays.asList(
            "Drive smoothly and avoid aggressive acceleration to save up to 20% fuel.",
            "Keep your tyres inflated to the recommended pressure to improve fuel mileage.",
            "Avoid unnecessary idling; turn off your engine when stopped for more than 30 seconds.",
            "Prefer cycling or walking for short trips under 2 kilometers.",
            "Use public transportation like buses and trains to reduce per-capita carbon emissions.",
            "Plan your routes in advance with GreenRoute to avoid heavy traffic and extra distance.",
            "Remove unnecessary roof racks or heavy cargo to improve vehicle aerodynamics.",
            "Combine multiple errands into a single trip to minimize total distance traveled."
    );

    private static final Pattern NAVIGATE_PATTERN = Pattern.compile(
            "(?i)^(?:navigate|route|go|travel|drive)?\\s*(?:from\\s+)?([a-zA-Z0-9\\s,]+?)\\s+to\\s+([a-zA-Z0-9\\s,]+)$"
    );

    public static ParseResult parse(String input, Context context) {
        if (input == null || input.trim().isEmpty()) {
            return new ParseResult(CommandType.UNKNOWN, getUnknownResponse());
        }

        String raw = input.trim();
        String lower = raw.toLowerCase();

        // 1. Navigation Command
        Matcher navMatcher = NAVIGATE_PATTERN.matcher(raw);
        if (navMatcher.matches()) {
            String source = navMatcher.group(1).trim();
            String destination = navMatcher.group(2).trim();
            if (!source.isEmpty() && !destination.isEmpty()) {
                return new ParseResult(
                        CommandType.OPEN_NAVIGATION,
                        "Opening navigation route from " + capitalize(source) + " to " + capitalize(destination) + ".",
                        capitalize(source),
                        capitalize(destination),
                        null
                );
            }
        }

        if (lower.contains("navigate") || lower.contains("route") || lower.contains("map")) {
            String sourcePart = null;
            String destPart = null;
            if (lower.contains(" to ")) {
                String[] parts = lower.split(" to ");
                sourcePart = parts[0].replace("navigate", "").replace("from", "").trim();
                destPart = parts[1].trim();
            } else if (lower.contains("navigate to")) {
                destPart = lower.replace("navigate to", "").trim();
            }
            return new ParseResult(
                    CommandType.OPEN_NAVIGATION,
                    "Opening navigation map...",
                    sourcePart != null && !sourcePart.isEmpty() ? capitalize(sourcePart) : null,
                    destPart != null && !destPart.isEmpty() ? capitalize(destPart) : "Destination",
                    null
            );
        }

        // 2. Specific Show Analytics Features
        if (lower.contains("badge") || lower.contains("eco badge")) {
            return new ParseResult(CommandType.SHOW_BADGE, "Showing your Eco Badge status:\n🏆 Carbon Saver Pro (Score: 2.9 ★)");
        }

        if (lower.contains("recent trips") || lower.contains("recent trip")) {
            return new ParseResult(CommandType.SHOW_RECENT_TRIPS, "Opening your recent trip history...");
        }

        if (lower.contains("weekly activity") || lower.contains("weekly chart") || lower.contains("trips per day")) {
            return new ParseResult(CommandType.SHOW_WEEKLY_ACTIVITY, "Opening Eco Analytics Weekly Activity chart...");
        }

        if (lower.contains("vehicle usage") || lower.contains("vehicle chart") || lower.contains("doughnut")) {
            return new ParseResult(CommandType.SHOW_VEHICLE_USAGE, "Opening Eco Analytics Vehicle Usage chart...");
        }

        // 3. Screen Navigation Commands
        if (lower.contains("eco analytics") || lower.contains("analytics")) {
            return new ParseResult(CommandType.OPEN_ANALYTICS, "Opening Eco Analytics...");
        }

        if (lower.contains("history") || lower.contains("trips")) {
            return new ParseResult(CommandType.OPEN_HISTORY, "Opening History...");
        }

        if (lower.contains("settings") || lower.contains("setting")) {
            return new ParseResult(CommandType.OPEN_SETTINGS, "Opening Settings...");
        }

        if (lower.contains("profile") || lower.contains("user profile")) {
            return new ParseResult(CommandType.OPEN_PROFILE, "Opening Profile...");
        }

        // 4. Eco Tips
        if (lower.contains("tip") || lower.contains("tips") || lower.contains("eco tip")) {
            String randomTip = getRandomEcoTip();
            return new ParseResult(CommandType.OPEN_ECO_TIPS, "🌱 Eco Tip:\n" + randomTip);
        }

        // 5. Unknown Command Fallback
        return new ParseResult(CommandType.UNKNOWN, getUnknownResponse());
    }

    private static String getRandomEcoTip() {
        Random random = new Random();
        int index = random.nextInt(ECO_TIPS.size());
        return ECO_TIPS.get(index);
    }

    private static String getUnknownResponse() {
        return "I can assist you with GreenRoute navigation, Eco Analytics, trip history, and eco tips.";
    }

    private static String capitalize(String str) {
        if (str == null || str.isEmpty()) return str;
        return Character.toUpperCase(str.charAt(0)) + str.substring(1);
    }
}
