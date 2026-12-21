# Data model reference

Extracted from `Power BI Data Analyss.pbix`. The Python mirror in `analysis/sales_model.py` follows these definitions, and `tests/test_sales_model.py` checks it against the values stored in the file.

## Source

Every table is loaded from one workbook with the same Power Query pattern: open the sheet, promote headers, set column types. The Orders query also adds `Day Name = Date.DayOfWeekName([OrderDate])`.

The source path is absolute: `C:\Users\toshiba\Desktop\2\Sales.xlsx`. Repoint it to the repository copy of `Sales.xlsx` before refreshing.

## Relationships

All many-to-one, single direction, active.

| From | To |
|---|---|
| Orders_details[Order ID] | Orders[Order ID] |
| Orders_details[Product ID] | Products[Product ID] |
| Orders[Customer ID] | Customers[Customer ID] |
| Orders[Sales_Reps_ID] | Sales_Reps[Sales Rep ID] |
| Orders[Postal Code] | Shipping[Postal Code] |
| Return[Order ID] | Orders[Order ID] |

Power BI's *Auto date/time* option adds seven hidden date tables, one for each date column (OrderDate, Shipping Date, Delivery Date, Delivery Date2, Returned Date, Birth Date, Hire Date).

## Calculated columns

**Orders_details**

```DAX
Discount Value = RELATED(Products[Unit Price]) * [Quantity] * [Discount]
PROFIT Value   = RELATED(Products[Unit Price]) * [Quantity] * [Profit]
TAX Value      = RELATED(Products[Unit Price]) * [Quantity] * [Tax]
Shipping Cost  = RELATED(Shipping[Shipping Cost Per Unit]) * [Quantity]
Total Sales    = RELATED(Products[Unit Price]) * [Quantity] - [Discount Value]
                 + [PROFIT Value] + [TAX Value] + [Shipping Cost]
```

`Shipping Cost` uses `RELATED` across two hops (Orders_details → Orders → Shipping).

**Orders**

```DAX
Day Namber      = IF(WEEKDAY([OrderDate], 1) = 7, 0, WEEKDAY([OrderDate], 1))
WeekEnd/WorkDay = IF([Day Namber] = 0 || [Day Namber] = 6, "WeekEnd", "WorkDay")   -- Saturday, Friday
Shipping Date1  = [Shipping Date] - [OrderDate].[Date]
Shipping Date2  = DATEDIFF([OrderDate], [Shipping Date], DAY)
Delivery Date1  = [Delivery Date] - [Shipping Date].[Date]
Delivery Date2  = Orders[Delivery Date]
```

**Sales_Reps**

```DAX
sales 2014 = CALCULATE(SUM(Orders_details[Total Sales]), YEAR(Orders[OrderDate]) = 2014)
Achv. 2014 = Sales_Reps[sales 2014] / Sales_Reps[Annual Target]
```

## Measures

```DAX
Total Sales Current Year  = CALCULATE(SUM(Orders_details[Total Sales]), DATESYTD(Orders[OrderDate]))
Total Sales Previous Year = CALCULATE(SUM(Orders_details[Total Sales]), PREVIOUSYEAR(DATESYTD(Orders[OrderDate])))
Total Sales Current QTR   = CALCULATE(SUM(Orders_details[Total Sales]), DATESQTD(Orders[OrderDate]))
Total Sales Previous QTR  = CALCULATE(SUM(Orders_details[Total Sales]), PREVIOUSQUARTER(DATESQTD(Orders[OrderDate])))
Total_Sales_SRLY_For_QTR  = CALCULATE(SUM(Orders_details[Total Sales]), SAMEPERIODLASTYEAR(DATESQTD(Orders[OrderDate].[Date])))
Measur11 SAME PERIOD LAST YEAR = CALCULATE(SUM(Orders_details[Total Sales]), SAMEPERIODLASTYEAR(Orders[OrderDate].[Date]))
Sales red Name = SELECTEDVALUE(Sales_Reps[Sales Rep])
```

`Measur11 SAME PERIOD LAST QTR` exists in the model with an empty expression.

## Report pages

| Page | Content |
|---|---|
| Relashion Shap | Customer, payment and region lookup tables |
| KSA | Overview: KPI cards, sales by region, sub-category, gender and delivery date |
| KSA.1 | Sales by weekday, weekend vs workday, shipping and delivery days |
| KSA.2 | State maps (ArcGIS, bubble, filled) |
| KSA.3 | Sales reps against target: pivot, KPI, gauge |
| KSA.4 | Category and sub-category by year |
| KSA.5 | Year-to-date, previous year and quarter comparisons |
| KSA.6 | Customers, region, profit by category, rep achievement 2014 |
| KSA.7 | Decomposition tree |
| KSA.8, KSA.9 | Title and closing pages |

## Suggested improvements in Power BI Desktop

These need Power BI Desktop and were not applied to the .pbix in this repository:

1. Replace the absolute source path with a `SourceFolder` parameter so the report refreshes on any machine.
2. Turn off *Auto date/time* and add one marked Date table related to `Orders[OrderDate]`; the time-intelligence measures then use `'Date'[Date]` instead of the hidden `.[Date]` variation.
3. Replace `sales 2014` and `Achv. 2014` with measures that follow the selected year, for example `DIVIDE([Total Sales], SUM(Sales_Reps[Annual Target]))`.
4. Remove or complete `Measur11 SAME PERIOD LAST QTR`, and rename `Measur11 …`, `Day Namber` and `Sales red Name`.
5. Use `DIVIDE` instead of `/` in `Achv. 2014` to avoid errors when a target is zero.
