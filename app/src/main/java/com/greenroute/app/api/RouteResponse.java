package com.greenroute.app.api;

import java.util.List;

public class RouteResponse {

    public List<Route> routes;

    public static class Route {
        public Summary summary;
    }

    public static class Summary {
        public double distance;
        public double duration;
    }
}