"""
models.py — Pydantic v2 models for Petal.pk API.
"""
from __future__ import annotations
from typing import Any, Optional
from pydantic import BaseModel, EmailStr, Field


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    business_name: str = Field(default="Petal.pk")


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    email: str
    business_name: str


# ── Business Data ─────────────────────────────────────────────────────────────

class UnitCosts(BaseModel):
    pot: float = 120
    plant: float = 250
    box: float = 45
    packagingMaterial: float = 20
    sticker: float = 5
    advertising: float = 150
    shipping: float = 200
    usdRate: float = 280


class InventoryItem(BaseModel):
    id: str
    name: str
    type: str  # 'pot' | 'plant' | 'bundle'
    color: Optional[str] = None
    stock: float
    sku: str
    cost: float
    reorderThreshold: float
    targetStock: float


class OrderLineItem(BaseModel):
    name: str
    sku: str
    quantity: float
    price: float
    calculatedCost: float


class Order(BaseModel):
    id: str
    orderNumber: str
    date: str
    customer: str
    lineItems: list[OrderLineItem]
    totalRevenue: float
    totalCost: float
    netProfit: float
    status: str
    notes: Optional[str] = None


class Campaign(BaseModel):
    id: str
    name: str
    spend: float
    impressions: float
    clicks: float
    purchases: float
    date: str


class Partner(BaseModel):
    id: str
    name: str


class Transaction(BaseModel):
    id: str
    description: str
    amount: float
    date: str
    partnerId: str
    category: str


class AppData(BaseModel):
    """Full application state — stored as one document per user."""
    settings: Optional[UnitCosts] = None
    inventory: Optional[list[InventoryItem]] = None
    partners: Optional[list[Partner]] = None
    transactions: Optional[list[Transaction]] = None
    campaigns: Optional[list[Campaign]] = None
    orders: Optional[list[Order]] = None


class SyncResponse(BaseModel):
    status: str
    timestamp: int


class LoadResponse(BaseModel):
    status: str
    settings: Optional[Any] = None
    inventory: Optional[Any] = None
    partners: Optional[Any] = None
    transactions: Optional[Any] = None
    campaigns: Optional[Any] = None
    orders: Optional[Any] = None
