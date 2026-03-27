from sqlmodel import Session, select
from backend.models import ExpenseCategory, ExpenseCode

SEED_DATA = [
    {
        "name": "Travel",
        "codes": [
            {"code": "TRV-AIR", "description": "Airfare"},
            {"code": "TRV-HTL", "description": "Hotel accommodation"},
            {"code": "TRV-GRD", "description": "Ground transport"},
        ],
    },
    {
        "name": "Meals & Entertainment",
        "codes": [
            {"code": "ENT-MEAL", "description": "Business meals"},
            {"code": "ENT-EVT", "description": "Client entertainment"},
        ],
    },
    {
        "name": "Office Supplies",
        "is_active": False,
        "codes": [
            {"code": "OFF-STN", "description": "Stationery"},
            {"code": "OFF-EQP", "description": "Equipment"},
        ],
    },
]


def seed_db(session: Session) -> None:
    existing = session.exec(select(ExpenseCategory)).first()
    if existing:
        return

    for entry in SEED_DATA:
        category = ExpenseCategory(
            name=entry["name"],
            is_active=entry.get("is_active", True),
        )
        session.add(category)
        session.flush()  # get category.id before adding codes

        for code_data in entry["codes"]:
            code = ExpenseCode(category_id=category.id, **code_data)
            session.add(code)

    session.commit()
