from typing import Literal
from pydantic import BaseModel, Field


class Node(BaseModel):
    id: str
    kind: Literal["start", "skill", "mcp", "decision"]
    x: float
    y: float
    name: str = Field(max_length=200)
    ref: str = Field(default="", max_length=200)
    input: str = Field(default="", max_length=2000)
    output: str = Field(default="", max_length=2000)


class Edge(BaseModel):
    id: str
    source: str
    target: str
    label: str = Field(default="", max_length=200)


class Catalog(BaseModel):
    skills: list[str]
    mcps: list[str]


class Workflow(BaseModel):
    nodes: list[Node]
    edges: list[Edge]
    catalog: Catalog
