from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import OperationalError

from app.api import catalog, charities, orders
from app.api.dependencies import DB
from app.core.config import get_settings


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, version='0.1.0', description='Учебный API без реальных платежей.')
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=['GET', 'POST', 'PUT', 'DELETE'],
        allow_headers=['Content-Type'],
    )
    for router in (catalog.router, charities.router, orders.router):
        app.include_router(router, prefix='/api/v1')

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, exc: RequestValidationError):
        return JSONResponse(status_code=422, content={
            'detail': 'Некорректные данные запроса.',
            'errors': [
                {'field': '.'.join(map(str, error['loc'])), 'message': error['msg'], 'type': error['type']}
                for error in exc.errors()
            ],
        })

    @app.exception_handler(OperationalError)
    async def database_unavailable(request: Request, exc: OperationalError):
        return JSONResponse(status_code=503, content={'detail': 'База данных недоступна. Повторите запрос позже.'})

    @app.get('/health', tags=['Состояние'])
    def health(db: DB):
        db.execute(text('SELECT 1'))
        return {'status': 'ok', 'database': 'ok'}

    return app


app = create_app()
