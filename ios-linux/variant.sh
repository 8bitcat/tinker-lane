# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Tinker Lane har bara en variant.
#   . ios-linux/variant.sh [tinkerlane]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-tinkerlane}
case "$VARIANT" in
  tinkerlane) APPNAMN=TinkerLane; BUNDLE=io.eightbitcat.tinkerlane; APPID=6846817380; NAMN="Tinker Lane"; SCHEMA=tinkerlane ;;
  *) echo "okänd variant «$VARIANT» (tinkerlane)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
