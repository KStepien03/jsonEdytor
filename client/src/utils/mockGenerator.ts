export function generateMockData(schema: any, keyName?: string): any {
  if (!schema) return null;

  // Infer type if missing
  if (!schema.type) {
    if (schema.properties) schema.type = "object";
    else if (schema.items) schema.type = "array";
  }

  // Use default or examples if available
  if (schema.default !== undefined) return schema.default;
  if (schema.const !== undefined) return schema.const;
  if (schema.examples && schema.examples.length > 0) return schema.examples[0];

  // Handle various types
  switch (schema.type) {
    case "object":
      const obj: any = {};
      if (schema.properties) {
        Object.keys(schema.properties).forEach((key) => {
          // Basic logic: generate all properties.
          // In advanced version, check 'required' array to decide validity vs completeness.
          // Here we generate full object for visual feedback.
          obj[key] = generateMockData(schema.properties[key], key);
        });
      }
      return obj;

    case "array":
      const items: any[] = [];
      const minItems = schema.minItems || 1;
      const maxItems = schema.maxItems || 3;
      // Limit to modest size to prevent huge output
      const count =
        Math.floor(Math.random() * (Math.min(maxItems, 5) - minItems + 1)) +
        minItems;

      if (schema.items) {
        for (let i = 0; i < count; i++) {
          items.push(generateMockData(schema.items));
        }
      }
      return items;

    case "string":
      if (schema.enum)
        return schema.enum[Math.floor(Math.random() * schema.enum.length)];
      if (schema.format === "email")
        return `user${Math.floor(Math.random() * 1000)}@example.com`;
      if (schema.format === "uuid")
        return "123e4567-e89b-12d3-a456-426614174000";
      if (schema.format === "date-time") return new Date().toISOString();
      if (schema.format === "date")
        return new Date().toISOString().split("T")[0];
      if (schema.format === "uri") return "https://example.com";
      if (schema.format === "ipv4") return "192.168.1.1";

      // Heuristic based on key name if available
      if (keyName) {
        const lower = keyName.toLowerCase();
        if (lower.includes("name")) return "John Doe";
        if (lower.includes("email")) return "john@example.com";
        if (lower.includes("phone")) return "+1-555-0123";
        if (lower.includes("address")) return "123 Main St";
        if (lower.includes("city")) return "New York";
        if (lower.includes("zip")) return "10001";
        if (lower.includes("country")) return "USA";
        if (lower.includes("id"))
          return `id_${Math.random().toString(36).substr(2, 9)}`;
        if (lower.includes("image") || lower.includes("picture"))
          return "https://via.placeholder.com/150";
      }

      if (schema.minLength) return "A".repeat(schema.minLength);
      return "sample string";

    case "integer":
    case "number":
      if (schema.enum)
        return schema.enum[Math.floor(Math.random() * schema.enum.length)];
      const min = schema.minimum ?? 0;
      const max = schema.maximum ?? 100;
      // Avoid infinity
      const safeMax = Math.min(max, min + 1000);

      const num = Math.random() * (safeMax - min) + min;
      return schema.type === "integer"
        ? Math.floor(num)
        : Number(num.toFixed(2));

    case "boolean":
      return Math.random() > 0.5;

    case "null":
      return null;

    default:
      // Fallback for mixed types or missing 'type'
      if (schema.enum)
        return schema.enum[Math.floor(Math.random() * schema.enum.length)];
      return null;
  }
}
