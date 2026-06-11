Write-Host "🚀 Starting HireLogic AI Agent..." -ForegroundColor Cyan

# Check for .env file
if (!(Test-Path ".env")) {
    Write-Host "⚠️ Warning: .env file not found! Copying from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "👉 Please fill in your GOOGLE_API_KEY in the .env file and restart." -ForegroundColor Green
    exit
}

# Kill any existing processes on ports 8000 and 5173
Write-Host "🧹 Cleaning up existing processes..." -ForegroundColor Gray
$ports = @(8000, 5173)
foreach ($port in $ports) {
    try {
        $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
        foreach ($conn in $connections) {
            $procId = $conn.OwningProcess
            if ($procId -gt 0) {
                $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
                if ($proc -and $proc.Name -ne "Idle") {
                    Write-Host "Stopping process $($proc.Name) (PID: $procId) on port $port..." -ForegroundColor Gray
                    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
                }
            }
        }
    } catch {}
}

# Start Backend in a new window
Write-Host "🔥 Starting Backend Server (FastAPI)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoProfile -Command python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000"

# Start Frontend in a new window
Write-Host "💻 Starting Frontend Server (Vite)..." -ForegroundColor Green
cd frontend
Start-Process powershell -ArgumentList "-NoProfile -Command npm run dev"

Write-Host "✨ HireLogic is ready! Opening browser..." -ForegroundColor Cyan
Start-Sleep -Seconds 8
Start-Process "http://localhost:5173"

