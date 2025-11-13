/**
 * Tests for tool manifest parsing and validation
 */

import { describe, it, expect } from 'vitest';
import { parseManifest, validateParameters, renderCommand } from '../manifest.js';

const sampleManifestYaml = `
name: nmap
image: aegis/nmap-runner:1.0.0
command: ["nmap", "-oX", "/out/nmap.xml", "{{params.target}}", "{{params.ports}}"]
parameters:
  - name: target
    type: string
    required: true
    description: Target IP or hostname
  - name: ports
    type: string
    default: "1-65535"
    description: Port range
  - name: scan_type
    type: string
    default: "-sV"
    allowed: ["-sS", "-sV", "-sC"]
output:
  - path: /out/nmap.xml
    type: xml
    parser: nmap
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 900
`;

describe('Manifest Parser', () => {
  it('should parse valid manifest YAML', () => {
    const manifest = parseManifest(sampleManifestYaml);
    
    expect(manifest.name).toBe('nmap');
    expect(manifest.image).toBe('aegis/nmap-runner:1.0.0');
    expect(manifest.command).toEqual(['nmap', '-oX', '/out/nmap.xml', '{{params.target}}', '{{params.ports}}']);
    expect(manifest.parameters).toHaveLength(3);
    expect(manifest.safety.destructive).toBe(false);
  });

  it('should validate required parameters', () => {
    const manifest = parseManifest(sampleManifestYaml);
    
    const result1 = validateParameters(manifest, { target: '127.0.0.1' });
    expect(result1.valid).toBe(true);
    
    const result2 = validateParameters(manifest, {});
    expect(result2.valid).toBe(false);
    expect(result2.errors).toContain("Required parameter 'target' is missing");
  });

  it('should validate allowed parameter values', () => {
    const manifest = parseManifest(sampleManifestYaml);
    
    const result1 = validateParameters(manifest, {
      target: '127.0.0.1',
      scan_type: '-sV',
    });
    expect(result1.valid).toBe(true);
    
    const result2 = validateParameters(manifest, {
      target: '127.0.0.1',
      scan_type: '-invalid',
    });
    expect(result2.valid).toBe(false);
    expect(result2.errors.length).toBeGreaterThan(0);
  });

  it('should render command template with parameters', () => {
    const command = ['nmap', '-oX', '/out/nmap.xml', '{{params.target}}', '-p', '{{params.ports}}'];
    const params = {
      target: 'example.com',
      ports: '80,443',
    };
    
    const rendered = renderCommand(command, params);
    expect(rendered).toEqual(['nmap', '-oX', '/out/nmap.xml', 'example.com', '-p', '80,443']);
  });
});

