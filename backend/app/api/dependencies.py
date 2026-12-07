from typing import Annotated

from fastapi import Depends, Path, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.limits import MAX_OFFSET, POSTGRES_INTEGER_MAX

DB = Annotated[Session, Depends(get_db)]
RecordId = Annotated[int, Path(gt=0, le=POSTGRES_INTEGER_MAX)]
Offset = Annotated[int, Query(ge=0, le=MAX_OFFSET)]
Limit = Annotated[int, Query(ge=1, le=100)]
