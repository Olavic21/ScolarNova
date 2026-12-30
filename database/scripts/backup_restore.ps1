# SIGIS — Sauvegarde, restauration et vérification d'intégrité PostgreSQL
# Compatible PowerShell 5.1 (pas d'opérateur '<' ni '&&').
# Usage :
#   .\database\scripts\backup_restore.ps1 -Action backup -OutFile .\sigis-backup.dump
#   .\database\scripts\backup_restore.ps1 -Action restore -InFile .\sigis-backup.dump
#   .\database\scripts\backup_restore.ps1 -Action verify

param(
    [ValidateSet('backup', 'restore', 'verify')]
    [string]$Action = 'backup',
    [string]$OutFile = 'sigis-backup.dump',
    [string]$InFile = 'sigis-backup.dump',
    [string]$Container = 'sigis-db',
    [string]$DbUser = 'scolarnova',
    [string]$DbName = 'scolarnova'
)

$ErrorActionPreference = 'Stop'

switch ($Action) {
    'backup' {
        $tmp = '/tmp/sigis-backup.dump'
        docker exec $Container pg_dump -U $DbUser -Fc -d $DbName -f $tmp
        if ($LASTEXITCODE -ne 0) { throw 'Échec de pg_dump' }
        docker cp "${Container}:${tmp}" $OutFile
        if ($LASTEXITCODE -ne 0) { throw 'Échec de la copie de la sauvegarde' }
        docker exec $Container rm -f $tmp | Out-Null
        Write-Host "Sauvegarde créée : $OutFile"
    }
    'restore' {
        if (-not (Test-Path $InFile)) { throw "Fichier introuvable : $InFile" }
        Get-Content $InFile -Raw | docker exec -i $Container pg_restore -U $DbUser -d $DbName --clean --if-exists --no-owner
        if ($LASTEXITCODE -ne 0) { throw 'Échec de pg_restore' }
        Write-Host "Restauration terminée depuis : $InFile"
    }
    'verify' {
        $sql = Join-Path $PSScriptRoot '..\sql\05_tests_integrite.sql'
        $tmp = '/tmp/sigis_integrite.sql'
        docker cp $sql "${Container}:${tmp}"
        docker exec $Container psql -U $DbUser -d $DbName -f $tmp
        if ($LASTEXITCODE -ne 0) { throw "Échec des contrôles d'integrite" }
        docker exec $Container rm -f $tmp | Out-Null
    }
}
