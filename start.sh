#!/bin/bash
# ATTEST — Start both backend and frontend

cd "$(dirname "$0")"

echo "Starting ATTEST..."
echo ""

# Install backend deps if needed
if [ ! -d "backend/venv" ]; then
  echo "Setting up backend..."
  pip install -q -r backend/requirements.txt
fi

# Start backend in background
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

# Start frontend
cd frontend
python -m http.server 3000 &
FRONTEND_PID=$!
cd ..

echo ""
echo "Backend:  http://localhost:8000/docs"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
