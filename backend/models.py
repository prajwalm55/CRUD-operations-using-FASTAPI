from pydantic import BaseModel, ConfigDict, Field


class ProductCreate(BaseModel):
    name: str = Field(min_length=1)
    price: float = Field(ge=0)
    quan: int = Field(default=1, ge=1)


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1)
    price: float | None = Field(default=None, ge=0)
    quan: int | None = Field(default=None, ge=1)


class ProductRead(BaseModel):
    id: int
    name: str
    price: float
    quan: int

    model_config = ConfigDict(from_attributes=True)
