# Sales Performance Dashboard | Microsoft Power BI

[العربية](README.ar.md) · **English**

![Web edition of the Sales Performance Dashboard](docs/screenshots/overview-en.png)

A sales performance report built in Microsoft Power BI on a seven-table retail dataset (2014–2017), with a browser-based edition that recomputes every figure from the same Excel source and the same DAX logic.

**Live demo:** https://aahmed339.github.io/PowerBI-Sales-Performance-Dashboard/

## Business problem

Sales leadership needs one place to answer four questions: how revenue is trending, which products and regions drive it, which customers matter most, and which sales reps are meeting their annual targets. The raw data sits in seven separate sheets, so answers are slow and inconsistent without a shared model.

## Objectives

- Model orders, order lines, products, customers, sales reps, shipping and returns as one star-shaped data model.
- Define revenue, profit, tax, discount and shipping consistently with DAX calculated columns.
- Track sales over time, including year-to-date and quarter-to-date comparisons.
- Compare each sales rep against an annual target.
- Make the same analysis available to people who do not have Power BI Desktop.

## Screenshots

| Single-year view with year-over-year change | Arabic layout (right-to-left) on mobile |
|---|---|
| ![2017 compared with 2016](docs/screenshots/year-2017-en.png) | ![Arabic mobile view](docs/screenshots/mobile-ar.png) |

Full Arabic page: [docs/screenshots/overview-ar.png](docs/screenshots/overview-ar.png).

These are captures of the web edition in `site/`. `dashboard.png` at the repository root is a design concept for the report: its figures (for example 520 customers and 378 orders, dated 2022–2024) are illustrative and do not come from `Sales.xlsx`.

## Main features

**Power BI report** (`Power BI Data Analyss.pbix`, 11 pages)
- Overview with KPI cards for sales, profit, tax, discount and shipping cost
- Sales by sub-category, region, gender and delivery date hierarchy
- Weekday versus weekend ordering pattern and shipping/delivery lead times
- State-level maps (ArcGIS, bubble and filled map)
- Sales reps against annual target: KPI visual, gauge and pivot by year
- Year-to-date, previous year, quarter-to-date and same-period-last-year measures
- Decomposition tree across gender, customer type, year, category, rep and region
- Page navigator and date hierarchy slicers on every page

**Web edition** (`site/`)
- Filters for year, region, category and customer type, kept in the page URL so a view can be shared
- KPI strip with year-over-year change when one year is selected
- Monthly trend against the previous year, sub-category ranking with a table view, region and weekday breakdowns
- Sales reps against target, scaled to the number of selected years
- Customer analytics: repeat-customer rate, concentration in the top 10% of customers, top customers, customer type and payment mix
- English and Arabic with full right-to-left layout, responsive down to phone width
- Loading and error states; no external chart library

## Actual findings

From `Sales.xlsx`, using the model's definition of Total Sales:

| Indicator | Value |
|---|---|
| Total sales | 33,947,694.87 |
| Orders / customers | 5,009 / 792 |
| Average order value | 6,777.34 |
| Return rate (orders) | 5.9% |
| Average days from order to shipping | 2.5 |

- Sales fell 10.7% in 2015, recovered 10.7% in 2016 and grew 36.4% in 2017 to 10.82M, the strongest year.
- Technology is the largest category at 40.2% of sales; Phones (5.01M), Chairs (4.47M) and Machines (3.44M) lead the sub-categories.
- West (32.7%) and East (28.9%) generate over 60% of sales; South is the smallest region at 15.5%.
- Over the four years, 12 of 20 sales reps exceeded four times their annual target, and the team reached 108% overall. In 2017, 18 reps met their target; in 2014, only 6 did.
- The top 10% of customers account for 33.4% of sales.
- Friday and Saturday, the model's weekend, carry 36.1% of sales.

## Data model

| Table | Rows | Role |
|---|---|---|
| Orders | 5,009 | One row per order: dates, rep, customer, postal code, payment, carrier |
| Orders_details | 9,994 | Order lines: product, quantity, discount, profit and tax rates |
| Products | 8,313 | Category, sub-category, name, unit price |
| Customers | 792 | Name, gender, customer type |
| Sales_Reps | 20 | Rep, hire date, salary, annual target |
| Shipping | 631 | Postal code, state, city, region, shipping cost per unit |
| Return | 296 | Returned orders and return date |

Total Sales is a calculated column: `Unit Price × Quantity − Discount Value + PROFIT Value + TAX Value + Shipping Cost`. Every calculated column, measure and relationship is listed in [docs/DATA_MODEL.md](docs/DATA_MODEL.md), extracted from the .pbix file.

## Technologies

Microsoft Power BI, DAX, Power Query (M), Microsoft Excel, Python (pandas, pytest), HTML, CSS and JavaScript, GitHub Actions and GitHub Pages.

## Project structure

```
Power BI Data Analyss.pbix   Power BI report and data model
Sales.xlsx                   Source dataset (7 sheets)
dashboard.png                Report design concept
analysis/                    Python mirror of the model and data export for the web edition
site/                        Web edition (static, no build step)
tests/                       Automated checks
docs/                        Data model reference and screenshots
```

## Run it

**Power BI report**
1. Open `Power BI Data Analyss.pbix` in Power BI Desktop (Windows).
2. The queries point to `C:\Users\toshiba\Desktop\2\Sales.xlsx`. Go to *Transform data › Data source settings › Change Source* and select `Sales.xlsx` from this repository, then *Refresh*.

**Web edition and tests**
```bash
pip install -r requirements.txt
python analysis/build_site_data.py      # regenerate site/data/sales.json from Sales.xlsx
python -m pytest                        # data and model checks
python -m http.server -d site 8000      # open http://localhost:8000
```

## Testing

`tests/` holds 10 checks that run on every push:
- sheet row counts, unique keys and relationships with no orphan rows
- shipping and delivery dates never earlier than the order date
- headline KPIs and the Total Sales identity
- weekend definition (Friday and Saturday) and rep achievement totals
- the exported web data matches the model and is not stale
- every calculated column matches the values stored inside the .pbix data model, line by line (read with `pbixray`)

The .pbix report itself needs Power BI Desktop on Windows and was not opened in this test run; its stored data model was read and checked instead.

## Author

**Ahmed Aljabri**
Data Analytics | Business Intelligence | Artificial Intelligence
GitHub: [AAhmed339](https://github.com/AAhmed339) · Portfolio: [aahmed339.github.io](https://aahmed339.github.io)

## License

[MIT](LICENSE)
