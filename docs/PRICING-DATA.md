# PRICING-DATA.md — 套餐与流量口径规范

- 数据源路径：src/data/plans/index.ts
- 严格区分三种流量周期：monthly_reset（每月重置）、yearly_total（年付按月重置累计）、one_time_total（一次性不限时总流量）。
- 自动计算折合月均价与单 GB 成本（getMonthlyEquivalentPrice / getCostPerGb）。
