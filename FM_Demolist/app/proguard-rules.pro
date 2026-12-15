# Preserve useful source locations in obfuscated crash reports.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# AndroidX and Android manifest component rules are supplied by their libraries
# and the Android Gradle Plugin. Add app-specific keep rules only when reflection
# or serialization is introduced.
