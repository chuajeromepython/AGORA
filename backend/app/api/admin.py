"""Example of a role-protected route. Real admin features go here."""
from fastapi import APIRouter, Depends

from app.api.deps import require_roles
from app.models import Role, User

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/ping")
def admin_ping(user: User = Depends(require_roles(Role.super_admin, Role.college_admin))):
    return {"message": f"Hello {user.full_name}, you have admin access."}
