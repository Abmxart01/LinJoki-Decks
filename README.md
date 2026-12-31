# LinJoki Desk
## Instalasi
Jalankan installer dari tab Artifacts AppVeyor, atau ekstrak ZIP portable (butuh WebView2; data tetap di %APPDATA%\com.linjoki.desk).
## Pengembangan
Butuh Node 22, Rust stable, MSVC Build Tools: `npm ci`, lalu `npm run tauri dev`.
## Build otomatis
Push ke GitHub, lalu di AppVeyor pilih New project dan repo ini.
## Penggunaan
Tambah klien di sidebar, isi checklist, simpan sebagai template, jalankan timer, simpan bookmark di Resource.
Timer yang tidak di-pause tetap berjalan walau aplikasi ditutup. Game fullscreen eksklusif bisa menutupi Companion; pakai borderless.
Backup manual: tutup aplikasi, salin seluruh folder data di atas.
## Belum ada
Screenshot manager, multi timer, kalkulator, clipboard manager, backup/restore di aplikasi.
