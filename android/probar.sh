#!/bin/bash
# Instala las dos apps en el simulador, las recorre con el control y deja las capturas en el registro.
set -u
O=/tmp/cap; mkdir -p $O; n=0
foto(){ n=$((n+1)); adb exec-out screencap -p > $O/$n.png; python3 -c "
from PIL import Image;import base64,io
i=Image.open('$O/$n.png').convert('RGB');i.thumbnail((640,640));b=io.BytesIO();i.save(b,'JPEG',quality=60);s=base64.b64encode(b.getvalue()).decode()
print('FOTO $1 $2 '+str(len(s)))
for k in range(0,len(s),4000):print('B64 '+s[k:k+4000])
print('FIN')"; }
t(){ for k in "$@"; do adb shell input keyevent $k; sleep 1; done; }
pip install -q pillow
A=android/app/build/outputs/apk
adb install -r $A/arca/release/app-arca-release.apk; adb install -r $A/viaje/release/app-viaje-release.apk
adb logcat -c
C=LAUNCHER; [ $1 = tele ] && C=LEANBACK_LAUNCHER
echo "EN EL MENU:"; adb shell cmd package query-activities --brief -a android.intent.action.MAIN -c android.intent.category.$C | grep rumbo
abre(){ adb shell am start -W -n $1/ar.rumbo.juegos.Principal | grep -E "Status|TotalTime"; }
sleep 45; adb shell input keyevent KEYCODE_HOME; sleep 5
# sin internet desde el principio: prueba la copia de esta rama (no lo publicado) y no suma nada al panel
adb shell svc wifi disable; adb shell svc data disable
# la tele simulada también tiene cable: se manda todo a un puerto cerrado
adb shell settings put global http_proxy 127.0.0.1:9; adb shell cmd connectivity airplane-mode enable; sleep 6
abre ar.rumbo.arca; sleep 15; foto $1 arca-inicio
t KEYCODE_DPAD_RIGHT KEYCODE_DPAD_CENTER; sleep 1; foto $1 arca-jugadores
t KEYCODE_DPAD_CENTER; sleep 2; foto $1 arca-pregunta
t KEYCODE_DPAD_CENTER; sleep 1; foto $1 arca-respuesta
for i in $(seq 1 26); do t KEYCODE_DPAD_CENTER; done; foto $1 arca-final
t KEYCODE_BACK; sleep 1; foto $1 arca-atras
t KEYCODE_BACK; sleep 2; echo "SALIO: $(adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity')"
abre ar.rumbo.viaje; sleep 18; foto $1 viaje-inicio
t KEYCODE_DPAD_CENTER KEYCODE_DPAD_RIGHT KEYCODE_DPAD_CENTER; sleep 3; foto $1 viaje-0
for i in $(seq 1 14); do t KEYCODE_DPAD_CENTER; sleep 4; foto $1 viaje-$i; done
t KEYCODE_BACK; sleep 1; foto $1 viaje-atras
echo "ERRORES:"; adb logcat -d | grep -E "FATAL|AndroidRuntime|Uncaught|ERROR:CONSOLE" | head -20
exit 0
