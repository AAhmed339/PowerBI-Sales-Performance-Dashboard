"""Checks that the Python mirror reproduces the Power BI model and that the data is consistent."""
import json

import pandas as pd
import pytest

from build_site_data import build
from sales_model import ROOT, add_calculated_columns, kpis, load_workbook, rep_achievement

PBIX = ROOT / "Power BI Data Analyss.pbix"


@pytest.fixture(scope="module")
def tables():
    return load_workbook()


@pytest.fixture(scope="module")
def lines(tables):
    return add_calculated_columns(tables)


def test_workbook_shape(tables):
    expected = {"Orders": 5009, "Orders_details": 9994, "Return": 296, "Products": 8313,
                "Customers": 792, "Sales_Reps": 20, "Shipping": 631}
    assert {k: len(v) for k, v in tables.items()} == expected


def test_primary_keys_are_unique(tables):
    for table, key in [("Orders", "Order ID"), ("Products", "Product ID"), ("Customers", "Customer ID"),
                       ("Sales_Reps", "Sales Rep ID"), ("Shipping", "Postal Code")]:
        assert tables[table][key].is_unique, f"{table}[{key}] has duplicates"


def test_relationships_have_no_orphans(lines, tables):
    assert lines["Unit Price"].notna().all(), "order line without a product"
    assert lines["OrderDate"].notna().all(), "order line without an order"
    assert lines["Region"].notna().all(), "order without a shipping postal code"
    assert tables["Orders"]["Sales_Reps_ID"].isin(tables["Sales_Reps"]["Sales Rep ID"]).all()
    assert tables["Orders"]["Customer ID"].isin(tables["Customers"]["Customer ID"]).all()
    assert tables["Return"]["Order ID"].isin(tables["Orders"]["Order ID"]).all()


def test_dates_are_in_order(tables):
    o = tables["Orders"]
    assert (o["Shipping Date"] >= o["OrderDate"]).all()
    assert (o["Delivery Date"] >= o["Shipping Date"]).all()


def test_headline_kpis(lines):
    k = kpis(lines)
    assert k["total_sales"] == pytest.approx(33_947_694.87, abs=0.01)
    assert k["orders"] == 5009
    assert k["customers"] == 792
    assert k["avg_order_value"] == pytest.approx(6_777.34, abs=0.01)


def test_total_sales_identity(lines):
    gross = lines["Unit Price"] * lines["Quantity"]
    rebuilt = gross - lines["Discount Value"] + lines["PROFIT Value"] + lines["TAX Value"] + lines["Shipping Cost"]
    assert (rebuilt - lines["Total Sales"]).abs().max() < 1e-9


def test_weekend_follows_friday_saturday(lines):
    weekend_days = set(lines.loc[lines["WeekEnd/WorkDay"] == "WeekEnd", "Day Name"])
    assert weekend_days == {"Friday", "Saturday"}


def test_rep_achievement_sums_to_year_sales(tables, lines):
    reps = rep_achievement(tables, lines, 2014)
    year_sales = lines.loc[lines["OrderDate"].dt.year == 2014, "Total Sales"].sum()
    assert reps["Sales"].sum() == pytest.approx(year_sales)


def test_site_data_matches_model(lines):
    data = build()
    sales = sum(r[data["fields"].index("sales")] for r in data["rows"])
    assert len(data["rows"]) == len(lines)
    assert sales == pytest.approx(kpis(lines)["total_sales"], abs=1.0)
    committed = json.loads((ROOT / "site" / "data" / "sales.json").read_text(encoding="utf-8"))
    assert committed["totals"] == data["totals"], "site/data/sales.json is stale: run analysis/build_site_data.py"


def test_matches_power_bi_data_model(lines):
    """Compare every calculated column with the values stored inside the .pbix file."""
    pbixray = pytest.importorskip("pbixray")
    model = pbixray.PBIXRay(str(PBIX))
    stored = model.get_table("Orders_details")
    cols = ["Discount Value", "PROFIT Value", "TAX Value", "Shipping Cost", "Total Sales"]
    key = ["Order ID", "Product ID", "Quantity"]
    merged = stored[key + cols].merge(lines[key + cols], on=key, suffixes=("_pbi", "_py"))
    assert len(merged) == len(stored) == len(lines)
    for c in cols:
        diff = (pd.to_numeric(merged[f"{c}_pbi"]) - merged[f"{c}_py"]).abs().max()
        assert diff < 1e-6, f"{c} differs from the Power BI model by {diff}"
