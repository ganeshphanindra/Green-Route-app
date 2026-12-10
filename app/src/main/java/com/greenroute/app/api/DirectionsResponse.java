package com.greenroute.app.api;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class DirectionsResponse {
    @SerializedName("status")
    public String status;

    @SerializedName("error_message")
    public String errorMessage;
    @SerializedName("routes")
    public List<Route> routes;

    public static class Route {

        @SerializedName("legs")
        public List<Leg> legs;

        @SerializedName("overview_polyline")
        public OverviewPolyline overviewPolyline;

    }

    public static class Leg {

        @SerializedName("distance")
        public Distance distance;

        @SerializedName("duration")
        public Duration duration;

        @SerializedName("start_address")
        public String startAddress;

        @SerializedName("end_address")
        public String endAddress;

    }
    public static class Distance {

        @SerializedName("text")
        public String text;

        @SerializedName("value")
        public int value;

    }

    public static class Duration {

        @SerializedName("text")
        public String text;

        @SerializedName("value")
        public int value;

    }

    public static class OverviewPolyline {

        @SerializedName("points")
        public String points;

    }
}