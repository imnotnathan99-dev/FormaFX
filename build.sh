#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
B=${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
J=$ANDROID_HOME/platforms/android-35/android.jar
D=$(mktemp -d)
trap 'rm -rf "$D"' EXIT
mkdir -p "$D/res/drawable-nodpi" "$D/classes"
convert web/icon.webp -resize 192x192 "$D/res/drawable-nodpi/icon.png"
"$B/aapt" package -f -M AndroidManifest.xml -I "$J" -S "$D/res" -A web -F "$D/base.apk"
javac --release 8 -classpath "$J" -d "$D/classes" Studio.java
"$B/d8" --min-api 28 --lib "$J" --output "$D" "$D"/classes/dev/imnotnathan99/formafx/*.class
(cd "$D" && zip -q base.apk classes.dex)
"$B/zipalign" -f 4 "$D/base.apk" "$D/aligned.apk"
KEY=${KEYSTORE:-$HOME/.android/formafx-test.jks}
if [ -z "${KEYSTORE:-}" ]; then
 mkdir -p "$(dirname "$KEY")"
 export STOREPASS=android
 if [ ! -f "$KEY" ]; then
 keytool -genkeypair -keystore "$KEY" -storepass android -alias fx -keyalg RSA -validity 9000 -dname "CN=Forma FX Test"
 fi
fi
"$B/apksigner" sign --ks "$KEY" --ks-pass env:STOREPASS --out FormaFX.apk "$D/aligned.apk"
"$B/apksigner" verify --verbose FormaFX.apk
"$B/aapt" dump badging FormaFX.apk | head -8
