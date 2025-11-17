from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.environ.get('SECRET_KEY', 'sap-mm-ewm-secret-key-change-in-production')
ALGORITHM = "HS256"
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ================== MODELS ==================

# User Models
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    role: str = "user"  # user or admin

class UserLogin(BaseModel):
    email: str
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    full_name: str
    role: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User

# Material Models
class MaterialCreate(BaseModel):
    material_type: str
    description: str
    base_uom: str
    mrp_type: Optional[str] = None
    valuation_class: Optional[str] = None
    standard_price: float
    plant: str
    storage_location: str

class Material(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    material_code: str
    material_type: str
    description: str
    base_uom: str
    mrp_type: Optional[str] = None
    valuation_class: Optional[str] = None
    standard_price: float
    plant: str
    storage_location: str
    stock_quantity: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_by: str

# Vendor Models
class VendorCreate(BaseModel):
    name: str
    address: str
    gst: str
    currency: str = "USD"
    payment_terms: str
    contact_details: str

class Vendor(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vendor_code: str
    name: str
    address: str
    gst: str
    currency: str
    payment_terms: str
    contact_details: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_by: str

# Purchase Order Models
class POItem(BaseModel):
    material_id: str
    material_code: str
    material_description: str
    quantity: float
    price: float
    delivery_date: str
    received_quantity: float = 0.0

class PurchaseOrderCreate(BaseModel):
    vendor_id: str
    plant: str
    items: List[POItem]

class PurchaseOrder(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    po_number: str
    vendor_id: str
    vendor_code: str
    vendor_name: str
    plant: str
    items: List[POItem]
    status: str = "Created"  # Created, Sent, Partially Delivered, Completed
    total_value: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_by: str

# Goods Receipt Models
class GRItem(BaseModel):
    material_id: str
    material_code: str
    material_description: str
    quantity: float
    storage_location: str

class GoodsReceiptCreate(BaseModel):
    po_id: str
    items: List[GRItem]
    movement_type: str = "101"  # SAP movement type for GR

class GoodsReceipt(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    gr_number: str
    po_id: str
    po_number: str
    items: List[GRItem]
    movement_type: str
    status: str = "Posted"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_by: str

# ================== AUTH FUNCTIONS ==================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def require_admin(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ================== ROUTES ==================

# Auth Routes
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        role=user_data.role
    )
    
    doc = user.model_dump()
    doc['password'] = hash_password(user_data.password)
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    
    # Create token
    token = create_access_token({"sub": user.id, "email": user.email, "role": user.role})
    
    return TokenResponse(access_token=token, user=user)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": user['id'], "email": user['email'], "role": user['role']})
    
    user_obj = User(**{k: v for k, v in user.items() if k != 'password'})
    return TokenResponse(access_token=token, user=user_obj)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: dict = Depends(get_current_user)):
    return User(**{k: v for k, v in current_user.items() if k != 'password'})

# Material Routes
@api_router.post("/materials", response_model=Material)
async def create_material(material_data: MaterialCreate, current_user: dict = Depends(get_current_user)):
    # Generate material code
    count = await db.materials.count_documents({}) + 1
    material_code = f"MAT{count:06d}"
    
    material = Material(
        material_code=material_code,
        **material_data.model_dump(),
        created_by=current_user['email']
    )
    
    doc = material.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.materials.insert_one(doc)
    return material

@api_router.get("/materials", response_model=List[Material])
async def get_materials(current_user: dict = Depends(get_current_user)):
    materials = await db.materials.find({}, {"_id": 0}).to_list(1000)
    for mat in materials:
        if isinstance(mat.get('created_at'), str):
            mat['created_at'] = datetime.fromisoformat(mat['created_at'])
    return materials

@api_router.get("/materials/{material_id}", response_model=Material)
async def get_material(material_id: str, current_user: dict = Depends(get_current_user)):
    material = await db.materials.find_one({"id": material_id}, {"_id": 0})
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    if isinstance(material.get('created_at'), str):
        material['created_at'] = datetime.fromisoformat(material['created_at'])
    return Material(**material)

@api_router.put("/materials/{material_id}", response_model=Material)
async def update_material(material_id: str, material_data: MaterialCreate, current_user: dict = Depends(get_current_user)):
    existing = await db.materials.find_one({"id": material_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Material not found")
    
    update_data = material_data.model_dump()
    await db.materials.update_one({"id": material_id}, {"$set": update_data})
    
    updated = await db.materials.find_one({"id": material_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return Material(**updated)

# Vendor Routes
@api_router.post("/vendors", response_model=Vendor)
async def create_vendor(vendor_data: VendorCreate, current_user: dict = Depends(get_current_user)):
    count = await db.vendors.count_documents({}) + 1
    vendor_code = f"VEN{count:06d}"
    
    vendor = Vendor(
        vendor_code=vendor_code,
        **vendor_data.model_dump(),
        created_by=current_user['email']
    )
    
    doc = vendor.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.vendors.insert_one(doc)
    return vendor

@api_router.get("/vendors", response_model=List[Vendor])
async def get_vendors(current_user: dict = Depends(get_current_user)):
    vendors = await db.vendors.find({}, {"_id": 0}).to_list(1000)
    for vendor in vendors:
        if isinstance(vendor.get('created_at'), str):
            vendor['created_at'] = datetime.fromisoformat(vendor['created_at'])
    return vendors

@api_router.get("/vendors/{vendor_id}", response_model=Vendor)
async def get_vendor(vendor_id: str, current_user: dict = Depends(get_current_user)):
    vendor = await db.vendors.find_one({"id": vendor_id}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    if isinstance(vendor.get('created_at'), str):
        vendor['created_at'] = datetime.fromisoformat(vendor['created_at'])
    return Vendor(**vendor)

@api_router.put("/vendors/{vendor_id}", response_model=Vendor)
async def update_vendor(vendor_id: str, vendor_data: VendorCreate, current_user: dict = Depends(get_current_user)):
    existing = await db.vendors.find_one({"id": vendor_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    update_data = vendor_data.model_dump()
    await db.vendors.update_one({"id": vendor_id}, {"$set": update_data})
    
    updated = await db.vendors.find_one({"id": vendor_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return Vendor(**updated)

# Purchase Order Routes
@api_router.post("/purchase-orders", response_model=PurchaseOrder)
async def create_purchase_order(po_data: PurchaseOrderCreate, current_user: dict = Depends(get_current_user)):
    # Get vendor details
    vendor = await db.vendors.find_one({"id": po_data.vendor_id}, {"_id": 0})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    # Generate PO number
    count = await db.purchase_orders.count_documents({}) + 1
    po_number = f"PO{count:08d}"
    
    # Calculate total
    total_value = sum(item.quantity * item.price for item in po_data.items)
    
    po = PurchaseOrder(
        po_number=po_number,
        vendor_id=po_data.vendor_id,
        vendor_code=vendor['vendor_code'],
        vendor_name=vendor['name'],
        plant=po_data.plant,
        items=[item.model_dump() for item in po_data.items],
        total_value=total_value,
        created_by=current_user['email']
    )
    
    doc = po.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.purchase_orders.insert_one(doc)
    return po

@api_router.get("/purchase-orders", response_model=List[PurchaseOrder])
async def get_purchase_orders(current_user: dict = Depends(get_current_user)):
    pos = await db.purchase_orders.find({}, {"_id": 0}).to_list(1000)
    for po in pos:
        if isinstance(po.get('created_at'), str):
            po['created_at'] = datetime.fromisoformat(po['created_at'])
    return pos

@api_router.get("/purchase-orders/{po_id}", response_model=PurchaseOrder)
async def get_purchase_order(po_id: str, current_user: dict = Depends(get_current_user)):
    po = await db.purchase_orders.find_one({"id": po_id}, {"_id": 0})
    if not po:
        raise HTTPException(status_code=404, detail="Purchase Order not found")
    if isinstance(po.get('created_at'), str):
        po['created_at'] = datetime.fromisoformat(po['created_at'])
    return PurchaseOrder(**po)

# Goods Receipt Routes
@api_router.post("/goods-receipts", response_model=GoodsReceipt)
async def create_goods_receipt(gr_data: GoodsReceiptCreate, current_user: dict = Depends(get_current_user)):
    # Get PO
    po = await db.purchase_orders.find_one({"id": gr_data.po_id}, {"_id": 0})
    if not po:
        raise HTTPException(status_code=404, detail="Purchase Order not found")
    
    # Generate GR number
    count = await db.goods_receipts.count_documents({}) + 1
    gr_number = f"GR{count:08d}"
    
    gr = GoodsReceipt(
        gr_number=gr_number,
        po_id=gr_data.po_id,
        po_number=po['po_number'],
        items=[item.model_dump() for item in gr_data.items],
        movement_type=gr_data.movement_type,
        created_by=current_user['email']
    )
    
    doc = gr.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.goods_receipts.insert_one(doc)
    
    # Update material stock
    for item in gr_data.items:
        await db.materials.update_one(
            {"id": item.material_id},
            {"$inc": {"stock_quantity": item.quantity}}
        )
    
    # Update PO item received quantities and status
    for gr_item in gr_data.items:
        for po_item in po['items']:
            if po_item['material_id'] == gr_item.material_id:
                new_received = po_item['received_quantity'] + gr_item.quantity
                await db.purchase_orders.update_one(
                    {"id": gr_data.po_id, "items.material_id": gr_item.material_id},
                    {"$set": {"items.$.received_quantity": new_received}}
                )
    
    # Update PO status
    updated_po = await db.purchase_orders.find_one({"id": gr_data.po_id}, {"_id": 0})
    all_received = all(item['received_quantity'] >= item['quantity'] for item in updated_po['items'])
    any_received = any(item['received_quantity'] > 0 for item in updated_po['items'])
    
    if all_received:
        await db.purchase_orders.update_one({"id": gr_data.po_id}, {"$set": {"status": "Completed"}})
    elif any_received:
        await db.purchase_orders.update_one({"id": gr_data.po_id}, {"$set": {"status": "Partially Delivered"}})
    
    return gr

@api_router.get("/goods-receipts", response_model=List[GoodsReceipt])
async def get_goods_receipts(current_user: dict = Depends(get_current_user)):
    grs = await db.goods_receipts.find({}, {"_id": 0}).to_list(1000)
    for gr in grs:
        if isinstance(gr.get('created_at'), str):
            gr['created_at'] = datetime.fromisoformat(gr['created_at'])
    return grs

@api_router.get("/goods-receipts/{gr_id}", response_model=GoodsReceipt)
async def get_goods_receipt(gr_id: str, current_user: dict = Depends(get_current_user)):
    gr = await db.goods_receipts.find_one({"id": gr_id}, {"_id": 0})
    if not gr:
        raise HTTPException(status_code=404, detail="Goods Receipt not found")
    if isinstance(gr.get('created_at'), str):
        gr['created_at'] = datetime.fromisoformat(gr['created_at'])
    return GoodsReceipt(**gr)

# Dashboard Stats
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    materials_count = await db.materials.count_documents({})
    vendors_count = await db.vendors.count_documents({})
    pos_count = await db.purchase_orders.count_documents({})
    grs_count = await db.goods_receipts.count_documents({})
    
    # Total inventory value
    materials = await db.materials.find({}, {"_id": 0}).to_list(1000)
    total_inventory_value = sum(m['stock_quantity'] * m['standard_price'] for m in materials)
    
    # Recent activities
    recent_pos = await db.purchase_orders.find({}, {"_id": 0}).sort("created_at", -1).limit(5).to_list(5)
    recent_grs = await db.goods_receipts.find({}, {"_id": 0}).sort("created_at", -1).limit(5).to_list(5)
    
    return {
        "materials_count": materials_count,
        "vendors_count": vendors_count,
        "purchase_orders_count": pos_count,
        "goods_receipts_count": grs_count,
        "total_inventory_value": round(total_inventory_value, 2),
        "recent_pos": recent_pos,
        "recent_grs": recent_grs
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
