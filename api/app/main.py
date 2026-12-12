import os
from pathlib import Path
from fastapi import FastAPI
from sqlalchemy import Integer, Text, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

from .local import detect
from .schemas import Workflow

engine = create_engine(
    os.environ.get("WAYFOLD_DB", "sqlite:///wayfold.db"),
    connect_args={"check_same_thread": False},
)


class Base(DeclarativeBase):
    pass


class Doc(Base):
    # shortcut: one workflow stored as a JSON blob in row 1; add a workflows table for multi-canvas
    __tablename__ = "doc"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    body: Mapped[str] = mapped_column(Text)


Base.metadata.create_all(engine)
app = FastAPI(title="Wayfold")


@app.get("/api/workflow", response_model=Workflow | None)
def get_workflow():
    with Session(engine) as s:
        row = s.get(Doc, 1)
        return Workflow.model_validate_json(row.body) if row else None


@app.put("/api/workflow", status_code=204)
def put_workflow(wf: Workflow):
    with Session(engine) as s:
        s.merge(Doc(id=1, body=wf.model_dump_json()))
        s.commit()


@app.get("/api/local")
def local_tools():
    return detect(Path.home())
