package com.greenroute.app.model;

public class PlaceSuggestion {

    private String placeId;
    private String name;
    private String subtitle;
    private String fullLabel;
    private double latitude;
    private double longitude;

    public PlaceSuggestion(String placeId, String name, String subtitle, String fullLabel, double latitude, double longitude) {
        this.placeId = placeId;
        this.name = name;
        this.subtitle = subtitle;
        this.fullLabel = fullLabel;
        this.latitude = latitude;
        this.longitude = longitude;
    }

    public PlaceSuggestion(String name, String subtitle, String fullLabel, double latitude, double longitude) {
        this(name, name, subtitle, fullLabel, latitude, longitude);
    }

    public String getPlaceId() {
        return placeId != null ? placeId : name;
    }

    public String getName() {
        return name;
    }

    public String getSubtitle() {
        return subtitle;
    }

    public String getFullLabel() {
        return fullLabel;
    }

    public double getLatitude() {
        return latitude;
    }

    public double getLongitude() {
        return longitude;
    }
}
