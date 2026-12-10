package com.greenroute.app.auth;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.util.AttributeSet;
import android.view.View;

import androidx.annotation.Nullable;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

public class ConfettiView extends View {

    private static class Particle {
        float x, y;
        float vx, vy;
        float size;
        float rotation;
        float rotationSpeed;
        int color;
        int alpha = 255;
        boolean isCircle;

        void update() {
            x += vx;
            y += vy;
            vy += 0.35f; // Gravity
            rotation += rotationSpeed;
            alpha = Math.max(0, alpha - 3);
        }
    }

    private final List<Particle> particles = new ArrayList<>();
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Random random = new Random();
    private boolean isAnimating = false;
    private Runnable onCompleteCallback;

    private static final int[] CONFETTI_COLORS = new int[]{
            Color.parseColor("#2E7D32"), // Eco Green
            Color.parseColor("#4CAF50"), // Bright Green
            Color.parseColor("#81C784"), // Mint
            Color.parseColor("#FFD54F"), // Gold
            Color.parseColor("#26A69A"), // Teal
            Color.parseColor("#FFFFFF")  // White
    };

    public ConfettiView(Context context) {
        super(context);
        init();
    }

    public ConfettiView(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public ConfettiView(Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        paint.setStyle(Paint.Style.FILL);
    }

    public void startConfetti(@Nullable Runnable onComplete) {
        this.onCompleteCallback = onComplete;
        int width = getWidth() > 0 ? getWidth() : 1080;
        int height = getHeight() > 0 ? getHeight() : 1920;

        particles.clear();
        int particleCount = 120;
        for (int i = 0; i < particleCount; i++) {
            Particle p = new Particle();
            p.x = width * 0.2f + random.nextFloat() * (width * 0.6f);
            p.y = height * 0.3f;
            p.vx = -12f + random.nextFloat() * 24f;
            p.vy = -18f - random.nextFloat() * 15f;
            p.size = 12f + random.nextFloat() * 14f;
            p.rotation = random.nextFloat() * 360f;
            p.rotationSpeed = -8f + random.nextFloat() * 16f;
            p.color = CONFETTI_COLORS[random.nextInt(CONFETTI_COLORS.length)];
            p.isCircle = random.nextBoolean();
            particles.add(p);
        }

        isAnimating = true;
        setVisibility(VISIBLE);
        postInvalidateOnAnimation();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);

        if (!isAnimating || particles.isEmpty()) {
            return;
        }

        boolean hasActiveParticles = false;

        for (Particle p : particles) {
            if (p.alpha > 0 && p.y < getHeight() + 100) {
                hasActiveParticles = true;
                p.update();

                canvas.save();
                canvas.translate(p.x, p.y);
                canvas.rotate(p.rotation);

                paint.setColor(p.color);
                paint.setAlpha(p.alpha);

                if (p.isCircle) {
                    canvas.drawCircle(0, 0, p.size / 2f, paint);
                } else {
                    canvas.drawRect(-p.size / 2f, -p.size / 4f, p.size / 2f, p.size / 4f, paint);
                }

                canvas.restore();
            }
        }

        if (hasActiveParticles) {
            postInvalidateOnAnimation();
        } else {
            isAnimating = false;
            setVisibility(GONE);
            if (onCompleteCallback != null) {
                onCompleteCallback.run();
                onCompleteCallback = null;
            }
        }
    }
}
