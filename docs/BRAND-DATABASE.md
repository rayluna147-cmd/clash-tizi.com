# BRAND-DATABASE.md — 品牌数据库规范

- 数据源路径：src/data/brands/index.ts
- 强制字段：brandId、archiveNo、brandName、slug、pricing、traffic、billingCycle、protocolSupport、clientCompatibility、networkRoutes、advantages、limitations、sourceType、updatedAt、dataStatus、changelog。
- 严禁硬编码主推品牌，所有推广配置统一由 src/data/promotions/config.ts 驱动。
