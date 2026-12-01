# Preserve line numbers and source file names for Play Console crash/ANR deobfuscation
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Preserve WebView JavaScript interfaces
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Preserve Capacitor core, bridge, and plugin classes
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep @com.getcapacitor.annotation.PluginMethod class * { *; }
-keep class com.capacitorjs.plugins.** { *; }
-keep class com.getcapacitor.community.admob.** { *; }
-keep class com.webviewnativeui.** { *; }

# Preserve Google Mobile Ads (AdMob) classes and native ad views
-keep class com.google.android.gms.ads.** { *; }
-keepclassmembers class * extends com.google.android.gms.ads.nativead.NativeAdView { *; }
