# Android (base preparada)

La interfaz (src/renderer) es la misma para Windows y Android vía Capacitor.
Para generar el APK en GitHub Actions se necesita un workflow adicional
(.github/workflows/android.yml) que: instale Node y Java 17, ejecute
`npm i @capacitor/core @capacitor/cli @capacitor/android`, `npx cap add android`,
`npx cap sync android` y compile con Gradle (`./gradlew assembleDebug`),
adjuntando el APK a la release. Ese archivo de workflow debe agregarlo
Esteban desde la web de GitHub (la integración no puede subir workflows),
igual que release.yml. La actualización en Android sería instalando el APK
nuevo; el botón ACTUALIZACIONES de escritorio no aplica en Android.
