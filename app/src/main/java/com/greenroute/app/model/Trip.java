package com.greenroute.app.model;

public class Trip {
    private String documentId;
    private String userId;
    private String email;
    private String source;
    private String destination;
    private String vehicle;
    private String distance;
    private String duration;
    private String fuel;
    private String cost;
    private double emission;
    private String ecoScore;
    private String recommendation;
    private String date;
    private String time;
    private long timestamp;

    public Trip() {
        // Required for Firestore deserialization
    }

    public Trip(String documentId, String userId, String email, String source, String destination,
                String vehicle, String distance, String duration, String fuel, String cost,
                double emission, String ecoScore, String recommendation, String date, String time, long timestamp) {
        this.documentId = documentId;
        this.userId = userId;
        this.email = email;
        this.source = source;
        this.destination = destination;
        this.vehicle = vehicle;
        this.distance = distance;
        this.duration = duration;
        this.fuel = fuel;
        this.cost = cost;
        this.emission = emission;
        this.ecoScore = ecoScore;
        this.recommendation = recommendation;
        this.date = date;
        this.time = time;
        this.timestamp = timestamp;
    }

    public String getDocumentId() {
        return documentId;
    }

    public void setDocumentId(String documentId) {
        this.documentId = documentId;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public String getDestination() {
        return destination;
    }

    public void setDestination(String destination) {
        this.destination = destination;
    }

    public String getVehicle() {
        return vehicle;
    }

    public void setVehicle(String vehicle) {
        this.vehicle = vehicle;
    }

    public String getDistance() {
        return distance;
    }

    public void setDistance(String distance) {
        this.distance = distance;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getFuel() {
        return fuel;
    }

    public void setFuel(String fuel) {
        this.fuel = fuel;
    }

    public String getCost() {
        return cost;
    }

    public void setCost(String cost) {
        this.cost = cost;
    }

    public double getEmission() {
        return emission;
    }

    public void setEmission(double emission) {
        this.emission = emission;
    }

    public String getEcoScore() {
        return ecoScore;
    }

    public void setEcoScore(String ecoScore) {
        this.ecoScore = ecoScore;
    }

    public String getRecommendation() {
        return recommendation;
    }

    public void setRecommendation(String recommendation) {
        this.recommendation = recommendation;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(long timestamp) {
        this.timestamp = timestamp;
    }
}
