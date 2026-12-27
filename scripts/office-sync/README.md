# OFFICE pull of Pimpama hive data

This folder is for the Windows OFFICE PC. It downloads `bees-data.json` from the private GitHub repo `MonstermanTux/bees-data` after the iPhone app has synced.

The GitHub token is stored only with Windows DPAPI:

`%LOCALAPPDATA%\PimpamaBees\github-token.dpapi`

It is never written in plaintext, never committed, and never copied into Dropbox.

## One-time setup

1. Create a GitHub fine-grained personal access token scoped only to `MonstermanTux/bees-data` with **Contents: Read and write** (read is enough for this pull script).
2. In PowerShell, from this folder:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\sync-bees-data.ps1 -SaveToken
```

3. Optional: change the Dropbox folder with `-TargetDir`. The default is `D:\Users\Dropbox\geoff\Bees\bees-data.json`.

## Manual pull

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\sync-bees-data.ps1
```

The script:

- Reads the DPAPI token
- Calls `GET /repos/MonstermanTux/bees-data/contents/bees-data.json?ref=main`
- Compares the GitHub file SHA (and ETag) with the last successful pull
- Writes `bees-data.json` and `bees-data-summary.csv` only when the remote file changed

## Task Scheduler (once OFFICE is online)

Replace the script path with the real location of this repo on OFFICE, then run **one** of these from an elevated or user PowerShell prompt.

Every 30 minutes:

```powershell
schtasks /Create /TN "Pimpama Bees Sync" /SC MINUTE /MO 30 /TR "powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\path\to\bees\scripts\office-sync\sync-bees-data.ps1" /F
```

At logon:

```powershell
schtasks /Create /TN "Pimpama Bees Sync Logon" /SC ONLOGON /TR "powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\path\to\bees\scripts\office-sync\sync-bees-data.ps1" /F
```

The scheduled task uses the same Windows user that saved the DPAPI token. A different user cannot decrypt `%LOCALAPPDATA%\PimpamaBees\github-token.dpapi`.
