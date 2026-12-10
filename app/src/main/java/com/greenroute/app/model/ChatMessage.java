package com.greenroute.app.model;

public class ChatMessage {
    private String text;
    private boolean isUser;
    private long timestamp;
    private boolean isTyping;

    public ChatMessage(String text, boolean isUser, long timestamp) {
        this.text = text;
        this.isUser = isUser;
        this.timestamp = timestamp;
        this.isTyping = false;
    }

    public ChatMessage(String text, boolean isUser, long timestamp, boolean isTyping) {
        this.text = text;
        this.isUser = isUser;
        this.timestamp = timestamp;
        this.isTyping = isTyping;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public boolean isUser() {
        return isUser;
    }

    public void setUser(boolean user) {
        isUser = user;
    }

    public long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(long timestamp) {
        this.timestamp = timestamp;
    }

    public boolean isTyping() {
        return isTyping;
    }

    public void setTyping(boolean typing) {
        isTyping = typing;
    }
}
