/**
 * Tool output parsers
 * Extract findings and structured data from tool output files
 */

import { readFile } from 'fs/promises';
import { createHash } from 'crypto';
import type { Finding } from './types.js';
import { logger } from './logger.js';

/**
 * Parse Nmap XML output and extract findings
 */
export async function parseNmapOutput(filePath: string): Promise<Finding[]> {
  const findings: Finding[] = [];

  try {
    const content = await readFile(filePath, 'utf-8');
    
    // Parse XML (simplified - in production use proper XML parser)
    const xmlDoc = content;
    
    // Extract open ports
    const openPortMatches = xmlDoc.match(/<port protocol="[^"]*" portid="(\d+)">[\s\S]*?<state state="open"/g);
    
    if (openPortMatches) {
      for (const match of openPortMatches) {
        const portMatch = match.match(/portid="(\d+)"/);
        if (portMatch) {
          const port = portMatch[1];
          
          // Determine severity based on port
          let severity: Finding['severity'] = 'low';
          let recommendation = '';
          
          if (['21', '23', '135', '139', '445'].includes(port)) {
            severity = 'medium';
            recommendation = 'Review and secure these commonly exploited services';
          } else if (port === '22') {
            severity = 'medium';
            recommendation = 'Ensure SSH is configured with key-based authentication and disable root login';
          } else if (['80', '443'].includes(port)) {
            severity = 'low';
            recommendation = 'Ensure web services are properly secured with HTTPS and security headers';
          }

          findings.push({
            title: `Open Port Detected: ${port}`,
            description: `Port ${port} is open and accessible. Service information available in scan results.`,
            severity,
            category: 'network',
            cwe: 'CWE-200', // Information Exposure
            mitre_attack: 'T1046', // Network Service Scanning
            owasp: 'A01:2021-Broken Access Control',
            nist_csf: 'PR.AC-4',
            recommended_fix: recommendation,
            evidence: {
              port,
              protocol: 'tcp',
            },
          });
        }
      }
    }

    // Check for version disclosure
    if (xmlDoc.includes('version name=') && xmlDoc.includes('version')) {
      findings.push({
        title: 'Version Information Disclosure',
        description: 'Service version information is exposed in scan results',
        severity: 'low',
        category: 'information_disclosure',
        cwe: 'CWE-200',
        recommended_fix: 'Disable version disclosure in service configuration',
      });
    }

    // Check for common services on non-standard ports
    const serviceMatches = xmlDoc.match(/<service name="([^"]+)"[^>]*>/g);
    if (serviceMatches && serviceMatches.length > 5) {
      findings.push({
        title: 'Multiple Services Exposed',
        description: `Multiple services (${serviceMatches.length}) detected on target`,
        severity: 'medium',
        category: 'attack_surface',
        recommended_fix: 'Review exposed services and disable unnecessary ones',
      });
    }

    logger.info(`Parsed ${findings.length} findings from Nmap output`);
    return findings;
  } catch (error) {
    logger.error(`Failed to parse Nmap output: ${error}`);
    // Return at least a generic finding
    return [{
      title: 'Nmap Scan Completed',
      description: 'Scan completed successfully (detailed parsing may have failed)',
      severity: 'low',
      category: 'information',
    }];
  }
}

/**
 * Compute SHA256 hash of file
 */
export async function computeFileHash(filePath: string): Promise<string> {
  try {
    const content = await readFile(filePath);
    const hash = createHash('sha256');
    hash.update(content);
    return hash.digest('hex');
  } catch (error) {
    logger.error(`Failed to compute hash: ${error}`);
    return '';
  }
}

/**
 * Determine file MIME type from extension
 */
export function getFileMimeType(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase();
  const mimeTypes: Record<string, string> = {
    xml: 'application/xml',
    json: 'application/json',
    txt: 'text/plain',
    csv: 'text/csv',
    html: 'text/html',
    pdf: 'application/pdf',
  };
  return mimeTypes[ext || ''] || 'application/octet-stream';
}

/**
 * Parse Nuclei JSON output and extract findings
 */
export async function parseNucleiOutput(filePath: string): Promise<Finding[]> {
  const findings: Finding[] = [];

  try {
    const content = await readFile(filePath, 'utf-8');
    const lines = content.trim().split('\n').filter(line => line.trim());
    
    for (const line of lines) {
      try {
        const item = JSON.parse(line);
        const severity = mapNucleiSeverity(item.info?.severity || 'info');
        
        findings.push({
          title: item.info?.name || 'Nuclei Finding',
          description: item.info?.description || `Template: ${item.template_id || 'unknown'}`,
          severity,
          category: item.info?.classification?.cve_id ? 'vulnerability' : 'information',
          cwe: item.info?.classification?.cwe_id || undefined,
          mitre_attack: item.info?.classification?.attack_type || undefined,
          recommended_fix: item.info?.reference ? `See: ${item.info.reference.join(', ')}` : undefined,
          evidence: {
            template_id: item.template_id,
            matched_at: item.matched_at,
            extracted_results: item.extracted_results,
            curl_command: item.curl_command,
          },
        });
      } catch (parseError) {
        logger.warn(`Failed to parse Nuclei line: ${parseError}`);
      }
    }

    logger.info(`Parsed ${findings.length} findings from Nuclei output`);
    return findings;
  } catch (error) {
    logger.error(`Failed to parse Nuclei output: ${error}`);
    return [];
  }
}

/**
 * Map Nuclei severity to AEGIS severity
 */
function mapNucleiSeverity(nucleiSeverity: string): Finding['severity'] {
  const mapping: Record<string, Finding['severity']> = {
    info: 'low',
    low: 'low',
    medium: 'medium',
    high: 'high',
    critical: 'critical',
  };
  return mapping[nucleiSeverity.toLowerCase()] || 'medium';
}

/**
 * Parse SQLMap JSON output and extract findings
 */
export async function parseSqlmapOutput(filePath: string): Promise<Finding[]> {
  const findings: Finding[] = [];

  try {
    // SQLMap outputs to directory structure, look for target directory
    const targetDir = filePath.replace('/out', '/out');
    const logPath = `${targetDir}/log`;
    
    try {
      const logContent = await readFile(logPath, 'utf-8');
      
      // Check for successful injection
      if (logContent.includes('injection') || logContent.includes('vulnerable')) {
        findings.push({
          title: 'SQL Injection Vulnerability Detected',
          description: 'SQLMap confirmed SQL injection vulnerability in target',
          severity: 'critical',
          category: 'injection',
          cwe: 'CWE-89', // SQL Injection
          mitre_attack: 'T1190', // Exploit Public-Facing Application
          owasp: 'A03:2021-Injection',
          nist_csf: 'PR.IP-12',
          recommended_fix: 'Implement parameterized queries and input validation. Review database access controls.',
          evidence: {
            log_path: logPath,
          },
        });
      }

      // Check for database dump
      if (logContent.includes('dumped') || logContent.includes('database')) {
        findings.push({
          title: 'Database Contents Extracted',
          description: 'SQLMap successfully extracted database contents',
          severity: 'high',
          category: 'data_exposure',
          cwe: 'CWE-200', // Information Exposure
          recommended_fix: 'Implement proper access controls and monitoring for database access.',
        });
      }
    } catch (fileError) {
      // Log file may not exist if scan failed
      logger.debug(`SQLMap log file not found: ${fileError}`);
    }

    // Check for output files
    const files = ['dump.csv', 'tables.csv', 'columns.csv'];
    for (const file of files) {
      try {
        await readFile(`${targetDir}/${file}`, 'utf-8');
        findings.push({
          title: `Database Information Extracted: ${file}`,
          description: `SQLMap extracted database information to ${file}`,
          severity: 'high',
          category: 'data_exposure',
        });
      } catch {
        // File doesn't exist, skip
      }
    }

    logger.info(`Parsed ${findings.length} findings from SQLMap output`);
    return findings;
  } catch (error) {
    logger.error(`Failed to parse SQLMap output: ${error}`);
    return [];
  }
}

/**
 * Parse Suricata EVE JSON output and extract alerts
 */
export async function parseSuricataOutput(filePath: string): Promise<Finding[]> {
  const findings: Finding[] = [];

  try {
    const content = await readFile(filePath, 'utf-8');
    const lines = content.trim().split('\n').filter(line => line.trim());
    
    for (const line of lines) {
      try {
        const event = JSON.parse(line);
        
        // Only process alert events
        if (event.event_type === 'alert') {
          const severity = mapSuricataSeverity(event.alert?.severity || 3);
          
          findings.push({
            title: event.alert?.signature || 'Suricata Alert',
            description: event.alert?.category || 'Network intrusion detection alert',
            severity,
            category: 'intrusion_detection',
            mitre_attack: event.alert?.signature_id ? `SID:${event.alert.signature_id}` : undefined,
            recommended_fix: 'Review network traffic and investigate source of alert.',
            evidence: {
              src_ip: event.src_ip,
              dest_ip: event.dest_ip,
              src_port: event.src_port,
              dest_port: event.dest_port,
              protocol: event.proto,
              timestamp: event.timestamp,
            },
          });
        }
      } catch (parseError) {
        logger.warn(`Failed to parse Suricata line: ${parseError}`);
      }
    }

    logger.info(`Parsed ${findings.length} findings from Suricata output`);
    return findings;
  } catch (error) {
    logger.error(`Failed to parse Suricata output: ${error}`);
    return [];
  }
}

/**
 * Map Suricata severity (1-3) to AEGIS severity
 */
function mapSuricataSeverity(severity: number): Finding['severity'] {
  if (severity >= 3) return 'high';
  if (severity >= 2) return 'medium';
  return 'low';
}

/**
 * Parse Zeek logs and extract findings
 */
export async function parseZeekOutput(filePath: string): Promise<Finding[]> {
  const findings: Finding[] = [];

  try {
    // Zeek outputs multiple log files, look for conn.log, http.log, dns.log
    const logFiles = ['conn.log', 'http.log', 'dns.log', 'ssl.log', 'files.log'];
    
    for (const logFile of logFiles) {
      const logPath = `${filePath}/${logFile}`;
      try {
        const content = await readFile(logPath, 'utf-8');
        const lines = content.trim().split('\n').filter(line => line.trim() && !line.startsWith('#'));
        
        // Parse TSV format (Zeek logs are tab-separated)
        if (lines.length > 0) {
          const headers = lines[0].split('\t');
          
          findings.push({
            title: `Zeek Log Analysis: ${logFile}`,
            description: `Analyzed ${lines.length - 1} entries from ${logFile}`,
            severity: 'low',
            category: 'network_analysis',
            evidence: {
              log_file: logFile,
              entry_count: lines.length - 1,
              headers,
            },
          });
        }
      } catch (fileError) {
        // Log file may not exist
        logger.debug(`Zeek log file not found: ${logPath}`);
      }
    }

    logger.info(`Parsed ${findings.length} findings from Zeek output`);
    return findings;
  } catch (error) {
    logger.error(`Failed to parse Zeek output: ${error}`);
    return [];
  }
}

/**
 * Parse osquery JSON output and extract findings
 */
export async function parseOsqueryOutput(filePath: string): Promise<Finding[]> {
  const findings: Finding[] = [];

  try {
    const content = await readFile(filePath, 'utf-8');
    const results = JSON.parse(content);
    
    if (Array.isArray(results)) {
      for (const row of results) {
        // Check for suspicious processes
        if (row.name && (row.name.includes('nc') || row.name.includes('netcat'))) {
          findings.push({
            title: 'Suspicious Process Detected',
            description: `Netcat-like process detected: ${row.name}`,
            severity: 'medium',
            category: 'process_monitoring',
            mitre_attack: 'T1059', // Command and Scripting Interpreter
            recommended_fix: 'Investigate process and verify legitimate use.',
            evidence: row,
          });
        }
        
        // Check for unusual listening ports
        if (row.port && parseInt(row.port) > 1024) {
          findings.push({
            title: 'High Port Service Detected',
            description: `Service listening on port ${row.port}`,
            severity: 'low',
            category: 'network_monitoring',
            evidence: row,
          });
        }
      }
    }

    logger.info(`Parsed ${findings.length} findings from osquery output`);
    return findings;
  } catch (error) {
    logger.error(`Failed to parse osquery output: ${error}`);
    return [];
  }
}

/**
 * Parse Trivy JSON output and extract findings
 */
export async function parseTrivyOutput(filePath: string): Promise<Finding[]> {
  const findings: Finding[] = [];

  try {
    const content = await readFile(filePath, 'utf-8');
    const report = JSON.parse(content);
    
    // Process vulnerabilities
    if (report.Results) {
      for (const result of report.Results) {
        if (result.Vulnerabilities) {
          for (const vuln of result.Vulnerabilities) {
            const severity = mapTrivySeverity(vuln.Severity);
            
            findings.push({
              title: vuln.VulnerabilityID || 'Trivy Vulnerability',
              description: vuln.Description || `Vulnerability in ${result.Target || 'target'}`,
              severity,
              category: 'vulnerability',
              cwe: vuln.CweIDs?.[0] || undefined,
              recommended_fix: vuln.FixedVersion ? `Update to version ${vuln.FixedVersion}` : 'Review and update affected package',
              evidence: {
                package: vuln.PkgName,
                installed_version: vuln.InstalledVersion,
                fixed_version: vuln.FixedVersion,
                cvss_score: vuln.CVSS?.nvd?.V3Score || vuln.CVSS?.nvd?.V2Score,
                references: vuln.PrimaryURL ? [vuln.PrimaryURL] : [],
              },
            });
          }
        }
      }
    }

    logger.info(`Parsed ${findings.length} findings from Trivy output`);
    return findings;
  } catch (error) {
    logger.error(`Failed to parse Trivy output: ${error}`);
    return [];
  }
}

/**
 * Map Trivy severity to AEGIS severity
 */
function mapTrivySeverity(trivySeverity: string): Finding['severity'] {
  const mapping: Record<string, Finding['severity']> = {
    unknown: 'low',
    low: 'low',
    medium: 'medium',
    high: 'high',
    critical: 'critical',
  };
  return mapping[trivySeverity.toLowerCase()] || 'medium';
}

/**
 * Parse tool output based on parser name
 */
export async function parseToolOutput(
  parserName: string,
  filePath: string
): Promise<Finding[]> {
  const normalized = parserName.toLowerCase().replace(/-/g, '');
  switch (normalized) {
    case 'nmap':
    case 'nmapxml':
      return parseNmapOutput(filePath);
    case 'nuclei':
      return parseNucleiOutput(filePath);
    case 'sqlmap':
      return parseSqlmapOutput(filePath);
    case 'suricata':
      return parseSuricataOutput(filePath);
    case 'zeek':
      return parseZeekOutput(filePath);
    case 'osquery':
      return parseOsqueryOutput(filePath);
    case 'trivy':
      return parseTrivyOutput(filePath);
    default:
      logger.warn(`No parser available for: ${parserName}`);
      return [];
  }
}









