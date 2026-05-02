from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session as DbSession

import database_models
from database import engine, get_db
from database_models import ProductORM
from models import ProductCreate, ProductRead, ProductUpdate

app = FastAPI(title="Products API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

database_models.Base.metadata.create_all(bind=engine)


def _get_product_or_404(db: DbSession, product_id: int) -> ProductORM:
    product = db.query(ProductORM).filter(ProductORM.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.get("/")
def greet():
    return "welcome to msp world"


@app.get("/products", response_model=list[ProductRead])
def list_products(db: DbSession = Depends(get_db)):
    return db.query(ProductORM).order_by(ProductORM.id).all()


@app.get("/products/{id}", response_model=ProductRead)
def product_by_id(id: int, db: DbSession = Depends(get_db)):
    return _get_product_or_404(db, id)


@app.post("/products", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
def add_product(body: ProductCreate, db: DbSession = Depends(get_db)):
    product = ProductORM(
        name=body.name.strip(),
        price=body.price,
        quan=body.quan,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@app.put("/products/{id}", response_model=ProductRead)
def update_product(
    id: int, body: ProductUpdate, db: DbSession = Depends(get_db)
):
    product = _get_product_or_404(db, id)

    data = body.model_dump(exclude_unset=True)
    if not data:
        raise HTTPException(status_code=400, detail="No fields to update")

    if "name" in data and data["name"] is not None:
        product.name = data["name"].strip()
    if "price" in data and data["price"] is not None:
        product.price = data["price"]
    if "quan" in data and data["quan"] is not None:
        product.quan = data["quan"]

    db.commit()
    db.refresh(product)
    return product


@app.delete("/products/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(id: int, db: DbSession = Depends(get_db)):
    product = _get_product_or_404(db, id)
    db.delete(product)
    db.commit()
    return None
