"""Export the order lines used by the web dashboard to site/data/sales.json.

Run from the repository root:  python analysis/build_site_data.py
"""
from __future__ import annotations

import json
from pathlib import Path

from sales_model import ROOT, add_calculated_columns, kpis, load_workbook

OUT = ROOT / "site" / "data" / "sales.json"

FIELDS = ["order", "customer", "year", "month", "weekday", "region", "category", "subcategory",
          "rep", "payment", "ship_via", "customer_type", "sales", "profit", "qty", "ship_days", "returned"]


def build() -> dict:
    tables = load_workbook()
    lines = add_calculated_columns(tables)
    lines = lines.merge(tables["Customers"][["Customer ID", "Customer Type"]], on="Customer ID", how="left")

    dims = {
        "region": sorted(lines["Region"].unique()),
        "category": sorted(lines["Category"].unique()),
        "subcategory": sorted(lines["Sub-Category"].unique()),
        "rep": tables["Sales_Reps"].sort_values("Sales Rep ID")["Sales Rep"].tolist(),
        "payment": sorted(lines["Payment"].unique()),
        "ship_via": sorted(lines["Shipping Via"].unique()),
        "customer_type": sorted(lines["Customer Type"].dropna().unique()),
    }
    index = {k: {v: i for i, v in enumerate(vals)} for k, vals in dims.items()}
    order_ids = {v: i for i, v in enumerate(sorted(lines["Order ID"].unique()))}
    customer_ids = {v: i for i, v in enumerate(sorted(lines["Customer ID"].unique()))}
    rep_pos = {rid: i for i, rid in enumerate(tables["Sales_Reps"].sort_values("Sales Rep ID")["Sales Rep ID"])}

    cols = {
        "order": lines["Order ID"].map(order_ids),
        "customer": lines["Customer ID"].map(customer_ids),
        "year": lines["OrderDate"].dt.year,
        "month": lines["OrderDate"].dt.month,
        "weekday": lines["OrderDate"].dt.dayofweek,
        "region": lines["Region"].map(index["region"]),
        "category": lines["Category"].map(index["category"]),
        "subcategory": lines["Sub-Category"].map(index["subcategory"]),
        "rep": lines["Sales_Reps_ID"].map(rep_pos),
        "payment": lines["Payment"].map(index["payment"]),
        "ship_via": lines["Shipping Via"].map(index["ship_via"]),
        "customer_type": lines["Customer Type"].map(index["customer_type"]),
        "sales": lines["Total Sales"].round(2),
        "profit": lines["PROFIT Value"].round(2),
        "qty": lines["Quantity"],
        "ship_days": lines["Shipping Days"],
        "returned": lines["Returned"].astype(int),
    }
    names = tables["Customers"].set_index("Customer ID")
    dims["customer_name"] = [
        f"{names.at[cid, 'Customer FName']} {names.at[cid, 'Customer LName']}".strip() for cid in customer_ids
    ]

    rows = [
        [int(v) if f not in ("sales", "profit") else float(v) for f, v in zip(FIELDS, values)]
        for values in zip(*(cols[f] for f in FIELDS))
    ]

    targets = tables["Sales_Reps"].sort_values("Sales Rep ID")["Annual Target"].astype(int).tolist()
    return {
        "source": "Sales.xlsx",
        "fields": FIELDS,
        "dims": dims,
        "rep_targets": targets,
        "years": sorted(int(y) for y in lines["OrderDate"].dt.year.unique()),
        "totals": {k: (round(v, 2) if isinstance(v, float) else int(v)) for k, v in kpis(lines).items()},
        "rows": rows,
    }


if __name__ == "__main__":
    data = build()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)}: {len(data['rows'])} rows, {OUT.stat().st_size / 1024:.0f} KB")
