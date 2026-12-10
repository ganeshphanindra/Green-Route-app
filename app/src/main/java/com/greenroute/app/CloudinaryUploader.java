package com.greenroute.app;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.util.Log;

import androidx.annotation.NonNull;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;

import okhttp3.Call;
import okhttp3.Callback;
import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

/**
 * Utility for uploading profile pictures directly to Cloudinary using unsigned upload preset.
 * Compresses images to ~1080px max dimension before upload to minimize bandwidth and upload time.
 */
public class CloudinaryUploader {

    private static final String TAG = "CloudinaryUploader";

    public static final String CLOUD_NAME = "qgn1qpco";
    public static final String UPLOAD_PRESET = "greenroute_profile";
    private static final String UPLOAD_URL = "https://api.cloudinary.com/v1_1/" + CLOUD_NAME + "/image/upload";
    private static final int MAX_DIMENSION_PX = 1080;

    public interface UploadCallback {
        void onSuccess(String secureUrl);
        void onError(String errorMessage);
    }

    /**
     * Upload an image from Uri to Cloudinary with compression to ~1080px.
     */
    public static void uploadImage(@NonNull Context context, @NonNull Uri imageUri, @NonNull UploadCallback callback) {
        new Thread(() -> {
            try {
                byte[] imageBytes = compressImageUri(context, imageUri, MAX_DIMENSION_PX);
                if (imageBytes == null || imageBytes.length == 0) {
                    callback.onError("Unable to process or compress selected image");
                    return;
                }
                executeCloudinaryUpload(imageBytes, callback);
            } catch (Exception e) {
                Log.e(TAG, "Error preparing image for Cloudinary upload", e);
                callback.onError(e.getMessage() != null ? e.getMessage() : "Upload failed");
            }
        }).start();
    }

    /**
     * Upload a Bitmap to Cloudinary with compression to ~1080px.
     */
    public static void uploadBitmap(@NonNull Bitmap bitmap, @NonNull UploadCallback callback) {
        new Thread(() -> {
            try {
                byte[] imageBytes = compressBitmapToBytes(bitmap, MAX_DIMENSION_PX);
                if (imageBytes == null || imageBytes.length == 0) {
                    callback.onError("Unable to process or compress image bitmap");
                    return;
                }
                executeCloudinaryUpload(imageBytes, callback);
            } catch (Exception e) {
                Log.e(TAG, "Error preparing bitmap for Cloudinary upload", e);
                callback.onError(e.getMessage() != null ? e.getMessage() : "Upload failed");
            }
        }).start();
    }

    private static void executeCloudinaryUpload(byte[] imageBytes, @NonNull UploadCallback callback) {
        try {
            OkHttpClient client = new OkHttpClient();

            RequestBody fileBody = RequestBody.create(imageBytes, MediaType.parse("image/jpeg"));
            MultipartBody requestBody = new MultipartBody.Builder()
                    .setType(MultipartBody.FORM)
                    .addFormDataPart("file", "profile.jpg", fileBody)
                    .addFormDataPart("upload_preset", UPLOAD_PRESET)
                    .build();

            Request request = new Request.Builder()
                    .url(UPLOAD_URL)
                    .post(requestBody)
                    .build();

            Log.d(TAG, "PROFILE_UPLOAD_STARTED: Uploading compressed image to Cloudinary...");
            client.newCall(request).enqueue(new Callback() {
                @Override
                public void onFailure(@NonNull Call call, @NonNull java.io.IOException e) {
                    Log.e(TAG, "Cloudinary upload network error", e);
                    callback.onError(e.getMessage() != null ? e.getMessage() : "Network error");
                }

                @Override
                public void onResponse(@NonNull Call call, @NonNull Response response) throws java.io.IOException {
                    if (response.isSuccessful() && response.body() != null) {
                        String responseData = response.body().string();
                        try {
                            JSONObject jsonObject = new JSONObject(responseData);
                            String secureUrl = jsonObject.getString("secure_url");
                            Log.d(TAG, "PROFILE_UPLOAD_SUCCESS - Cloudinary URL: " + secureUrl);
                            callback.onSuccess(secureUrl);
                        } catch (Exception e) {
                            Log.e(TAG, "Failed to parse Cloudinary response JSON", e);
                            callback.onError("Invalid server response");
                        }
                    } else {
                        Log.e(TAG, "Cloudinary upload HTTP error code: " + response.code());
                        callback.onError("Server returned error code " + response.code());
                    }
                }
            });
        } catch (Exception e) {
            Log.e(TAG, "Cloudinary upload exception", e);
            callback.onError(e.getMessage() != null ? e.getMessage() : "Upload execution failed");
        }
    }

    private static byte[] compressImageUri(Context context, Uri uri, int maxDimension) {
        try {
            InputStream is = context.getContentResolver().openInputStream(uri);
            if (is == null) return null;

            BitmapFactory.Options options = new BitmapFactory.Options();
            options.inJustDecodeBounds = true;
            BitmapFactory.decodeStream(is, null, options);
            is.close();

            int originalWidth = options.outWidth;
            int originalHeight = options.outHeight;

            if (originalWidth <= 0 || originalHeight <= 0) {
                return readRawBytes(context, uri);
            }

            int sampleSize = 1;
            int max = Math.max(originalWidth, originalHeight);
            while ((max / sampleSize) > maxDimension) {
                sampleSize *= 2;
            }

            BitmapFactory.Options decodeOptions = new BitmapFactory.Options();
            decodeOptions.inSampleSize = sampleSize;

            is = context.getContentResolver().openInputStream(uri);
            Bitmap bitmap = BitmapFactory.decodeStream(is, null, decodeOptions);
            if (is != null) is.close();

            if (bitmap == null) return null;

            return compressBitmapToBytes(bitmap, maxDimension);
        } catch (Exception e) {
            Log.e(TAG, "Error compressing image URI", e);
            return null;
        }
    }

    private static byte[] compressBitmapToBytes(Bitmap bitmap, int maxDimension) {
        try {
            int width = bitmap.getWidth();
            int height = bitmap.getHeight();
            int max = Math.max(width, height);

            Bitmap scaledBitmap = bitmap;
            if (max > maxDimension) {
                float scale = (float) maxDimension / max;
                int targetW = Math.round(width * scale);
                int targetH = Math.round(height * scale);
                scaledBitmap = Bitmap.createScaledBitmap(bitmap, targetW, targetH, true);
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            scaledBitmap.compress(Bitmap.CompressFormat.JPEG, 85, baos);
            byte[] bytes = baos.toByteArray();
            baos.close();

            if (scaledBitmap != bitmap && !scaledBitmap.isRecycled()) {
                scaledBitmap.recycle();
            }

            return bytes;
        } catch (Exception e) {
            Log.e(TAG, "Error compressing bitmap to bytes", e);
            return null;
        }
    }

    private static byte[] readRawBytes(Context context, Uri uri) {
        try {
            InputStream inputStream = context.getContentResolver().openInputStream(uri);
            if (inputStream == null) return null;
            ByteArrayOutputStream byteBuffer = new ByteArrayOutputStream();
            byte[] buffer = new byte[1024];
            int len;
            while ((len = inputStream.read(buffer)) != -1) {
                byteBuffer.write(buffer, 0, len);
            }
            byte[] bytes = byteBuffer.toByteArray();
            inputStream.close();
            return bytes;
        } catch (Exception e) {
            Log.e(TAG, "Error reading raw bytes", e);
            return null;
        }
    }
}
