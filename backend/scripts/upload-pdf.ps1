# PowerShell script to upload a PDF to the embedding endpoint
# Usage: .\upload-pdf.ps1 C:\path\to\file.pdf

param(
    [Parameter(Mandatory=$true)]
    [string]$FilePath
)

if (-not (Test-Path $FilePath)) {
    Write-Host "Error: File not found: $FilePath" -ForegroundColor Red
    exit 1
}

Write-Host "Uploading $FilePath..." -ForegroundColor Green

$uri = "http://localhost:5000/api/embed/embed-data"
$form = @{
    pdf = Get-Item -Path $FilePath
}

try {
    $response = Invoke-RestMethod -Uri $uri -Method Post -Form $form
    Write-Host "Success!" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

