/**
 * Frontmatter Validation Script
 *
 * Validates all Markdown article files in content/article/ against the
 * frontmatter specification defined in docs/FRONTMATTER_SPEC.md.
 *
 * Usage: node scripts/validate-frontmatter.js
 */

const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

// ============================================================
// Configuration
// ============================================================

const ARTICLE_DIR = path.resolve(__dirname, '..', 'content', 'article');

// Required fields - MUST exist in every article
const REQUIRED_FIELDS = {
  title: { type: 'string', description: 'string' },
  blog_tags: { type: 'array', description: 'array of strings' },
  created_at: { type: 'date', description: 'YYYY-MM-DD format string' },
  difficulty: { type: 'enum', values: ['beginner', 'intermediate', 'advanced'], description: "one of: 'beginner', 'intermediate', 'advanced'" },
  eyecatch: { type: 'string', description: 'string (URL)' },
};

// Important fields - SHOULD exist (warnings)
const IMPORTANT_FIELDS = {
  description: { type: 'string', description: 'string' },
  updated_at: { type: 'date_or_empty', description: 'YYYY-MM-DD or empty string' },
  chara: { type: 'string', description: 'string (URL)' },
  isArchived: { type: 'boolean', description: 'boolean' },
};

// Optional fields - checked only when present (type mismatch is an error)
const OPTIONAL_FIELDS = {
  article_number: { type: 'number', description: 'number (NOT string)' },
  estimatedReadTime: { type: 'number', description: 'number' },
  ogp_image: { type: 'string', description: 'string (URL)' },
};

// Deprecated fields - SHOULD NOT exist (warnings)
const DEPRECATED_FIELDS = ['article_title', 'keyword', 'head'];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// ============================================================
// File Discovery
// ============================================================

function findMarkdownFiles(dir) {
  const results = [];

  if (!fs.existsSync(dir)) {
    console.error(`ERROR: Directory not found: ${dir}`);
    process.exit(1);
  }

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(fullPath);
    }
  }

  return results;
}

// ============================================================
// Frontmatter Parsing
// ============================================================

function parseFrontmatter(content, filePath) {
  // Match frontmatter between --- delimiters
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    return { error: 'No frontmatter found', data: null };
  }

  try {
    const yamlContent = match[1];
    const data = YAML.parse(yamlContent);
    if (data === null || typeof data !== 'object') {
      return { error: 'Frontmatter parsed to non-object value', data: null };
    }
    return { error: null, data };
  } catch (e) {
    return { error: `YAML parse error: ${e.message}`, data: null };
  }
}

// ============================================================
// Validation Logic
// ============================================================

function validateField(value, fieldName, spec) {
  const issues = [];

  switch (spec.type) {
    case 'string':
      if (typeof value !== 'string') {
        issues.push(`"${fieldName}" should be a string, got ${typeof value} (${JSON.stringify(value)})`);
      }
      break;

    case 'number':
      if (typeof value !== 'number') {
        // Check if it's a string that looks like a number
        if (typeof value === 'string' && !isNaN(Number(value))) {
          issues.push(`"${fieldName}" should be a number, got string "${value}" (needs to be unquoted in YAML)`);
        } else {
          issues.push(`"${fieldName}" should be a number, got ${typeof value} (${JSON.stringify(value)})`);
        }
      }
      break;

    case 'boolean':
      if (typeof value !== 'boolean') {
        issues.push(`"${fieldName}" should be a boolean, got ${typeof value} (${JSON.stringify(value)})`);
      }
      break;

    case 'array':
      if (!Array.isArray(value)) {
        issues.push(`"${fieldName}" should be an array, got ${typeof value} (${JSON.stringify(value)})`);
      }
      break;

    case 'date':
      // created_at can be a Date object (YAML auto-parses dates) or a string
      if (value instanceof Date) {
        // YAML auto-parsed it as a Date - this is acceptable
      } else if (typeof value === 'string') {
        if (!DATE_REGEX.test(value)) {
          issues.push(`"${fieldName}" should be in YYYY-MM-DD format, got "${value}"`);
        }
      } else {
        issues.push(`"${fieldName}" should be a date string (YYYY-MM-DD), got ${typeof value} (${JSON.stringify(value)})`);
      }
      break;

    case 'date_or_empty':
      // updated_at can be YYYY-MM-DD, empty string, or Date object
      if (value instanceof Date) {
        // OK - YAML auto-parsed
      } else if (typeof value === 'string') {
        if (value !== '' && !DATE_REGEX.test(value)) {
          issues.push(`"${fieldName}" should be YYYY-MM-DD or empty string, got "${value}"`);
        }
      } else {
        issues.push(`"${fieldName}" should be a date string (YYYY-MM-DD) or empty string, got ${typeof value} (${JSON.stringify(value)})`);
      }
      break;

    case 'enum':
      if (!spec.values.includes(value)) {
        issues.push(`"${fieldName}" should be one of [${spec.values.join(', ')}], got "${value}"`);
      }
      break;
  }

  return issues;
}

function validateArticle(data) {
  const errors = [];
  const warnings = [];

  // 1. Check required fields
  for (const [field, spec] of Object.entries(REQUIRED_FIELDS)) {
    if (data[field] === undefined || data[field] === null) {
      errors.push(`MISSING REQUIRED: "${field}" (${spec.description})`);
    } else {
      const fieldErrors = validateField(data[field], field, spec);
      errors.push(...fieldErrors.map(e => `TYPE ERROR: ${e}`));
    }
  }

  // 2. Check important fields (warnings)
  for (const [field, spec] of Object.entries(IMPORTANT_FIELDS)) {
    if (data[field] === undefined || data[field] === null) {
      warnings.push(`MISSING IMPORTANT: "${field}" (${spec.description})`);
    } else {
      const fieldWarnings = validateField(data[field], field, spec);
      warnings.push(...fieldWarnings.map(w => `TYPE WARNING: ${w}`));
    }
  }

  // 3. Check optional fields only when present
  for (const [field, spec] of Object.entries(OPTIONAL_FIELDS)) {
    if (data[field] !== undefined && data[field] !== null) {
      errors.push(...validateField(data[field], field, spec).map(e => `TYPE ERROR: ${e}`));
    }
  }

  // 4. Check deprecated fields (warnings)
  for (const field of DEPRECATED_FIELDS) {
    if (data[field] !== undefined) {
      warnings.push(`DEPRECATED: "${field}" should be removed`);
    }
  }

  return { errors, warnings };
}

// ============================================================
// Main
// ============================================================

function main() {
  console.log('='.repeat(80));
  console.log('Frontmatter Validation Report');
  console.log('='.repeat(80));
  console.log(`\nScanning: ${ARTICLE_DIR}\n`);

  // Find all markdown files
  const files = findMarkdownFiles(ARTICLE_DIR);
  console.log(`Found ${files.length} Markdown files\n`);

  if (files.length === 0) {
    console.log('No files to validate.');
    return;
  }

  // Stats
  let totalArticles = 0;
  let articlesWithErrors = 0;
  let articlesWithWarnings = 0;
  let totalErrors = 0;
  let totalWarnings = 0;
  let parseFailures = 0;

  // Collect results for grouped output
  const errorResults = [];
  const warningOnlyResults = [];

  // Error type counters
  const errorTypeCounts = {};
  const warningTypeCounts = {};

  for (const filePath of files) {
    totalArticles++;
    const relativePath = path.relative(ARTICLE_DIR, filePath).replace(/\\/g, '/');

    // Read and parse file
    let content;
    try {
      content = fs.readFileSync(filePath, 'utf-8');
      // Remove BOM if present
      if (content.charCodeAt(0) === 0xFEFF) {
        content = content.slice(1);
      }
    } catch (e) {
      parseFailures++;
      errorResults.push({
        file: relativePath,
        errors: [`FILE READ ERROR: ${e.message}`],
        warnings: [],
      });
      continue;
    }

    const { error, data } = parseFrontmatter(content, filePath);

    if (error) {
      parseFailures++;
      articlesWithErrors++;
      totalErrors++;
      errorResults.push({
        file: relativePath,
        errors: [`PARSE ERROR: ${error}`],
        warnings: [],
      });
      continue;
    }

    // Validate
    const { errors, warnings } = validateArticle(data);

    if (errors.length > 0) {
      articlesWithErrors++;
      totalErrors += errors.length;
      // Count error types
      for (const err of errors) {
        const key = err.split(':')[0].trim();
        errorTypeCounts[key] = (errorTypeCounts[key] || 0) + 1;
      }
    }

    if (warnings.length > 0) {
      articlesWithWarnings++;
      totalWarnings += warnings.length;
      // Count warning types
      for (const warn of warnings) {
        const key = warn.split(':')[0].trim();
        warningTypeCounts[key] = (warningTypeCounts[key] || 0) + 1;
      }
    }

    if (errors.length > 0) {
      errorResults.push({ file: relativePath, errors, warnings });
    } else if (warnings.length > 0) {
      warningOnlyResults.push({ file: relativePath, errors: [], warnings });
    }
  }

  // ============================================================
  // Output: ERRORS section
  // ============================================================

  if (errorResults.length > 0) {
    console.log('='.repeat(80));
    console.log('ERRORS (Required field issues)');
    console.log('='.repeat(80));

    for (const result of errorResults) {
      console.log(`\n  FILE: ${result.file}`);
      for (const err of result.errors) {
        console.log(`    [ERROR] ${err}`);
      }
      if (result.warnings.length > 0) {
        for (const warn of result.warnings) {
          console.log(`    [WARN]  ${warn}`);
        }
      }
    }
    console.log('');
  }

  // ============================================================
  // Output: WARNINGS section
  // ============================================================

  if (warningOnlyResults.length > 0) {
    console.log('='.repeat(80));
    console.log('WARNINGS (Important field / Deprecated field issues)');
    console.log('='.repeat(80));

    for (const result of warningOnlyResults) {
      console.log(`\n  FILE: ${result.file}`);
      for (const warn of result.warnings) {
        console.log(`    [WARN]  ${warn}`);
      }
    }
    console.log('');
  }

  // ============================================================
  // Output: Error/Warning Breakdown
  // ============================================================

  if (Object.keys(errorTypeCounts).length > 0) {
    console.log('='.repeat(80));
    console.log('Error Breakdown by Type');
    console.log('='.repeat(80));
    for (const [type, count] of Object.entries(errorTypeCounts).sort((a, b) => b[1] - a[1])) {
      console.log(`  ${type}: ${count}`);
    }
    console.log('');
  }

  if (Object.keys(warningTypeCounts).length > 0) {
    console.log('='.repeat(80));
    console.log('Warning Breakdown by Type');
    console.log('='.repeat(80));
    for (const [type, count] of Object.entries(warningTypeCounts).sort((a, b) => b[1] - a[1])) {
      console.log(`  ${type}: ${count}`);
    }
    console.log('');
  }

  // ============================================================
  // Output: Summary
  // ============================================================

  console.log('='.repeat(80));
  console.log('SUMMARY');
  console.log('='.repeat(80));
  console.log(`  Total articles checked:       ${totalArticles}`);
  console.log(`  Parse failures:               ${parseFailures}`);
  console.log(`  Articles with ERRORS:         ${articlesWithErrors}`);
  console.log(`  Articles with WARNINGS:       ${articlesWithWarnings}`);
  console.log(`  Total errors:                 ${totalErrors}`);
  console.log(`  Total warnings:               ${totalWarnings}`);
  console.log(`  Clean articles (no issues):   ${totalArticles - articlesWithErrors - warningOnlyResults.length}`);
  console.log('='.repeat(80));

  // Exit code: 1 if there are errors, 0 otherwise
  if (articlesWithErrors > 0) {
    process.exit(1);
  }
}

main();
