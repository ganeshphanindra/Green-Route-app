package com.greenroute.app.adapter;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.text.Spannable;
import android.text.SpannableStringBuilder;
import android.text.style.ForegroundColorSpan;
import android.text.style.StyleSpan;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.Filter;
import android.widget.Filterable;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.greenroute.app.R;
import com.greenroute.app.model.PlaceSuggestion;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class PlaceAutocompleteAdapter extends ArrayAdapter<PlaceSuggestion> implements Filterable {

    private List<PlaceSuggestion> items = new ArrayList<>();
    private final LayoutInflater inflater;
    private String queryText = "";
    private boolean isLoading = false;
    private boolean isEmptyState = false;

    public PlaceAutocompleteAdapter(@NonNull Context context, @NonNull List<PlaceSuggestion> suggestions) {
        super(context, 0, suggestions);
        this.inflater = LayoutInflater.from(context);
        this.items = new ArrayList<>(suggestions);
    }

    public void setItems(List<PlaceSuggestion> newItems) {
        this.items = new ArrayList<>(newItems);
        this.isLoading = false;
        this.isEmptyState = false;
        notifyDataSetChanged();
    }

    public void setQueryText(String query) {
        this.queryText = query != null ? query.trim() : "";
    }

    public void setLoading(boolean loading) {
        this.isLoading = loading;
        this.isEmptyState = false;
        notifyDataSetChanged();
    }

    public void setEmptyState(boolean empty) {
        this.isEmptyState = empty;
        this.isLoading = false;
        this.items.clear();
        notifyDataSetChanged();
    }

    @Override
    public int getCount() {
        if (isLoading || isEmptyState) return 1;
        return items.size();
    }

    @Nullable
    @Override
    public PlaceSuggestion getItem(int position) {
        if (isLoading || isEmptyState || position < 0 || position >= items.size()) {
            return null;
        }
        return items.get(position);
    }

    @NonNull
    @Override
    public View getView(int position, @Nullable View convertView, @NonNull ViewGroup parent) {
        if (convertView == null) {
            convertView = inflater.inflate(R.layout.item_place_suggestion, parent, false);
        }

        TextView tvPlaceName = convertView.findViewById(R.id.tvPlaceName);
        TextView tvPlaceSubtitle = convertView.findViewById(R.id.tvPlaceSubtitle);

        if (isLoading) {
            tvPlaceName.setText("🔄 Searching places...");
            tvPlaceName.setTextColor(Color.parseColor("#2E7D32"));
            tvPlaceSubtitle.setText("Please wait");
            tvPlaceSubtitle.setVisibility(View.VISIBLE);
            return convertView;
        }

        if (isEmptyState) {
            tvPlaceName.setText("⚠️ No matching places found.");
            tvPlaceName.setTextColor(Color.parseColor("#757575"));
            tvPlaceSubtitle.setText("Try typing a different location");
            tvPlaceSubtitle.setVisibility(View.VISIBLE);
            return convertView;
        }

        PlaceSuggestion suggestion = getItem(position);
        if (suggestion != null) {
            String nameText = "📍 " + suggestion.getName();
            SpannableStringBuilder spannable = new SpannableStringBuilder(nameText);

            if (!queryText.isEmpty()) {
                String nameLower = nameText.toLowerCase(Locale.getDefault());
                String queryLower = queryText.toLowerCase(Locale.getDefault());
                int startPos = nameLower.indexOf(queryLower);
                if (startPos >= 0) {
                    int endPos = startPos + queryLower.length();
                    spannable.setSpan(new StyleSpan(Typeface.BOLD), startPos, endPos, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE);
                    spannable.setSpan(new ForegroundColorSpan(Color.parseColor("#2E7D32")), startPos, endPos, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE);
                }
            }

            tvPlaceName.setText(spannable);
            tvPlaceName.setTextColor(Color.parseColor("#212121"));

            if (suggestion.getSubtitle() != null && !suggestion.getSubtitle().isEmpty()) {
                tvPlaceSubtitle.setText(suggestion.getSubtitle());
                tvPlaceSubtitle.setVisibility(View.VISIBLE);
            } else {
                tvPlaceSubtitle.setVisibility(View.GONE);
            }
        }

        return convertView;
    }

    @NonNull
    @Override
    public Filter getFilter() {
        return new Filter() {
            @Override
            protected FilterResults performFiltering(CharSequence constraint) {
                FilterResults results = new FilterResults();
                results.values = items;
                results.count = getCount();
                return results;
            }

            @Override
            protected void publishResults(CharSequence constraint, FilterResults results) {
                notifyDataSetChanged();
            }
        };
    }
}
