<#
.SYNOPSIS
    Migrasi database MySQL lokal (Laragon/XAMPP) ke MySQL Aiven (online).

.DESCRIPTION
    Langkah yang dijalankan:
      1. Tes koneksi ke Aiven (SSL).
      2. (Opsional) Backup database Aiven yang lama ke folder backups/.
      3. Buat database tujuan di Aiven jika belum ada.
      4. Dump database lokal (schema + data) ke file .sql.
      5. Import file .sql ke database Aiven.
      6. Pastikan kolom laporan_warga (nama_pelapor, no_hp_pelapor) ada.
      7. Bandingkan jumlah baris lokal vs Aiven.
      8. Tampilkan DATABASE_URL siap tempel di Railway.

    PERINGATAN: dump dari mysqldump berisi DROP TABLE IF EXISTS, jadi tabel
    dengan nama sama di Aiven akan DIGANTI dengan isi database lokal.

.EXAMPLE
    .\migrate_to_aiven.ps1 -AivenHost mysql-1234abcd-project.aivencloud.com -AivenPort 25060 -AivenUser avnadmin -AivenDatabase sipk_tps_baru

.EXAMPLE
    # Kalau CA Aiven disimpan di lokasi lain
    .\migrate_to_aiven.ps1 -AivenHost ... -AivenPort 25060 -AivenUser avnadmin -CaPath "D:\cert\aiven-ca.pem"
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)][string]$AivenHost,
    [Parameter(Mandatory = $true)][int]$AivenPort,
    [Parameter(Mandatory = $true)][string]$AivenUser,
    [string]$AivenPassword = "",
    [string]$AivenDatabase = "sipk_tps_baru",

    [string]$CaPath = "",
    [switch]$SkipSslVerify,
    [switch]$SkipBackup,

    [string]$LocalHost = "127.0.0.1",
    [int]$LocalPort = 3306,
    [string]$LocalUser = "root",
    [string]$LocalPassword = "",
    [string]$LocalDatabase = "sipk_tps_baru",

    [string]$MysqlBinDir = ""
)

$ErrorActionPreference = "Stop"

$scriptRoot = $PSScriptRoot
if (-not $scriptRoot) { $scriptRoot = (Get-Location).Path }
if (-not $CaPath) { $CaPath = Join-Path $scriptRoot "backend\ca.pem" }

function Write-Step([string]$Message) {
    Write-Host ""
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Write-Ok([string]$Message) {
    Write-Host "    [OK] $Message" -ForegroundColor Green
}

function Write-Warn([string]$Message) {
    Write-Host "    [!] $Message" -ForegroundColor Yellow
}

function ConvertTo-IniValue([string]$Value) {
    $escaped = $Value.Replace('\', '\\').Replace('"', '\"')
    return '"' + $escaped + '"'
}

function Find-MysqlBinDir {
    $patterns = @(
        "C:\laragon\bin\mysql\*\bin",
        "C:\xampp\mysql\bin",
        "C:\Program Files\MySQL\MySQL Server *\bin",
        "C:\Program Files\MariaDB*\bin"
    )
    foreach ($pattern in $patterns) {
        $hit = Get-ChildItem $pattern -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($hit) { return $hit.FullName }
    }
    $cmd = Get-Command mysqldump.exe -ErrorAction SilentlyContinue
    if ($cmd) { return (Split-Path $cmd.Source -Parent) }
    return $null
}

# ---------- 0. Cari klien mysql ----------
if (-not $MysqlBinDir) {
    $MysqlBinDir = Find-MysqlBinDir
}
if (-not $MysqlBinDir) {
    throw "Klien MySQL (mysql.exe / mysqldump.exe) tidak ditemukan. Jalankan ulang dengan -MysqlBinDir 'C:\path\ke\bin'."
}

$mysql = Join-Path $MysqlBinDir "mysql.exe"
$mysqldump = Join-Path $MysqlBinDir "mysqldump.exe"
foreach ($exe in @($mysql, $mysqldump)) {
    if (-not (Test-Path $exe)) { throw "File tidak ditemukan: $exe" }
}
Write-Ok "Klien MySQL: $MysqlBinDir"

if (-not $SkipSslVerify -and -not (Test-Path $CaPath)) {
    throw "Sertifikat CA Aiven tidak ditemukan di '$CaPath'. Download CA dari Aiven Console (Service > Overview > CA Certificate) lalu jalankan ulang dengan -CaPath 'path\ca.pem', atau pakai -SkipSslVerify."
}

# ---------- 1. Password Aiven ----------
if ($AivenPassword) {
    $plainAivenPassword = $AivenPassword
}
else {
    $secure = Read-Host "Password user Aiven '$AivenUser'" -AsSecureString
    $plainAivenPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    )
}
if (-not $plainAivenPassword) { throw "Password Aiven tidak boleh kosong." }

# ---------- 2. Siapkan file konfigurasi sementara ----------
$tempDir = Join-Path $env:TEMP ("migrasi_aiven_" + [Guid]::NewGuid().ToString("N").Substring(0, 8))
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

$remoteCnf = Join-Path $tempDir "remote.cnf"
$localCnf = Join-Path $tempDir "local.cnf"
$localDump = Join-Path $tempDir "lokal.sql"
$backupDir = Join-Path $scriptRoot "backups"
$fwdCaPath = $CaPath.Replace('\', '/')

$remoteLines = @(
    "[client]",
    "host=$AivenHost",
    "port=$AivenPort",
    "user=$AivenUser",
    "password=$(ConvertTo-IniValue $plainAivenPassword)",
    "default-character-set=utf8mb4"
)
if ($SkipSslVerify) {
    $remoteLines += "ssl-mode=DISABLED"
}
else {
    $remoteLines += "ssl-mode=VERIFY_CA"
    $remoteLines += "ssl-ca=$fwdCaPath"
}
$remoteLines -join "`r`n" | Set-Content -Path $remoteCnf -Encoding ascii

$localLines = @(
    "[client]",
    "host=$LocalHost",
    "port=$LocalPort",
    "user=$LocalUser",
    "default-character-set=utf8mb4"
)
if ($LocalPassword) {
    $localLines += "password=$(ConvertTo-IniValue $LocalPassword)"
}
$localLines -join "`r`n" | Set-Content -Path $localCnf -Encoding ascii

try {
    # Batasi akses file password hanya untuk user Windows ini
    $winIdentity = "$($env:USERDOMAIN)\$($env:USERNAME)"
    try {
        icacls $remoteCnf /inheritance:r /grant:r "${winIdentity}:(R,W)" | Out-Null
        icacls $localCnf /inheritance:r /grant:r "${winIdentity}:(R,W)" | Out-Null
    }
    catch {
        Write-Warn "Tidak bisa membatasi ACL file sementara, lanjut (file dihapus otomatis di akhir)."
    }

    # ---------- 3. Tes koneksi ----------
    Write-Step "Tes koneksi ke Aiven ($AivenHost) dan MySQL lokal"
    $remoteVersion = & $mysql "--defaults-extra-file=$remoteCnf" -N -e "SELECT VERSION();"
    if ($LASTEXITCODE -ne 0) { throw "Gagal terhubung ke Aiven. Periksa host/port/user/password/CA." }
    Write-Ok "Aiven terhubung (MySQL $remoteVersion)"

    $localVersion = & $mysql "--defaults-extra-file=$localCnf" -N -e "SELECT VERSION();"
    if ($LASTEXITCODE -ne 0) { throw "Gagal terhubung ke MySQL lokal. Pastikan Laragon/XAMPP MySQL menyala." }
    Write-Ok "MySQL lokal terhubung (MySQL $localVersion)"

    $localExists = & $mysql "--defaults-extra-file=$localCnf" -N -e "SELECT COUNT(*) FROM information_schema.schemata WHERE schema_name='$LocalDatabase';"
    if ([int]$localExists -eq 0) { throw "Database lokal '$LocalDatabase' tidak ditemukan." }

    # ---------- 4. Backup Aiven lama ----------
    $tablesSql = 'SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=''{0}'';' -f $AivenDatabase
    $remoteTableCount = & $mysql "--defaults-extra-file=$remoteCnf" -N -e $tablesSql

    if ([int]$remoteTableCount -gt 0 -and -not $SkipBackup) {
        Write-Step "Backup database Aiven '$AivenDatabase' sebelum ditimpa"
        New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
        $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
        $backupFile = Join-Path $backupDir "aiven_${AivenDatabase}_$stamp.sql"
        & $mysqldump "--defaults-extra-file=$remoteCnf" --no-tablespaces --set-gtid-purged=OFF `
            --column-statistics=0 --single-transaction --quick --hex-blob `
            --result-file="$backupFile" $AivenDatabase
        if ($LASTEXITCODE -ne 0) { throw "Backup Aiven gagal, migrasi dibatalkan." }
        Write-Ok "Backup disimpan: $backupFile"
    }
    elseif ($SkipBackup) {
        Write-Warn "Backup Aiven dilewati (-SkipBackup)."
    }
    else {
        Write-Warn "Database Aiven '$AivenDatabase' masih kosong, tidak perlu backup."
    }

    # ---------- 5. Buat database tujuan ----------
    Write-Step "Membuat database '$AivenDatabase' di Aiven (jika belum ada)"
    $createSql = 'CREATE DATABASE IF NOT EXISTS `{0}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;' -f $AivenDatabase
    & $mysql "--defaults-extra-file=$remoteCnf" -e $createSql
    if ($LASTEXITCODE -ne 0) { throw "Gagal membuat database '$AivenDatabase' di Aiven." }
    Write-Ok "Database siap"

    # ---------- 6. Dump lokal ----------
    Write-Step "Dump database lokal '$LocalDatabase'"
    & $mysqldump "--defaults-extra-file=$localCnf" --no-tablespaces --set-gtid-purged=OFF `
        --column-statistics=0 --default-character-set=utf8mb4 --single-transaction --quick `
        --hex-blob --routines --events --triggers --result-file="$localDump" $LocalDatabase
    if ($LASTEXITCODE -ne 0) { throw "Dump database lokal gagal." }
    $sizeMb = [Math]::Round((Get-Item $localDump).Length / 1MB, 2)
    Write-Ok "Dump selesai ($sizeMb MB)"

    # ---------- 7. Import ke Aiven ----------
    Write-Step "Import ke Aiven (bisa beberapa menit)"
    cmd.exe /c "`"$mysql`" `"--defaults-extra-file=$remoteCnf`" $AivenDatabase < `"$localDump`""
    if ($LASTEXITCODE -ne 0) { throw "Import ke Aiven gagal (lihat pesan error di atas)." }
    Write-Ok "Import selesai"

    # ---------- 8. Pastikan kolom pelapor ada ----------
    Write-Step "Verifikasi kolom laporan_warga"
    $cols = & $mysql "--defaults-extra-file=$remoteCnf" -N $AivenDatabase -e "SHOW COLUMNS FROM laporan_warga WHERE Field IN ('nama_pelapor','no_hp_pelapor');"
    $hasNama = ($cols -match "nama_pelapor").Count -gt 0
    $hasHp = ($cols -match "no_hp_pelapor").Count -gt 0
    if (-not $hasNama) {
        & $mysql "--defaults-extra-file=$remoteCnf" $AivenDatabase -e "ALTER TABLE laporan_warga ADD COLUMN nama_pelapor VARCHAR(150) NULL DEFAULT NULL AFTER warga_id;"
        Write-Warn "Kolom nama_pelapor ditambahkan."
    }
    if (-not $hasHp) {
        & $mysql "--defaults-extra-file=$remoteCnf" $AivenDatabase -e "ALTER TABLE laporan_warga ADD COLUMN no_hp_pelapor VARCHAR(30) NULL DEFAULT NULL AFTER nama_pelapor;"
        Write-Warn "Kolom no_hp_pelapor ditambahkan."
    }
    if ($hasNama -and $hasHp) { Write-Ok "Kolom nama_pelapor & no_hp_pelapor sudah ada." }

    # ---------- 9. Bandingkan jumlah baris ----------
    Write-Step "Bandingkan jumlah baris lokal vs Aiven"
    $tables = @("users", "warga", "tps", "kecamatan", "kelurahan", "laporan_warga",
        "jadwal_pengambilan", "setoran_sampah", "pengambilan_sampah",
        "tps_monitoring_reports", "chat_messages")
    $format = "{0,-26} {1,8} {2,8}"
    Write-Host ($format -f "TABEL", "LOKAL", "AIVEN")
    $mismatch = 0
    foreach ($t in $tables) {
        $countLocal = & $mysql "--defaults-extra-file=$localCnf" -N $LocalDatabase -e "SELECT COUNT(*) FROM ``$t``;"
        $countRemote = & $mysql "--defaults-extra-file=$remoteCnf" -N $AivenDatabase -e "SELECT COUNT(*) FROM ``$t``;"
        if ($LASTEXITCODE -ne 0) {
            Write-Host ($format -f $t, $countLocal, "N/A") -ForegroundColor Yellow
            continue
        }
        $color = if ("$countLocal" -eq "$countRemote") { "Gray" } else { "Red" }
        if ("$countLocal" -ne "$countRemote") { $mismatch++ }
        Write-Host ($format -f $t, $countLocal, $countRemote) -ForegroundColor $color
    }

    # ---------- 10. DATABASE_URL untuk Railway ----------
    $encodedPassword = [System.Uri]::EscapeDataString($plainAivenPassword)
    $databaseUrl = "mysql+pymysql://${AivenUser}:${encodedPassword}@${AivenHost}:${AivenPort}/${AivenDatabase}"

    Write-Step "Selesai"
    if ($mismatch -eq 0) {
        Write-Ok "Semua jumlah baris sama."
    }
    else {
        Write-Warn "$mismatch tabel jumlahnya berbeda, cek tabel berwarna merah di atas."
    }
    Write-Host ""
    Write-Host "Tempel ini sebagai variabel DATABASE_URL di Railway:" -ForegroundColor Cyan
    Write-Host $databaseUrl -ForegroundColor White
    Write-Host ""
    Write-Host "Setelah DATABASE_URL diganti, redeploy backend Railway." -ForegroundColor Yellow
}
finally {
    if (Test-Path $tempDir) { Remove-Item $tempDir -Recurse -Force -ErrorAction SilentlyContinue }
}
