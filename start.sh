#!/bin/bash
cd /home/runner/workspace/backend && python -m uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd /home/runner/workspace/frontend && npm run dev &
FRONTEND_PID=$!
wait $BACKEND_PID $FRONTEND_PID
