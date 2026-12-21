"""Python mirror of the Power BI data model in "Power BI Data Analyss.pbix".

Every calculated column and measure here follows the DAX stored in the .pbix
file (see docs/DATA_MODEL.md), so the numbers can be checked outside Power BI.
"""
from __future__ import annotations

from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
WORKBOOK = ROOT / "Sales.xlsx"

SHEETS = ["Orders", "Orders_details", "Return", "Products", "Customers", "Sales_Reps", "Shipping"]


def load_workbook(path: Path | str = WORKBOOK) -> dict[str, pd.DataFrame]:
    """Read the seven sheets of Sales.xlsx, as the Power Query steps do."""
    sheets = pd.read_excel(path, sheet_name=SHEETS)
    for name in ("Orders", "Orders_details", "Return"):
        sheets[name]["Order ID"] = sheets[name]["Order ID"].astype(str)
    sheets["Customers"]["Customer FName"] = sheets["Customers"]["Customer FName"].str.strip()
    return sheets


def add_calculated_columns(t: dict[str, pd.DataFrame]) -> pd.DataFrame:
    """Return Orders_details enriched with the model's calculated columns.

    DAX (table Orders_details):
        Discount Value = RELATED(Products[Unit Price]) * [Quantity] * [Discount]
        PROFIT Value   = RELATED(Products[Unit Price]) * [Quantity] * [Profit]
        TAX Value      = RELATED(Products[Unit Price]) * [Quantity] * [Tax]
        Shipping Cost  = RELATED(Shipping[Shipping Cost Per Unit]) * [Quantity]
        Total Sales    = RELATED(Products[Unit Price]) * [Quantity] - [Discount Value]
                         + [PROFIT Value] + [TAX Value] + [Shipping Cost]
    """
    d = t["Orders_details"].merge(
        t["Products"][["Product ID", "Category", "Sub-Category", "Unit Price"]],
        on="Product ID", how="left", validate="many_to_one",
    )
    d = d.merge(t["Orders"], on="Order ID", how="left", validate="many_to_one")
    d = d.merge(
        t["Shipping"][["Postal Code", "State", "City", "Region", "Shipping Cost Per Unit"]],
        on="Postal Code", how="left", validate="many_to_one",
    )
    gross = d["Unit Price"] * d["Quantity"]
    d["Discount Value"] = gross * d["Discount"]
    d["PROFIT Value"] = gross * d["Profit"]
    d["TAX Value"] = gross * d["Tax"]
    d["Shipping Cost"] = d["Shipping Cost Per Unit"] * d["Quantity"]
    d["Total Sales"] = gross - d["Discount Value"] + d["PROFIT Value"] + d["TAX Value"] + d["Shipping Cost"]

    # Orders calculated columns: Day Name (Power Query), WeekEnd/WorkDay and lead times.
    d["Day Name"] = d["OrderDate"].dt.day_name()
    d["WeekEnd/WorkDay"] = d["OrderDate"].dt.dayofweek.isin([4, 5]).map({True: "WeekEnd", False: "WorkDay"})
    d["Shipping Days"] = (d["Shipping Date"] - d["OrderDate"]).dt.days
    d["Delivery Days"] = (d["Delivery Date"] - d["Shipping Date"]).dt.days
    d["Returned"] = d["Order ID"].isin(set(t["Return"]["Order ID"]))
    return d


def rep_achievement(t: dict[str, pd.DataFrame], lines: pd.DataFrame, year: int) -> pd.DataFrame:
    """Sales_Reps[sales <year>] and Sales_Reps[Achv. <year>] as in the model (built for 2014)."""
    sales = (lines[lines["OrderDate"].dt.year == year]
             .groupby("Sales_Reps_ID")["Total Sales"].sum())
    reps = t["Sales_Reps"].set_index("Sales Rep ID")
    out = reps[["Sales Rep", "Annual Target"]].copy()
    out["Sales"] = sales.reindex(out.index).fillna(0.0)
    out["Achievement"] = out["Sales"] / out["Annual Target"]
    return out.sort_values("Sales", ascending=False)


def kpis(lines: pd.DataFrame) -> dict[str, float]:
    orders = lines["Order ID"].nunique()
    total = float(lines["Total Sales"].sum())
    return {
        "total_sales": total,
        "profit_value": float(lines["PROFIT Value"].sum()),
        "tax_value": float(lines["TAX Value"].sum()),
        "discount_value": float(lines["Discount Value"].sum()),
        "shipping_cost": float(lines["Shipping Cost"].sum()),
        "orders": orders,
        "customers": lines["Customer ID"].nunique(),
        "avg_order_value": total / orders if orders else 0.0,
        "return_rate": float(lines.drop_duplicates("Order ID")["Returned"].mean()),
    }


if __name__ == "__main__":
    tables = load_workbook()
    model = add_calculated_columns(tables)
    for key, value in kpis(model).items():
        print(f"{key:>16}: {value:,.2f}")
