export function inferSchema(json: any): any {
  if (json === null) return { type: "null" };
  if (typeof json === "string") return { type: "string" };
  if (typeof json === "number") return { type: "number" };
  if (typeof json === "boolean") return { type: "boolean" };

  if (Array.isArray(json)) {
    const items = json.length > 0 ? inferSchema(json[0]) : {};
    return {
      type: "array",
      items,
    };
  }

  if (typeof json === "object") {
    const properties: any = {};
    const required: string[] = [];

    for (const key in json) {
      properties[key] = inferSchema(json[key]);
      required.push(key);
    }

    return {
      type: "object",
      properties,
      required: required.length > 0 ? required : undefined,
    };
  }

  return { type: "any" };
}

export function jsonToSql(json: any, rootTableName: string = "root"): string {
  let sql = "";

  function generateTable(name: string, obj: any) {
    if (Array.isArray(obj)) {
      if (obj.length > 0 && typeof obj[0] === "object") {
        generateTable(name, obj[0]); // Generate schema from first item
        // Inserts
        obj.forEach((item: any) => {
          const columns = Object.keys(item).join(", ");
          const values = Object.values(item)
            .map((v) =>
              typeof v === "string" ? `'${v.replace(/'/g, "''")}'` : v,
            )
            .join(", ");
          sql += `INSERT INTO ${name} (${columns}) VALUES (${values});\n`;
        });
      }
      return;
    }

    if (typeof obj === "object" && obj !== null) {
      const columns: string[] = [];
      const nestedTables: { name: string; data: any }[] = [];

      // Create Table
      Object.entries(obj).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          // Array implies a separate table with foreign key if strictly relational,
          // but for simple conversion we might just assume 1:N structure naming
          nestedTables.push({ name: key, data: value });
          // In a strict relational model, we'd skip adding this as a column,
          // or add it as JSONB for mixed support.
          // User asked for "Relational and Non-Relational".
          // Let's add it as JSONB for the main table to support Postgres/NoSQL style
          // AND generate a separate table for pure SQL
          columns.push(`${key} JSONB`);
        } else if (typeof value === "object" && value !== null) {
          columns.push(`${key} JSONB`); // Store nested objects as JSON for simplicity in main table
        } else {
          let type = "TEXT";
          if (typeof value === "number")
            type = Number.isInteger(value) ? "INTEGER" : "DECIMAL";
          if (typeof value === "boolean") type = "BOOLEAN";
          columns.push(`${key} ${type}`);
        }
      });

      sql += `CREATE TABLE IF NOT EXISTS ${name} (\n  id SERIAL PRIMARY KEY,\n  ${columns.join(",\n  ")}\n);\n\n`;

      // Recurse for nested arrays (Relational aspect)
      nestedTables.forEach((t) => generateTable(t.name, t.data));
    }
  }

  try {
    const parsed = typeof json === "string" ? JSON.parse(json) : json;
    generateTable(rootTableName, parsed);
    return sql;
  } catch (e) {
    return "-- Error: Invalid JSON for SQL conversion";
  }
}

export function jsonToTypescript(
  json: any,
  interfaceName: string = "Root",
): string {
  // Basic generator - in production use quicktype-core or similar
  function getType(value: any): string {
    if (value === null) return "any";
    if (typeof value === "string") return "string";
    if (typeof value === "number") return "number";
    if (typeof value === "boolean") return "boolean";
    if (Array.isArray(value)) {
      const itemType = value.length > 0 ? getType(value[0]) : "any";
      return `${itemType}[]`;
    }
    if (typeof value === "object") return "object"; // Should recurse in full impl
    return "any";
  }

  let output = `export interface ${interfaceName} {\n`;
  const parsed = typeof json === "string" ? JSON.parse(json) : json;

  if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
    Object.entries(parsed).forEach(([key, value]) => {
      // Quick nested object handling for top level
      if (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
      ) {
        output += `  ${key}: {\n`;
        Object.entries(value).forEach(([k, v]) => {
          output += `    ${k}: ${getType(v)};\n`;
        });
        output += `  };\n`;
      } else {
        output += `  ${key}: ${getType(value)};\n`;
      }
    });
  }
  output += `}`;
  return output;
}

// export function jsonToCSharp(json: any, className: string = "Root"): string {
//   return "C# conversion removed";
// }

export function jsonToJava(json: any, className: string = "Root"): string {
  return `public class ${className} {\n    // Java generation requires more complex AST\n    // Placeholder for ${Object.keys(json || {}).length} fields\n}`;
}
