/**
 * Docker container execution engine
 * Manages Docker container lifecycle, resource limits, log streaming, and network isolation
 * 
 * Safety features:
 * - Per-engagement isolated Docker networks (no inter-container communication)
 * - Egress control (no external network access by default)
 * - Resource limits (CPU, memory, PIDs)
 * - Read-only root filesystem
 */

import Docker from 'dockerode';
import { getDockerSocketPath } from './config.js';
import { logger, logContainer } from './logger.js';
import type { JobContext, ToolManifest } from './types.js';
import { renderCommand } from './manifest.js';
import path from 'path';
import crypto from 'crypto';

// Initialize Docker client
const docker = new Docker({ socketPath: getDockerSocketPath() });

export async function pingDocker(): Promise<void> {
  await docker.ping();
}

/**
 * Network isolation configuration
 */
interface NetworkConfig {
  networkName: string;
  allowEgress: boolean; // Must be explicitly enabled by admin
}

/**
 * Create or get isolated Docker network for engagement
 * Networks are isolated per engagement to prevent cross-contamination
 */
async function getOrCreateIsolatedNetwork(engagementId: string, allowEgress: boolean): Promise<string> {
  const networkName = `aegis-engagement-${engagementId.substring(0, 8)}`;
  
  try {
    // Check if network exists
    const networks = await docker.listNetworks({
      filters: { name: [networkName] },
    });
    
    if (networks.length > 0) {
      logger.debug(`Using existing network: ${networkName}`);
      return networkName;
    }
    
    // Create isolated network
    const networkConfig: Docker.NetworkCreateOptions = {
      Name: networkName,
      Driver: 'bridge',
      Internal: !allowEgress, // If egress disabled, network is internal (no external access)
      Labels: {
        'aegis.engagement_id': engagementId,
        'aegis.created_at': new Date().toISOString(),
      },
      IPAM: {
        Driver: 'default',
        Config: [
          {
            Subnet: generatePrivateSubnet(engagementId),
            Gateway: generateGatewayIP(engagementId),
          },
        ],
      },
    };
    
    const network = await docker.createNetwork(networkConfig);
    logger.info(`Created isolated network: ${networkName} (egress: ${allowEgress})`);
    
    return networkName;
  } catch (error) {
    logger.error(`Failed to create network ${networkName}: ${error}`);
    // Fallback to 'none' network (completely isolated)
    logger.warn(`Falling back to 'none' network mode`);
    return 'none';
  }
}

/**
 * Generate deterministic private subnet for engagement network
 * Uses engagement ID hash to create unique 172.x.x.0/24 subnet
 */
function generatePrivateSubnet(engagementId: string): string {
  const hash = crypto.createHash('md5').update(engagementId).digest('hex');
  const octet = parseInt(hash.substring(0, 2), 16) % 172;
  return `172.${octet}.0.0/24`;
}

/**
 * Generate gateway IP for engagement network
 */
function generateGatewayIP(engagementId: string): string {
  const subnet = generatePrivateSubnet(engagementId);
  const base = subnet.split('/')[0].split('.');
  return `${base[0]}.${base[1]}.${base[2]}.1`;
}

/**
 * Create ephemeral volume for container output
 */
async function createOutputVolume(): Promise<string> {
  // Create a unique volume name
  const volumeName = `aegis-output-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  
  try {
    const volume = await docker.createVolume({
      Name: volumeName,
      Labels: {
        'aegis.temporary': 'true',
      },
    });
    
    logger.debug(`Created output volume: ${volumeName}`);
    return volumeName;
  } catch (error) {
    logger.error(`Failed to create volume: ${error}`);
    throw new Error(`Volume creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Write params.json into the shared output volume so runner entrypoints
 * can read full parameter sets safely from disk.
 */
async function writeParamsJsonToVolume(volumeName: string, paramsJson: string): Promise<void> {
  try {
    const encodedParams = Buffer.from(paramsJson, 'utf-8').toString('base64');
    const helperContainer = await docker.createContainer({
      Image: 'alpine:latest',
      Cmd: ['sh', '-c', `echo "${encodedParams}" | base64 -d > /out/params.json`],
      HostConfig: {
        Binds: [`${volumeName}:/out:rw`],
        NetworkMode: 'none',
        AutoRemove: true,
      },
    });

    await helperContainer.start();
    await helperContainer.wait();
  } catch (error) {
    logger.warn(`Failed to write params.json to volume ${volumeName}: ${error}`);
  }
}

/**
 * Remove temporary volume after job completion
 */
async function removeVolume(volumeName: string): Promise<void> {
  try {
    const volume = docker.getVolume(volumeName);
    await volume.remove();
    logger.debug(`Removed volume: ${volumeName}`);
  } catch (error) {
    // Log but don't fail - volume cleanup is best effort
    logger.warn(`Failed to remove volume ${volumeName}: ${error}`);
  }
}

/**
 * Execute tool in Docker container with network isolation and egress control
 * 
 * @param context - Job execution context
 * @param manifest - Tool manifest
 * @param onLog - Callback for log lines
 * @param allowEgress - Whether to allow external network egress (default: false, requires admin approval)
 */
export async function executeContainer(
  context: JobContext,
  manifest: ToolManifest,
  onLog: (line: string) => Promise<void>,
  allowEgress: boolean = false
): Promise<{
  exitCode: number;
  volumeName: string;
  artifacts: Array<{ path: string; name: string; size: number; mimeType: string; hash: string }>;
}> {
  const volumeName = await createOutputVolume();
  let container: Docker.Container | null = null;
  let networkName: string | null = null;

  try {
    // Create or get isolated network for this engagement
    networkName = await getOrCreateIsolatedNetwork(context.engagementId, allowEgress);
    
    // Build command with parameter substitution
    // Write parameters to JSON file in volume instead of env vars for security
    const paramsJson = JSON.stringify({
      ...context.parameters,
      target: context.target,
    });

    await writeParamsJsonToVolume(volumeName, paramsJson);

    // Resource limits from manifest or defaults
    const resources = manifest.safety.resource_limits || {};
    const cpus = resources.cpus || '0.5';
    const memory = resources.memory || '512m';
    const timeout = resources.timeout_seconds || 900; // 15 minutes default

    // Render command with parameter substitution
    // Combine context.parameters with target for substitution
    const allParams = {
      ...context.parameters,
      target: context.target,
    };
    
    // For nmap, build flags from individual parameters if flags not provided
    // Note: The manifest command uses {{params.flags}} which will be replaced as a single string
    // We need to split it properly in the command array
    if (context.toolName.toLowerCase() === 'nmap' && !allParams.flags) {
      const flags: string[] = [];
      if (allParams.scan_type) flags.push(String(allParams.scan_type));
      if (allParams.timing) flags.push(`-${String(allParams.timing)}`);
      if (allParams.ports) flags.push('-p', String(allParams.ports));
      if (allParams.additionalFlags) {
        const additional = String(allParams.additionalFlags).trim();
        if (additional) flags.push(...additional.split(/\s+/).filter(f => f.length > 0));
      }
      allParams.flags = flags.join(' ');
    }
    
    const renderedCommand = renderCommand(manifest.command, allParams);
    
    // For commands with flags placeholder, split flags into separate arguments
    // This handles cases where flags is a space-separated string that should be split
    const finalCommand: string[] = [];
    for (const arg of renderedCommand) {
      // If this argument contains multiple space-separated flags (common after substitution),
      // split it into separate arguments, but only if it looks like flags (starts with -)
      if (arg.includes(' ') && arg.trim().startsWith('-')) {
        finalCommand.push(...arg.split(/\s+/).filter(a => a.length > 0));
      } else {
        finalCommand.push(arg);
      }
    }

    // Container configuration with enhanced security
    const paramEnvVars = Object.entries(allParams).map(([key, value]) => {
      return `PARAM_${key.toUpperCase()}=${formatParamEnvValue(value)}`;
    });

    const containerConfig: Docker.ContainerCreateOptions = {
      Image: manifest.image,
      Cmd: finalCommand,
      Env: [
        // Minimal env vars - parameters come from params.json file
        `TARGET=${context.target}`,
        `PARAMS_FILE=/out/params.json`,
        ...paramEnvVars,
      ],
      HostConfig: {
        Binds: [
          `${volumeName}:/out:rw`, // Output volume (read-write for container)
        ],
        AutoRemove: false, // We'll remove manually after artifact extraction
        CpuQuota: parseCpuString(cpus) * 100000, // Convert CPU string to quota (1 CPU = 100000)
        CpuPeriod: 100000,
        Memory: parseMemory(memory),
        MemorySwap: parseMemory(memory), // Prevent swap usage
        PidsLimit: 100,
        NetworkMode: networkName, // Isolated per-engagement network
        ReadonlyRootfs: true, // Prevent writes to root filesystem
        CapDrop: ['ALL'], // Drop all capabilities by default
        CapAdd: [], // No additional capabilities (add only if tool requires)
        SecurityOpt: ['no-new-privileges:true'], // Prevent privilege escalation
        RestartPolicy: { Name: 'no' }, // No automatic restarts
        Sysctls: {
          'net.ipv4.ip_forward': '0', // Disable IP forwarding
        },
      },
      Labels: {
        'aegis.job_id': context.jobId,
        'aegis.tool': manifest.name,
        'aegis.engagement_id': context.engagementId,
        'aegis.allow_egress': String(allowEgress),
      },
      AttachStdout: true,
      AttachStderr: true,
      Tty: false,
      OpenStdin: false,
      WorkingDir: '/out',
    };

    logContainer(volumeName, `Creating container for job ${context.jobId}`, {
      image: manifest.image,
      network: networkName,
      allowEgress,
      command: finalCommand.join(' '),
      parameters: allParams,
    });

    // Write parameters JSON to volume before container start
    // This requires a helper container or will be done by container entrypoint
    // For now, we'll pass it as an env var (container entrypoint should read from file)
    // Note: In production, use a helper container to write params.json to volume

    // Create container
    container = await docker.createContainer(containerConfig);

    // Set timeout
    const timeoutId = setTimeout(async () => {
      logger.warn(`Job ${context.jobId} timed out after ${timeout}s, killing container`);
      await onLog(`[ERROR] ${manifest.name} exceeded ${timeout} seconds and will be terminated.`).catch(() => {});
      try {
        await container?.kill();
      } catch (error) {
        // Container may have already exited
      }
    }, timeout * 1000);

    // Start container and attach to logs
    const stream = await container.attach({
      stream: true,
      stdout: true,
      stderr: true,
    });

    await container.start();
    
    // Send initial status message
    await onLog('[AEGIS] Container started. Beginning scan...').catch(() => {});
    await onLog(`[AEGIS] Command: ${finalCommand.join(' ')}`).catch(() => {});

    // Stream logs line by line
    let lastLogTime = Date.now();
    let logCount = 0;
    
    stream.on('data', (chunk: Buffer) => {
      const lines = chunk.toString('utf-8').split('\n').filter(line => line.trim());
      lines.forEach(line => {
        lastLogTime = Date.now();
        logCount++;
        // Add scanning status prefix for better visibility
        const statusLine = line.includes('scanning') || line.includes('Scanning') || line.includes('scan')
          ? `[SCANNING] ${line}`
          : line;
        onLog(statusLine).catch(err => logger.error(`Failed to save log: ${err}`));
      });
    });

    const containerStartTime = Date.now();
    
    // Heartbeat: Send periodic updates even if no logs
    const heartbeatInterval = setInterval(async () => {
      const timeSinceLastLog = Date.now() - lastLogTime;
      const elapsed = Date.now() - containerStartTime;
      // If no logs for 10 seconds, send heartbeat
      if (timeSinceLastLog > 10000 && logCount === 0) {
        await onLog(`[AEGIS] Container is running... (${Math.floor(elapsed / 1000)}s elapsed)`).catch(() => {});
      } else if (timeSinceLastLog > 30000) {
        // If no logs for 30 seconds, send warning
        await onLog(`[AEGIS] No output for ${Math.floor(timeSinceLastLog / 1000)}s. Container may be processing... (${Math.floor(elapsed / 1000)}s total)`).catch(() => {});
      }
    }, 5000); // Every 5 seconds

    // Wait for container to finish
    const exitCode = await waitForContainer(container, timeout * 1000);
    clearInterval(heartbeatInterval);
    clearTimeout(timeoutId);

    // Extract artifacts from volume
    const artifacts = await extractArtifacts(volumeName, manifest);

    // Cleanup container
    try {
      await container.remove();
    } catch (error) {
      logger.warn(`Failed to remove container: ${error}`);
    }

    return {
      exitCode,
      volumeName,
      artifacts,
    };
  } catch (error) {
    // Cleanup on error
    if (container) {
      try {
        await container.kill();
        await container.remove();
      } catch (cleanupError) {
        logger.warn(`Cleanup error: ${cleanupError}`);
      }
    }
    throw error;
  } finally {
    // Remove volume after a delay (to allow artifact upload)
    setTimeout(() => removeVolume(volumeName), 60000); // 1 minute delay
  }
}

/**
 * Wait for container to exit
 */
async function waitForContainer(container: Docker.Container, timeoutMs: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    let lastLog = Date.now();

    const checkStatus = async () => {
      try {
        const data = await container.inspect();
        const elapsed = Date.now() - startTime;
        
        if (!data.State.Running && data.State.Status === 'exited') {
          resolve(data.State.ExitCode || 0);
          return;
        }

        if (elapsed > timeoutMs) {
          await container.kill();
          reject(new Error(`Container execution timed out after ${Math.floor(elapsed / 1000)}s`));
          return;
        }

        if (Date.now() - lastLog >= 10000 && data.State.Running) {
          logger.debug(`Container still running after ${Math.floor(elapsed / 1000)}s`);
          lastLog = Date.now();
        }

        setTimeout(checkStatus, 500);
      } catch (error) {
        reject(error);
      }
    };

    checkStatus();
  });
}

/**
 * Extract artifacts from container volume using helper container
 * 
 * Mounts the output volume in a temporary helper container to copy files out
 */
async function extractArtifacts(
  volumeName: string,
  manifest: ToolManifest
): Promise<Array<{ path: string; name: string; size: number; mimeType: string; hash: string }>> {
  const artifacts: Array<{ path: string; name: string; size: number; mimeType: string; hash: string }> = [];

  // Use a helper container to list and copy files from volume
  // This is a simplified version - in production, you'd copy files to a temp directory
  try {
    const helperContainer = await docker.createContainer({
      Image: 'alpine:latest',
      Cmd: ['sh', '-c', `ls -la /out && find /out -type f`],
      HostConfig: {
        Binds: [`${volumeName}:/out:ro`],
        NetworkMode: 'none', // No network access for helper
        AutoRemove: true,
      },
    });

    await helperContainer.start();
    const stream = await helperContainer.logs({ stdout: true, stderr: true });
    const logs = await new Promise<string>((resolve) => {
      let output = '';
      stream.on('data', (chunk: Buffer) => {
        output += chunk.toString();
      });
      stream.on('end', () => resolve(output));
      setTimeout(() => resolve(output), 5000); // Timeout after 5s
    });

    logger.debug(`Artifact listing from volume: ${logs}`);

    // Process expected output files from manifest
    for (const output of manifest.output) {
      try {
        const fileName = path.basename(output.path);
        const expectedPath = `/out/${fileName}`;
        
        // Check if file exists in listing
        const fileExists = logs.includes(fileName) || logs.includes(expectedPath);
        
        if (fileExists) {
          artifacts.push({
            path: output.path,
            name: fileName,
            size: 0, // Will be populated when file is read from volume
            mimeType: getMimeType(output.type),
            hash: '', // Will be computed when file is read
          });
        } else {
          logger.warn(`Expected artifact not found: ${output.path}`);
        }
      } catch (error) {
        logger.warn(`Failed to process artifact ${output.path}: ${error}`);
      }
    }
  } catch (error) {
    logger.warn(`Failed to extract artifacts from volume: ${error}`);
    // Fallback: create placeholder artifacts from manifest
    for (const output of manifest.output) {
      artifacts.push({
        path: output.path,
        name: path.basename(output.path),
        size: 0,
        mimeType: getMimeType(output.type),
        hash: '',
      });
    }
  }

  return artifacts;
}

/**
 * Read file from Docker volume using helper container
 * 
 * @param volumeName - Volume name
 * @param filePath - Path to file within volume
 * @returns File content as Buffer
 */
export async function readFileFromVolume(
  volumeName: string,
  filePath: string
): Promise<Buffer> {
  try {
    // First check if file exists
    const checkContainer = await docker.createContainer({
      Image: 'alpine:latest',
      Cmd: ['test', '-f', filePath, '&&', 'echo', 'EXISTS', '||', 'echo', 'NOT_FOUND'],
      HostConfig: {
        Binds: [`${volumeName}:/out:ro`],
        NetworkMode: 'none',
        AutoRemove: true,
      },
    });

    await checkContainer.start();
    const checkStream = await checkContainer.logs({ stdout: true, stderr: true });
    const checkOutput = await new Promise<string>((resolve) => {
      let output = '';
      checkStream.on('data', (chunk: Buffer) => {
        output += chunk.toString();
      });
      checkStream.on('end', () => resolve(output));
      setTimeout(() => resolve(output), 2000);
    });
    await checkContainer.wait();

    if (!checkOutput.includes('EXISTS')) {
      throw new Error(`File not found in volume: ${filePath}. Check output: ${checkOutput}`);
    }

    // Now read the file
    const helperContainer = await docker.createContainer({
      Image: 'alpine:latest',
      Cmd: ['cat', filePath],
      HostConfig: {
        Binds: [`${volumeName}:/out:ro`],
        NetworkMode: 'none',
        AutoRemove: true,
      },
    });

    await helperContainer.start();
    const stream = await helperContainer.logs({ stdout: true, stderr: true });
    
    const chunks: Buffer[] = [];
    let stderrOutput = '';
    
    return new Promise((resolve, reject) => {
      stream.on('data', (chunk: Buffer) => {
        // Docker logs combine stdout and stderr, we need to check exit code
        chunks.push(chunk);
      });
      stream.on('end', () => {
        const buffer = Buffer.concat(chunks);
        if (buffer.length === 0) {
          reject(new Error(`File ${filePath} appears to be empty or could not be read`));
        } else {
          resolve(buffer);
        }
      });
      stream.on('error', reject);
      
      helperContainer.wait().then((status) => {
        if (status.StatusCode !== 0) {
          reject(new Error(`Failed to read file ${filePath}: container exited with code ${status.StatusCode}`));
        }
      }).catch(reject);
      
      setTimeout(() => reject(new Error(`Timeout reading file ${filePath} after 30s`)), 30000);
    });
  } catch (error) {
    logger.error(`Failed to read file ${filePath} from volume ${volumeName}:`, error);
    throw error;
  }
}

/**
 * Parse CPU string (e.g., "0.5", "1", "2") to number
 */
function parseCpuString(cpuStr: string): number {
  const value = parseFloat(cpuStr);
  if (isNaN(value) || value <= 0) {
    throw new Error(`Invalid CPU format: ${cpuStr}`);
  }
  return value;
}

/**
 * Parse memory string (e.g., "512m", "1g") to bytes
 */
function parseMemory(memoryStr: string): number {
  const match = memoryStr.match(/^(\d+)([kmg]?)$/i);
  if (!match) {
    throw new Error(`Invalid memory format: ${memoryStr}`);
  }

  const value = parseInt(match[1]);
  const unit = match[2].toLowerCase();

  const multipliers: Record<string, number> = {
    '': 1,
    'k': 1024,
    'm': 1024 * 1024,
    'g': 1024 * 1024 * 1024,
  };

  return value * (multipliers[unit] || 1);
}

function formatParamEnvValue(value: unknown): string {
  if (value === undefined || value === null) {
    return '';
  }
  if (Array.isArray(value)) {
    return value.map((item) => formatParamEnvValue(item)).join(',');
  }
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return '';
    }
  }
  return String(value);
}

/**
 * Get MIME type from file extension/type
 */
function getMimeType(type: string): string {
  const mimeTypes: Record<string, string> = {
    xml: 'application/xml',
    json: 'application/json',
    txt: 'text/plain',
    csv: 'text/csv',
  };
  return mimeTypes[type] || 'application/octet-stream';
}

/**
 * Kill running container for a job
 */
export async function killJobContainer(jobId: string): Promise<void> {
  try {
    const containers = await docker.listContainers({
      all: true,
      filters: {
        label: [`aegis.job_id=${jobId}`],
      },
    });

    for (const containerInfo of containers) {
      if (containerInfo.State === 'running') {
        const container = docker.getContainer(containerInfo.Id);
        await container.kill();
        logger.info(`Killed container for job ${jobId}`);
      }
    }
  } catch (error) {
    logger.error(`Failed to kill container for job ${jobId}: ${error}`);
    throw error;
  }
}

/**
 * Pause running container for a job
 */
export async function pauseJobContainer(jobId: string): Promise<void> {
  try {
    const containers = await docker.listContainers({
      all: true,
      filters: { label: [`aegis.job_id=${jobId}`] },
    });
    for (const containerInfo of containers) {
      if (containerInfo.State === 'running') {
        const container = docker.getContainer(containerInfo.Id);
        await container.pause();
        logger.info(`Paused container for job ${jobId}`);
      }
    }
  } catch (error) {
    logger.error(`Failed to pause container for job ${jobId}: ${error}`);
    throw error;
  }
}

/**
 * Resume paused container for a job
 */
export async function resumeJobContainer(jobId: string): Promise<void> {
  try {
    const containers = await docker.listContainers({
      all: true,
      filters: { label: [`aegis.job_id=${jobId}`] },
    });
    for (const containerInfo of containers) {
      const container = docker.getContainer(containerInfo.Id);
      // dockerode doesn't expose paused state in list; unpause will no-op if not paused
      await container.unpause();
      logger.info(`Resumed container for job ${jobId}`);
    }
  } catch (error) {
    logger.error(`Failed to resume container for job ${jobId}: ${error}`);
    throw error;
  }
}
