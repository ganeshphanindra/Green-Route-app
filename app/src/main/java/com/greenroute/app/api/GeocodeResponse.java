package com.greenroute.app.api;

import java.util.List;

public class GeocodeResponse {
    public List<Feature> features;

    public static class Feature {
        public Geometry geometry;
        public Property properties;
    }

    public static class Geometry {
        public List<Double> coordinates; // [longitude, latitude]
    }

    public static class Property {
        public String id;
        public String name;
        public String label;
        public String locality;
        public String county;
        public String region;
        public String country;
    }
}