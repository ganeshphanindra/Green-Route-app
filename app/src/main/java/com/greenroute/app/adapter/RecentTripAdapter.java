package com.greenroute.app.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.greenroute.app.R;
import com.greenroute.app.model.Trip;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class RecentTripAdapter extends RecyclerView.Adapter<RecentTripAdapter.ViewHolder> {

    private List<Trip> trips = new ArrayList<>();

    public void setTrips(List<Trip> trips) {
        this.trips = trips != null ? trips : new ArrayList<>();
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_recent_trip, parent, false);
        return new ViewHolder(v);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Trip trip = trips.get(position);

        String vehicle = trip.getVehicle() != null ? trip.getVehicle() : "Car";
        String emoji;
        switch (vehicle.toLowerCase(Locale.getDefault())) {
            case "bike": emoji = "🏍"; break;
            case "bus": emoji = "🚌"; break;
            case "cycle": emoji = "🚲"; break;
            case "walk": emoji = "🚶"; break;
            default: emoji = "🚗"; break;
        }
        holder.tvRecentVehicle.setText(emoji);

        String src = trip.getSource() != null ? trip.getSource() : "Source";
        String dst = trip.getDestination() != null ? trip.getDestination() : "Destination";
        holder.tvRecentRoute.setText(src + " ➔ " + dst);

        String dist = trip.getDistance() != null ? trip.getDistance() : "0 km";
        double co2Saved = trip.getEmission();
        String date = trip.getDate() != null ? trip.getDate() : "N/A";

        holder.tvRecentDetails.setText(String.format(Locale.getDefault(), "%s • CO₂ Saved: %.1f kg • Date: %s", dist, co2Saved, date));
    }

    @Override
    public int getItemCount() {
        return trips.size();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvRecentVehicle, tvRecentRoute, tvRecentDetails;

        ViewHolder(View itemView) {
            super(itemView);
            tvRecentVehicle = itemView.findViewById(R.id.tvRecentVehicle);
            tvRecentRoute = itemView.findViewById(R.id.tvRecentRoute);
            tvRecentDetails = itemView.findViewById(R.id.tvRecentDetails);
        }
    }
}
