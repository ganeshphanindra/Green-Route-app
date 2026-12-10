// Top-level build file where you can add configuration options common to all sub-projects/modules.

plugins {
    alias(libs.plugins.android.application) apply false
    id("com.google.gms.google-services") version "4.4.2" apply false
}

// Add a specific task to ensure standard Android tasks are registered
tasks.register("generateSigningReport") {
    group = "verification"
    description = "Displays the signing info for each variant."
    dependsOn(":app:signingReport")
}
