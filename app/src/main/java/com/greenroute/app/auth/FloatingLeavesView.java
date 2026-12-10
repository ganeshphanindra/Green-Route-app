package com.greenroute.app.auth;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.util.AttributeSet;
import android.view.View;

import androidx.annotation.Nullable;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

public class FloatingLeavesView extends View {

    private static class Leaf {
        float x, y;
        float size;
        float speedY;
        float swayAngle;
        float swaySpeed;
        float rotation;
        float rotationSpeed;
        int alpha;

        void reset(int width, int height, boolean startAtBottom, Random random) {
            this.x = random.nextFloat() * width;
            this.y = startAtBottom ? height + random.nextFloat() * 200 : random.nextFloat() * height;
            this.size = 18f + random.nextFloat() * 16f; // DP equivalent scale
            this.speedY = 0.4f + random.nextFloat() * 0.6f; // Slow floating movement
            this.swayAngle = random.nextFloat() * 360f;
            this.swaySpeed = 0.01f + random.nextFloat() * 0.02f;
            this.rotation = random.nextFloat() * 360f;
            this.rotationSpeed = -0.5f + random.nextFloat() * 1.0f;
            this.alpha = 15 + random.nextInt(12); // Low subtle opacity (~5%-12%)
        }

        void update(int width, int height, Random random) {
            y -= speedY;
            swayAngle += swaySpeed;
            x += Math.sin(swayAngle) * 0.8f;
            rotation += rotationSpeed;

            if (y < -size * 2 || x < -50 || x > width + 50) {
                reset(width, height, true, random);
            }
        }
    }

    private final List<Leaf> leaves = new ArrayList<>();
    private final Paint leafPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path leafPath = new Path();
    private final Random random = new Random();

    public FloatingLeavesView(Context context) {
        super(context);
        init();
    }

    public FloatingLeavesView(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public FloatingLeavesView(Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        leafPaint.setStyle(Paint.Style.FILL);
        leafPaint.setColor(Color.parseColor("#2E7D32"));
    }

    @Override
    protected void onSizeChanged(int w, int h, int oldw, int oldh) {
        super.onSizeChanged(w, h, oldw, oldh);
        leaves.clear();
        int count = 10;
        for (int i = 0; i < count; i++) {
            Leaf leaf = new Leaf();
            leaf.reset(w, h, false, random);
            leaves.add(leaf);
        }
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        int width = getWidth();
        int height = getHeight();

        if (width <= 0 || height <= 0) return;

        for (Leaf leaf : leaves) {
            leaf.update(width, height, random);

            canvas.save();
            canvas.translate(leaf.x, leaf.y);
            canvas.rotate(leaf.rotation);
            canvas.scale(leaf.size / 20f, leaf.size / 20f);

            leafPaint.setAlpha(leaf.alpha);

            // Draw leaf path
            leafPath.reset();
            leafPath.moveTo(0, -10);
            leafPath.quadTo(8, -5, 0, 10);
            leafPath.quadTo(-8, -5, 0, -10);
            leafPath.close();

            canvas.drawPath(leafPath, leafPaint);
            canvas.restore();
        }

        postInvalidateOnAnimation();
    }
}
