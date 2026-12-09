$ErrorActionPreference = 'Stop'

$envPath = Join-Path (Split-Path -Parent $PSScriptRoot) '.env'

if (-not (Test-Path $envPath)) {
  @(
    'GEMINI_API_KEY='
    'GEMINI_MODEL=gemini-3.8-flash'
  ) | Set-Content -Path $envPath -Encoding UTF8
}

$existingLines = Get-Content -Path $envPath
$existingKeyLine = $existingLines | Where-Object { $_ -match '^\s*GEMINI_API_KEY\s*=' } | Select-Object -First 1

if ($existingKeyLine -and $existingKeyLine -match '^\s*GEMINI_API_KEY\s*=\s*(.+)$') {
  $currentVal = $matches[1].Trim()
  if ($currentVal -ne '' -and $currentVal -ne 'your_gemini_api_key_here') {
    $confirm = Read-Host 'A non-empty GEMINI_API_KEY already exists in .env. Overwrite it? (y/N)'
    if ($confirm -notin @('y', 'Y', 'yes', 'YES')) {
      Write-Host 'Aborted without modifying the existing GEMINI_API_KEY.' -ForegroundColor Yellow
      exit 0
    }
  }
}

$secureKey = Read-Host -Prompt 'Enter your Gemini API key (input hidden)' -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)

try {
  $plainKey = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr).Trim()
}
finally {
  [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if ([string]::IsNullOrWhiteSpace($plainKey)) {
  Write-Host 'No key entered. .env was left unchanged.' -ForegroundColor Red
  exit 1
}

$updated = @()
$keyWritten = $false
$modelWritten = $false

foreach ($line in $existingLines) {
  if ($line -match '^\s*GEMINI_API_KEY\s*=') {
    $updated += "GEMINI_API_KEY=$plainKey"
    $keyWritten = $true
  }
  elseif ($line -match '^\s*GEMINI_MODEL\s*=') {
    $updated += 'GEMINI_MODEL=gemini-3.8-flash'
    $modelWritten = $true
  }
  else {
    $updated += $line
  }
}

if (-not $keyWritten) { $updated += "GEMINI_API_KEY=$plainKey" }
if (-not $modelWritten) { $updated += 'GEMINI_MODEL=gemini-3.8-flash' }

$plainKey = $null
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($envPath, ($updated -join "`n") + "`n", $utf8NoBom)
Write-Host 'Saved GEMINI_API_KEY (hidden) and GEMINI_MODEL=gemini-3.8-flash to .env successfully.' -ForegroundColor Green
