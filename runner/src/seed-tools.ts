
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const nmapManifest = `
name: nmap
description: Network exploration tool and security / port scanner
version: 7.93
category: network
image: instrumentisto/nmap:latest
command: ["nmap"]
args:
  - "-p"
  - "{{ports}}"
  - "{{target}}"
  - "-oX"
  - "/out/nmap.xml"
  - "--stats-every"
  - "5s"
parameters:
  ports:
    type: string
    description: Ports to scan (e.g. 80,443 or 1-1000)
    default: "1-1000"
    required: true
  target:
    type: string
    description: Target IP or hostname
    required: true
output:
  - path: "/out/nmap.xml"
    mimeType: "application/xml"
    parser: "nmap-xml"
safety:
  destructive: false
  requires_lab_mode: false
`;

async function seed() {
  console.log('Seeding Nmap tool...');

  const { data, error } = await supabase
    .from('tools')
    .upsert({
      name: 'Nmap',
      description: 'Network exploration tool and security / port scanner',
      category: 'offensive',
      manifest_yaml: nmapManifest.trim(),
    }, { onConflict: 'name' })
    .select();

  if (error) {
    console.error('Failed to seed Nmap:', error);
  } else {
    console.log('Successfully seeded Nmap:', data);
  }
}

seed();

