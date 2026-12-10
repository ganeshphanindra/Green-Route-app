package com.greenroute.app;

import android.content.Context;
import android.widget.ImageView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.bumptech.glide.Glide;
import com.bumptech.glide.GlideBuilder;
import com.bumptech.glide.annotation.GlideModule;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.bumptech.glide.load.engine.cache.InternalCacheDiskCacheFactory;
import com.bumptech.glide.load.engine.cache.LruResourceCache;
import com.bumptech.glide.load.resource.drawable.DrawableTransitionOptions;
import com.bumptech.glide.module.AppGlideModule;
import com.bumptech.glide.request.RequestOptions;

@GlideModule
public final class GreenRouteGlideModule extends AppGlideModule {

    @Override
    public void applyOptions(@NonNull Context context, @NonNull GlideBuilder builder) {
        // Memory cache size: 20MB
        int memoryCacheSizeBytes = 1024 * 1024 * 20;
        builder.setMemoryCache(new LruResourceCache(memoryCacheSizeBytes));

        // Disk cache size: 50MB
        int diskCacheSizeBytes = 1024 * 1024 * 50;
        builder.setDiskCache(new InternalCacheDiskCacheFactory(context, diskCacheSizeBytes));

        // Global RequestOptions
        builder.setDefaultRequestOptions(
                new RequestOptions()
                        .diskCacheStrategy(DiskCacheStrategy.ALL)
                        .skipMemoryCache(false)
        );
    }

    @Override
    public boolean isManifestParsingEnabled() {
        return false;
    }

    /**
     * Optimized static method to load images into ImageView with full caching and crossfade transition
     */
    public static void loadImage(@NonNull Context context, @Nullable String url, @NonNull ImageView imageView, int placeholderResId) {
        if (url == null || url.trim().isEmpty()) {
            imageView.setImageResource(placeholderResId);
            return;
        }

        Glide.with(context)
                .load(url.trim())
                .apply(new RequestOptions()
                        .placeholder(placeholderResId)
                        .error(placeholderResId)
                        .diskCacheStrategy(DiskCacheStrategy.ALL)
                        .dontTransform())
                .transition(DrawableTransitionOptions.withCrossFade(200))
                .into(imageView);
    }
}
