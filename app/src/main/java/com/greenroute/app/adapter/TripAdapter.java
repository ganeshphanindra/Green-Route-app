package com.greenroute.app.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.CheckBox;
import android.widget.ImageButton;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.greenroute.app.R;
import com.greenroute.app.model.Trip;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

public class TripAdapter extends RecyclerView.Adapter<TripAdapter.TripViewHolder> {

    public interface OnTripClickListener {
        void onTripClick(Trip trip);
    }

    public interface OnTripDeleteListener {
        void onTripDelete(Trip trip, int position);
    }

    public interface OnSelectionChangedListener {
        void onSelectionChanged(int selectedCount);
    }

    private List<Trip> tripList;
    private List<Trip> fullList;
    private final OnTripClickListener clickListener;
    private final OnTripDeleteListener deleteListener;
    private OnSelectionChangedListener selectionChangedListener;

    private boolean selectionMode = false;
    private final Set<String> selectedDocIds = new HashSet<>();

    public TripAdapter(List<Trip> tripList, OnTripClickListener clickListener, OnTripDeleteListener deleteListener) {
        this.tripList = new ArrayList<>(tripList);
        this.fullList = new ArrayList<>(tripList);
        this.clickListener = clickListener;
        this.deleteListener = deleteListener;
    }

    public void setOnSelectionChangedListener(OnSelectionChangedListener listener) {
        this.selectionChangedListener = listener;
    }

    public void setSelectionMode(boolean enabled) {
        this.selectionMode = enabled;
        if (!enabled) {
            selectedDocIds.clear();
        }
        notifyDataSetChanged();
        if (selectionChangedListener != null) {
            selectionChangedListener.onSelectionChanged(selectedDocIds.size());
        }
    }

    public boolean isSelectionMode() {
        return selectionMode;
    }

    public void selectAll() {
        selectedDocIds.clear();
        for (Trip trip : tripList) {
            if (trip.getDocumentId() != null) {
                selectedDocIds.add(trip.getDocumentId());
            }
        }
        notifyDataSetChanged();
        if (selectionChangedListener != null) {
            selectionChangedListener.onSelectionChanged(selectedDocIds.size());
        }
    }

    public void clearSelection() {
        selectedDocIds.clear();
        notifyDataSetChanged();
        if (selectionChangedListener != null) {
            selectionChangedListener.onSelectionChanged(0);
        }
    }

    public List<Trip> getSelectedTrips() {
        List<Trip> result = new ArrayList<>();
        for (Trip trip : tripList) {
            if (trip.getDocumentId() != null && selectedDocIds.contains(trip.getDocumentId())) {
                result.add(trip);
            }
        }
        return result;
    }

    public void toggleSelection(Trip trip) {
        if (trip == null || trip.getDocumentId() == null) return;
        if (selectedDocIds.contains(trip.getDocumentId())) {
            selectedDocIds.remove(trip.getDocumentId());
        } else {
            selectedDocIds.add(trip.getDocumentId());
        }
        notifyDataSetChanged();
        if (selectionChangedListener != null) {
            selectionChangedListener.onSelectionChanged(selectedDocIds.size());
        }
    }

    public void setTrips(List<Trip> trips) {
        this.fullList = new ArrayList<>(trips);
        this.tripList = new ArrayList<>(trips);
        notifyDataSetChanged();
    }

    public void filter(String query) {
        tripList.clear();
        if (query == null || query.trim().isEmpty()) {
            tripList.addAll(fullList);
        } else {
            String filterPattern = query.toLowerCase(Locale.getDefault()).trim();
            for (Trip item : fullList) {
                boolean matchesSource = item.getSource() != null && item.getSource().toLowerCase(Locale.getDefault()).contains(filterPattern);
                boolean matchesDest = item.getDestination() != null && item.getDestination().toLowerCase(Locale.getDefault()).contains(filterPattern);
                boolean matchesVehicle = item.getVehicle() != null && item.getVehicle().toLowerCase(Locale.getDefault()).contains(filterPattern);

                if (matchesSource || matchesDest || matchesVehicle) {
                    tripList.add(item);
                }
            }
        }
        notifyDataSetChanged();
    }

    public void removeTripAt(int position) {
        if (position >= 0 && position < tripList.size()) {
            Trip trip = tripList.get(position);
            if (trip.getDocumentId() != null) {
                selectedDocIds.remove(trip.getDocumentId());
            }
            tripList.remove(position);
            fullList.remove(trip);
            notifyItemRemoved(position);
            if (selectionChangedListener != null) {
                selectionChangedListener.onSelectionChanged(selectedDocIds.size());
            }
        }
    }

    @NonNull
    @Override
    public TripViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_trip, parent, false);
        return new TripViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull TripViewHolder holder, int position) {
        Trip trip = tripList.get(position);
        boolean isSelected = trip.getDocumentId() != null && selectedDocIds.contains(trip.getDocumentId());
        holder.bind(trip, clickListener, deleteListener, selectionMode, isSelected, v -> toggleSelection(trip));

        holder.itemView.setTranslationY(60f);
        holder.itemView.setAlpha(0f);
        holder.itemView.animate()
                .translationY(0f)
                .alpha(1.0f)
                .setStartDelay(Math.min(position * 50, 400))
                .setDuration(400)
                .setInterpolator(new android.view.animation.DecelerateInterpolator())
                .start();
    }

    @Override
    public int getItemCount() {
        return tripList.size();
    }

    public static class TripViewHolder extends RecyclerView.ViewHolder {

        private final CheckBox cbSelectTrip;
        private final TextView tvTripDateTime;
        private final TextView tvTripVehicle;
        private final TextView tvTripSource;
        private final TextView tvTripDestination;
        private final TextView tvTripDistance;
        private final TextView tvTripDuration;
        private final TextView tvTripEmission;
        private final TextView tvTripFuel;
        private final TextView tvTripCost;
        private final TextView tvTripEcoScore;
        private final TextView tvTripRecommendation;
        private final ImageButton btnDeleteTrip;

        public TripViewHolder(@NonNull View itemView) {
            super(itemView);
            cbSelectTrip = itemView.findViewById(R.id.cbSelectTrip);
            tvTripDateTime = itemView.findViewById(R.id.tvTripDateTime);
            tvTripVehicle = itemView.findViewById(R.id.tvTripVehicle);
            tvTripSource = itemView.findViewById(R.id.tvTripSource);
            tvTripDestination = itemView.findViewById(R.id.tvTripDestination);
            tvTripDistance = itemView.findViewById(R.id.tvTripDistance);
            tvTripDuration = itemView.findViewById(R.id.tvTripDuration);
            tvTripEmission = itemView.findViewById(R.id.tvTripEmission);
            tvTripFuel = itemView.findViewById(R.id.tvTripFuel);
            tvTripCost = itemView.findViewById(R.id.tvTripCost);
            tvTripEcoScore = itemView.findViewById(R.id.tvTripEcoScore);
            tvTripRecommendation = itemView.findViewById(R.id.tvTripRecommendation);
            btnDeleteTrip = itemView.findViewById(R.id.btnDeleteTrip);
        }

        public void bind(Trip trip, OnTripClickListener clickListener, OnTripDeleteListener deleteListener, boolean isSelectionMode, boolean isSelected, View.OnClickListener onSelectListener) {
            if (cbSelectTrip != null) {
                cbSelectTrip.setVisibility(isSelectionMode ? View.VISIBLE : View.GONE);
                cbSelectTrip.setChecked(isSelected);
            }

            String dateStr = trip.getDate() != null ? trip.getDate() : "";
            String timeStr = trip.getTime() != null ? trip.getTime() : "";
            String dateTime = (dateStr + " " + timeStr).trim();
            if (dateTime.isEmpty()) dateTime = "N/A";
            tvTripDateTime.setText("📅 " + dateTime);

            String vehicleStr = trip.getVehicle() != null ? trip.getVehicle() : "Car";
            String vehicleIcon;
            switch (vehicleStr.toLowerCase(Locale.getDefault())) {
                case "bike": vehicleIcon = "🏍 Bike"; break;
                case "bus": vehicleIcon = "🚌 Bus"; break;
                case "cycle": vehicleIcon = "🚲 Cycle"; break;
                case "walk": vehicleIcon = "🚶 Walk"; break;
                default: vehicleIcon = "🚗 Car"; break;
            }
            tvTripVehicle.setText(vehicleIcon);

            tvTripSource.setText("📍 From: " + (trip.getSource() != null ? trip.getSource() : "N/A"));
            tvTripDestination.setText("🏁 To: " + (trip.getDestination() != null ? trip.getDestination() : "N/A"));

            tvTripDistance.setText(trip.getDistance() != null ? trip.getDistance() : "N/A");
            tvTripDuration.setText(trip.getDuration() != null ? trip.getDuration() : "N/A");
            tvTripEmission.setText(String.format(Locale.getDefault(), "%.2f kg", trip.getEmission()));
            tvTripFuel.setText(trip.getFuel() != null ? trip.getFuel() : "N/A");
            tvTripCost.setText(trip.getCost() != null ? trip.getCost() : "N/A");
            tvTripEcoScore.setText(trip.getEcoScore() != null ? trip.getEcoScore() : "N/A");

            if (trip.getRecommendation() != null && !trip.getRecommendation().isEmpty()) {
                tvTripRecommendation.setText(trip.getRecommendation());
                tvTripRecommendation.setVisibility(View.VISIBLE);
            } else {
                tvTripRecommendation.setVisibility(View.GONE);
            }

            itemView.setOnClickListener(v -> {
                if (isSelectionMode) {
                    if (onSelectListener != null) onSelectListener.onClick(v);
                } else {
                    if (clickListener != null) clickListener.onTripClick(trip);
                }
            });

            btnDeleteTrip.setOnClickListener(v -> {
                if (deleteListener != null) {
                    int pos = getAdapterPosition();
                    if (pos != RecyclerView.NO_POSITION) {
                        deleteListener.onTripDelete(trip, pos);
                    }
                }
            });
        }
    }
}
