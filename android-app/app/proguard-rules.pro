# Keep the methods the web page calls through window.SpiderAndroid.
-keepclassmembers class io.github.spiderlilyismissing.spiderstats.MainActivity$Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
