param(
  [string]$ApiKey = $env:QWEN_API_KEY,
  [string]$SettingsPath = (Join-Path $HOME '.qwen\settings.json'),
  [switch]$NoLaunch
)

$ErrorActionPreference = 'Stop'
$baseUrl = 'https://ap-southeast-1.maas.qwencloudapi.com/compatible-mode/v1'
$modelId = 'qwen4-max'

if (-not (Test-Path $SettingsPath)) {
  throw "Не найден $SettingsPath. Сначала запусти Qwen Code один раз."
}

$settings = Get-Content -Raw -Encoding UTF8 $SettingsPath | ConvertFrom-Json

# Если ключ не передан и уже сохранён в настройках — используем его.
if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  try { $ApiKey = [string]$settings.env.QWEN_API_KEY } catch { }
}

if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  $secure = Read-Host 'Вставь QwenCloud API key (sk-...)' -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $ApiKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}

if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  throw 'API key пустой. Ничего не изменено.'
}

Copy-Item $SettingsPath "$SettingsPath.bak" -Force

if (-not $settings.PSObject.Properties['env']) {
  $settings | Add-Member -NotePropertyName env -NotePropertyValue ([pscustomobject]@{}) -Force
}
$settings.env | Add-Member -NotePropertyName QWEN_API_KEY -NotePropertyValue $ApiKey -Force

if (-not $settings.PSObject.Properties['modelProviders']) {
  $settings | Add-Member -NotePropertyName modelProviders -NotePropertyValue ([pscustomobject]@{ openai = @() }) -Force
}
if (-not $settings.modelProviders.PSObject.Properties['openai']) {
  $settings.modelProviders | Add-Member -NotePropertyName openai -NotePropertyValue @() -Force
}

$qwenProvider = [pscustomobject]@{
  id = $modelId
  name = '[QwenCloud] Qwen4-Max'
  baseUrl = $baseUrl
  envKey = 'QWEN_API_KEY'
  generationConfig = [pscustomobject]@{
    contextWindowSize = 1000000
  }
}

$otherProviders = @($settings.modelProviders.openai | Where-Object { $_.id -ne $modelId })
$settings.modelProviders.openai = @($otherProviders) + $qwenProvider

if (-not $settings.PSObject.Properties['model']) {
  $settings | Add-Member -NotePropertyName model -NotePropertyValue ([pscustomobject]@{}) -Force
}
$settings.model | Add-Member -NotePropertyName name -NotePropertyValue $modelId -Force
$settings.model | Add-Member -NotePropertyName baseUrl -NotePropertyValue $baseUrl -Force

if (-not $settings.PSObject.Properties['security']) {
  $settings | Add-Member -NotePropertyName security -NotePropertyValue ([pscustomobject]@{}) -Force
}
if (-not $settings.security.PSObject.Properties['auth']) {
  $settings.security | Add-Member -NotePropertyName auth -NotePropertyValue ([pscustomobject]@{}) -Force
}
$settings.security.auth | Add-Member -NotePropertyName baseUrl -NotePropertyValue $baseUrl -Force
$settings.security.auth | Add-Member -NotePropertyName selectedType -NotePropertyValue 'openai' -Force

$json = $settings | ConvertTo-Json -Depth 100
[IO.File]::WriteAllText($SettingsPath, $json, (New-Object Text.UTF8Encoding($false)))

# Проверяем, что JSON читается и модель выставлена.
$check = Get-Content -Raw -Encoding UTF8 $SettingsPath | ConvertFrom-Json
if ($check.model.name -ne $modelId) {
  throw 'Не удалось выставить qwen4-max. Восстанови settings.json.bak.'
}

Write-Host ''
Write-Host 'Готово: Qwen Code переключён на qwen4-max.' -ForegroundColor Green
Write-Host "Настройки: $SettingsPath"
Write-Host "Резервная копия: $SettingsPath.bak"
Write-Host ''

if ($NoLaunch) { return }

$qwen = Join-Path $env:APPDATA 'npm\qwen.cmd'
if (-not (Test-Path $qwen)) {
  $qwen = (Get-Command qwen -ErrorAction Stop).Source
}

Write-Host 'Запускаю Qwen Code...' -ForegroundColor Cyan
& $qwen
