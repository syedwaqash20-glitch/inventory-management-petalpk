"""
main.py — Petal.pk FastAPI Application Entry Point
Run with: uvicorn main:app --reload --port 8000
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import get_client, close_db
from routers.auth_router import router as auth_router
from routers.data_router import router as data_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ──────────────────────────────
    print("🌿 Petal.pk API starting...")
    client = get_client()
    # Ping MongoDB to confirm connectivity
    try:
        await client.admin.command("ping")
        print("✅ MongoDB connected successfully.")
    except Exception as e:
        print(f"⚠️  MongoDB connection warning: {e}")
        print("   Make sure MongoDB is running or update MONGO_URI in backend/.env")

    yield

    # ── Shutdown ─────────────────────────────
    await close_db()
    print("🌿 Petal.pk API shut down.")


app = FastAPI(
    title="Petal.pk Intelligence API",
    description="Business intelligence backend for Petal.pk e-commerce dashboard",
    version="2.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
# Allow Vite dev server (3000) and any deployed origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(data_router)


@app.get("/", tags=["health"])
async def health():
    return {
        "status": "online",
        "app": "Petal.pk Intelligence API",
        "version": "2.0.0"
    }


@app.get("/api/health", tags=["health"])
async def api_health():
    return {"status": "ok", "message": "Petal.pk API is running"}
