"""
routers/auth_router.py — /api/auth/register and /api/auth/login
"""
from fastapi import APIRouter, HTTPException, status
from database import get_db
from models import UserCreate, UserLogin, Token
from auth import hash_password, verify_password, create_access_token
from bson import ObjectId

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate):
    db = get_db()
    # Check duplicate email
    existing = await db.users.find_one({"email": user_in.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    doc = {
        "email": user_in.email,
        "hashed_password": hash_password(user_in.password),
        "business_name": user_in.business_name,
    }
    result = await db.users.insert_one(doc)
    user_id = str(result.inserted_id)

    token = create_access_token({
        "sub": user_id,
        "email": user_in.email,
        "business_name": user_in.business_name,
    })
    return Token(
        access_token=token,
        user_id=user_id,
        email=user_in.email,
        business_name=user_in.business_name,
    )


@router.post("/login", response_model=Token)
async def login(creds: UserLogin):
    db = get_db()
    user = await db.users.find_one({"email": creds.email})

    if not user or not verify_password(creds.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = str(user["_id"])
    token = create_access_token({
        "sub": user_id,
        "email": user["email"],
        "business_name": user.get("business_name", "Petal.pk"),
    })
    return Token(
        access_token=token,
        user_id=user_id,
        email=user["email"],
        business_name=user.get("business_name", "Petal.pk"),
    )
