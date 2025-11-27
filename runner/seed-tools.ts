
import { createClient } from '@supabase/supabase-js';
import { loadConfig, getSupabaseUrl, getSupabaseServiceKey } from './src/config.js';
import { logger } from './src/logger.js';

loadConfig();

const supabase = createClient(getSupabaseUrl(), getSupabaseServiceKey());

const nmapManifest = `
name: Nmap
image: aegis/nmap-runner:1.0.0
command:
  - /bin/sh
  - /entrypoint.sh
parameters:
  - name: ports
    type: string
    description: Ports to scan (e.g., 80,443 or 1-1000)
    default: "1-1000"
    required: false
  - name: scan_type
    type: string
    description: Nmap scan type flags
    default: "-sV"
    required: false
  - name: timing
    type: string
    description: Nmap timing template (T0-T5)
    default: "T3"
    required: false
output:
  - path: /out/nmap.xml
    type: xml
    parser: nmap
safety:
  destructive: false
  requires_lab_mode: false
`;

async function seed() {
  logger.info('Seeding Nmap tool...');

  const { error } = await supabase.from('tools').upsert({
    name: 'Nmap',
    manifest_yaml: nmapManifest.trim(),
  }, { onConflict: 'name' });

  if (error) {
    logger.error('Failed to seed Nmap:', error);
    process.exit(1);
  }

  logger.info('Nmap seeded successfully!');
}

seed();


import { loadConfig, getSupabaseUrl, getSupabaseServiceKey } from './src/config.js';
import { logger } from './src/logger.js';

loadConfig();

const supabase = createClient(getSupabaseUrl(), getSupabaseServiceKey());

const nmapManifest = `
name: Nmap
image: aegis/nmap-runner:1.0.0
command:
  - /bin/sh
  - /entrypoint.sh
parameters:
  - name: ports
    type: string
    description: Ports to scan (e.g., 80,443 or 1-1000)
    default: "1-1000"
    required: false
  - name: scan_type
    type: string
    description: Nmap scan type flags
    default: "-sV"
    required: false
  - name: timing
    type: string
    description: Nmap timing template (T0-T5)
    default: "T3"
    required: false
output:
  - path: /out/nmap.xml
    type: xml
    parser: nmap
safety:
  destructive: false
  requires_lab_mode: false
`;

async function seed() {
  logger.info('Seeding Nmap tool...');

  const { error } = await supabase.from('tools').upsert({
    name: 'Nmap',
    manifest_yaml: nmapManifest.trim(),
  }, { onConflict: 'name' });

  if (error) {
    logger.error('Failed to seed Nmap:', error);
    process.exit(1);
  }

  logger.info('Nmap seeded successfully!');
}

seed();


import { loadConfig, getSupabaseUrl, getSupabaseServiceKey } from './src/config.js';
import { logger } from './src/logger.js';

loadConfig();

const supabase = createClient(getSupabaseUrl(), getSupabaseServiceKey());

const nmapManifest = `
name: Nmap
image: aegis/nmap-runner:1.0.0
command:
  - /bin/sh
  - /entrypoint.sh
parameters:
  - name: ports
    type: string
    description: Ports to scan (e.g., 80,443 or 1-1000)
    default: "1-1000"
    required: false
  - name: scan_type
    type: string
    description: Nmap scan type flags
    default: "-sV"
    required: false
  - name: timing
    type: string
    description: Nmap timing template (T0-T5)
    default: "T3"
    required: false
output:
  - path: /out/nmap.xml
    type: xml
    parser: nmap
safety:
  destructive: false
  requires_lab_mode: false
`;

async function seed() {
  logger.info('Seeding Nmap tool...');

  const { error } = await supabase.from('tools').upsert({
    name: 'Nmap',
    manifest_yaml: nmapManifest.trim(),
  }, { onConflict: 'name' });

  if (error) {
    logger.error('Failed to seed Nmap:', error);
    process.exit(1);
  }

  logger.info('Nmap seeded successfully!');
}

seed();


import { loadConfig, getSupabaseUrl, getSupabaseServiceKey } from './src/config.js';
import { logger } from './src/logger.js';

loadConfig();

const supabase = createClient(getSupabaseUrl(), getSupabaseServiceKey());

const nmapManifest = `
name: Nmap
image: aegis/nmap-runner:1.0.0
command:
  - /bin/sh
  - /entrypoint.sh
parameters:
  - name: ports
    type: string
    description: Ports to scan (e.g., 80,443 or 1-1000)
    default: "1-1000"
    required: false
  - name: scan_type
    type: string
    description: Nmap scan type flags
    default: "-sV"
    required: false
  - name: timing
    type: string
    description: Nmap timing template (T0-T5)
    default: "T3"
    required: false
output:
  - path: /out/nmap.xml
    type: xml
    parser: nmap
safety:
  destructive: false
  requires_lab_mode: false
`;

async function seed() {
  logger.info('Seeding Nmap tool...');

  const { error } = await supabase.from('tools').upsert({
    name: 'Nmap',
    manifest_yaml: nmapManifest.trim(),
  }, { onConflict: 'name' });

  if (error) {
    logger.error('Failed to seed Nmap:', error);
    process.exit(1);
  }

  logger.info('Nmap seeded successfully!');
}

seed();


import { loadConfig, getSupabaseUrl, getSupabaseServiceKey } from './src/config.js';
import { logger } from './src/logger.js';

loadConfig();

const supabase = createClient(getSupabaseUrl(), getSupabaseServiceKey());

const nmapManifest = `
name: Nmap
image: aegis/nmap-runner:1.0.0
command:
  - /bin/sh
  - /entrypoint.sh
parameters:
  - name: ports
    type: string
    description: Ports to scan (e.g., 80,443 or 1-1000)
    default: "1-1000"
    required: false
  - name: scan_type
    type: string
    description: Nmap scan type flags
    default: "-sV"
    required: false
  - name: timing
    type: string
    description: Nmap timing template (T0-T5)
    default: "T3"
    required: false
output:
  - path: /out/nmap.xml
    type: xml
    parser: nmap
safety:
  destructive: false
  requires_lab_mode: false
`;

async function seed() {
  logger.info('Seeding Nmap tool...');

  const { error } = await supabase.from('tools').upsert({
    name: 'Nmap',
    manifest_yaml: nmapManifest.trim(),
  }, { onConflict: 'name' });

  if (error) {
    logger.error('Failed to seed Nmap:', error);
    process.exit(1);
  }

  logger.info('Nmap seeded successfully!');
}

seed();

