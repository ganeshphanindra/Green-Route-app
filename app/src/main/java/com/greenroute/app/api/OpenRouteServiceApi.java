package com.greenroute.app.api;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.Headers;
import retrofit2.http.POST;
import retrofit2.http.Path;
import retrofit2.http.Query;

public interface OpenRouteServiceApi {

    @GET("geocode/search")
    Call<GeocodeResponse> geocode(
            @Header("Authorization") String apiKey,
            @Query("text") String text,
            @Query("size") int size
    );

    @Headers("Content-Type: application/json")
    @POST("v2/directions/{profile}")
    Call<RouteResponse> getRoute(
            @Header("Authorization") String apiKey,
            @Path("profile") String profile,
            @Body RouteRequest request
    );

    @GET("geocode/reverse")
    Call<GeocodeResponse> reverseGeocode(
            @Header("Authorization") String apiKey,
            @Query("point.lon") double lon,
            @Query("point.lat") double lat,
            @Query("size") int size
    );
}
