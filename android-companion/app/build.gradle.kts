plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val imranServerUrl: String = (project.findProperty("IMRAN_SERVER_URL") as String?)
    ?.trim()
    ?.takeIf { it.startsWith("http://") || it.startsWith("https://") }
    ?: "https://ais-pre-jdepryrdgxrrwmbuvyzk7h-452421907463.asia-northeast1.run.app"

android {
    namespace = "com.imranai.assistant"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.imranai.assistant"
        minSdk = 28 // Android 9.0 (Pie) and above + Android TV
        targetSdk = 35
        versionCode = 3
        versionName = "2.0.0"

        buildConfigField("String", "IMRAN_SERVER_URL", "\"${imranServerUrl}\"")
    }

    buildTypes {
        debug {
            applicationIdSuffix = ""
            isMinifyEnabled = false
        }
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
