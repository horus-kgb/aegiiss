/**
 * Tool manifest parser and validator
 * Parses YAML manifests and validates them against schema
 */

import yaml from 'js-yaml';
import { z } from 'zod';
import type { ToolManifest } from './types.js';
import { logger } from './logger.js';

// Zod schema for tool manifest validation
const toolManifestSchema = z.object({
  name: z.string(),
  image: z.string(),
  command: z.array(z.string()),
  parameters: z.array(z.object({
    name: z.string(),
    type: z.enum(['string', 'number', 'boolean', 'array']),
    required: z.boolean().optional(),
    default: z.union([z.string(), z.number(), z.boolean()]).optional(),
    allowed: z.array(z.string()).optional(),
    description: z.string().optional(),
  })),
  output: z.array(z.object({
    path: z.string(),
    type: z.enum(['xml', 'json', 'txt', 'csv']),
    parser: z.string().optional(),
  })),
  safety: z.object({
    destructive: z.boolean(),
    requires_lab_mode: z.boolean(),
    resource_limits: z.object({
      cpus: z.string().optional(),
      memory: z.string().optional(),
      timeout_seconds: z.number().optional(),
    }).optional(),
  }),
});

/**
 * Parse YAML tool manifest and validate structure
 */
export function parseManifest(yamlContent: string): ToolManifest {
  try {
    // Parse YAML
    const parsed = yaml.load(yamlContent);
    
    if (typeof parsed !== 'object' || parsed === null) {
      throw new Error('Manifest must be an object');
    }

    // Validate against schema
    const validated = toolManifestSchema.parse(parsed);
    
    return validated as ToolManifest;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('\n');
      throw new Error(`Invalid tool manifest:\n${issues}`);
    }
    if (error instanceof Error) {
      throw new Error(`Failed to parse manifest: ${error.message}`);
    }
    throw new Error('Unknown error parsing manifest');
  }
}

/**
 * Render command template with parameters
 * Replaces {{params.name}} placeholders with actual values
 */
export function renderCommand(
  command: string[],
  parameters: Record<string, unknown>
): string[] {
  return command.map(template => {
    // Replace {{params.name}} with parameter values
    let rendered = template;
    for (const [key, value] of Object.entries(parameters)) {
      const placeholder = `{{params.${key}}}`;
      const placeholderAlt = `{{${key}}}`;
      
      if (rendered.includes(placeholder)) {
        rendered = rendered.replace(new RegExp(placeholder, 'g'), String(value));
      }
      if (rendered.includes(placeholderAlt)) {
        rendered = rendered.replace(new RegExp(placeholderAlt, 'g'), String(value));
      }
    }
    
    // Handle flags parameter (array of flags)
    if (parameters.flags && Array.isArray(parameters.flags)) {
      const flagsPlaceholder = '{{params.flags}}';
      if (rendered.includes(flagsPlaceholder)) {
        rendered = rendered.replace(flagsPlaceholder, parameters.flags.join(' '));
      }
    }
    
    return rendered;
  });
}

/**
 * Validate parameters against manifest requirements
 */
export function validateParameters(
  manifest: ToolManifest,
  parameters: Record<string, unknown>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const param of manifest.parameters) {
    const value = parameters[param.name];
    const isProvided = value !== undefined && value !== null;

    // Check required parameters
    if (param.required && !isProvided) {
      errors.push(`Required parameter '${param.name}' is missing`);
      continue;
    }

    // If not provided and has default, use default
    if (!isProvided && param.default !== undefined) {
      continue;
    }

    // Validate type
    if (isProvided) {
      const expectedType = param.type;
      const actualType = typeof value;

      if (expectedType === 'number' && actualType !== 'number' && actualType !== 'string') {
        errors.push(`Parameter '${param.name}' must be a number`);
      } else if (expectedType === 'boolean' && actualType !== 'boolean' && actualType !== 'string') {
        errors.push(`Parameter '${param.name}' must be a boolean`);
      } else if (expectedType === 'array' && !Array.isArray(value)) {
        errors.push(`Parameter '${param.name}' must be an array`);
      }

      // Validate allowed values
      if (param.allowed && param.allowed.length > 0) {
        const strValue = String(value);
        if (!param.allowed.includes(strValue)) {
          errors.push(`Parameter '${param.name}' must be one of: ${param.allowed.join(', ')}`);
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

