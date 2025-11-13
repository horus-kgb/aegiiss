import os
from fastapi import FastAPI, Header, HTTPException, BackgroundTasks
import time
import httpx
import subprocess
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import ipaddress

app = FastAPI()

API_KEY = os.getenv("API_KEY", "")
RPC_HOST = os.getenv("RPC_HOST", "127.0.0.1")
RPC_PORT = int(os.getenv("RPC_PORT", "55553"))
RPC_USER = os.getenv("RPC_USER", "msf")
RPC_PASS = os.getenv("RPC_PASS", "msf")
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

class RunPayload(BaseModel):
    jobId: str
    tool: str
    parameters: Dict[str, Any] = {}
def is_allowed_target(target: Optional[str], cidrs: List[str]) -> bool:
    if not target:
        return False
    if '*' in cidrs:
        return True
    try:
        ip = ipaddress.ip_address(target)
    except Exception:
        # Not an IP; deny
        return False
    for c in cidrs:
        try:
            net = ipaddress.ip_network(c, strict=False)
            if ip in net:
                return True
        except Exception:
            continue
    return False

def run_msf_job_stream(job_id: str, params: Dict[str, Any]) -> None:
    from pymetasploit3.msfrpc import MsfRpcClient

    client = MsfRpcClient(
        RPC_PASS,
        username=RPC_USER,
        server=RPC_HOST,
        port=RPC_PORT,
        ssl=False,
    )

    logs_buffer = []

    def push_logs(status: Optional[str] = None, progress: Optional[int] = None, completed: bool = False):
        if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
            return
        try:
            data = {
                "logs": "\n".join(logs_buffer)[-50000:],  # cap to last 50k chars
            }
            if status:
                data["status"] = status
            if progress is not None:
                data["progress"] = progress
            if completed:
                data["completed_at"] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
            # PATCH jobs
            r = httpx.patch(
                f"{SUPABASE_URL}/rest/v1/jobs?id=eq.{job_id}",
                headers={
                    "apikey": SUPABASE_SERVICE_ROLE_KEY,
                    "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
                    "Content-Type": "application/json",
                    "Prefer": "return=representation",
                },
                json=data,
                timeout=10.0,
            )
            r.raise_for_status()
        except Exception:
            pass

    # If raw msf console commands are provided, run them directly
    msf_commands = params.get("msfCommands")
    if msf_commands:
        c = client.consoles.console()
        push_logs(status="running", progress=5)
        for line in str(msf_commands).splitlines():
            if line.strip():
                c.write(line.strip())
                time.sleep(0.2)
        # Stream console output for a while
        idle_ticks = 0
        for i in range(120):  # up to ~60s
            out = c.read()
            data = out.get("data") if isinstance(out, dict) else None
            if data:
                logs_buffer.append(str(data).rstrip())
                push_logs(status="running", progress=min(95, 5 + i))
                idle_ticks = 0
            else:
                idle_ticks += 1
            if idle_ticks > 10:
                break
            time.sleep(0.5)
        push_logs(status="completed", progress=100, completed=True)
        return

    # Determine exploit and payload
    exploit = params.get("customExploit") or params.get("exploit")
    payload = params.get("customPayload") or params.get("payload")
    if not exploit:
        raise ValueError("exploit module required")

    # Module path may include prefix like 'exploit/...'; strip type for API
    module_type = "exploit" if exploit.startswith("exploit/") or "/" in exploit else "exploit"
    module_name = exploit.split("/", 1)[1] if "/" in exploit else exploit

    mod = client.modules.use(module_type, module_name)
    push_logs(status="running", progress=5)

    # Map parameters to MSF options
    target = params.get("target") or params.get("rhost") or params.get("rhosts")
    if target:
        # Many modules use RHOSTS
        mod["RHOSTS"] = str(target)

    target_port = params.get("targetPort") or params.get("rport")
    if target_port:
        try:
            mod["RPORT"] = int(target_port)
        except Exception:
            mod["RPORT"] = int(str(target_port))

    lhost = params.get("lhost")
    if lhost:
        mod["LHOST"] = str(lhost)

    lport = params.get("lport")
    if lport:
        mod["LPORT"] = int(str(lport))

    # Additional flags: try to parse simple "set KEY VALUE" lines
    addl = params.get("additionalFlags")
    if addl:
        for line in str(addl).split(","):
            line = line.strip()
            if not line:
                continue
            if line.lower().startswith("set "):
                try:
                    _, k, v = line.split(None, 2)
                    mod[k.upper()] = v
                except Exception:
                    continue

    # Execute the module
    if payload:
        res = mod.execute(payload=payload)
    else:
        res = mod.execute()

    # If a job id is returned by MSF, we could monitor its progress via msfrpc; for now, poll console
    try:
        c = client.consoles.console()
        c.write("jobs -v")
    except Exception:
        c = None
    for i in range(180):  # ~90s
        if c:
            out = c.read()
            data = out.get("data") if isinstance(out, dict) else None
            if data:
                logs_buffer.append(str(data).rstrip())
        push_logs(status="running", progress=min(95, 10 + i // 2))
        time.sleep(0.5)
    push_logs(status="completed", progress=100, completed=True)


def run_shell_job_stream(job_id: str, cmd: list[str], cwd: Optional[str] = None) -> None:
    logs_buffer: list[str] = []

    def push_logs(status: Optional[str] = None, progress: Optional[int] = None, completed: bool = False):
        if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
            return
        try:
            data = {
                "logs": "\n".join(logs_buffer)[-50000:],
            }
            if status:
                data["status"] = status
            if progress is not None:
                data["progress"] = progress
            if completed:
                data["completed_at"] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
            r = httpx.patch(
                f"{SUPABASE_URL}/rest/v1/jobs?id=eq.{job_id}",
                headers={
                    "apikey": SUPABASE_SERVICE_ROLE_KEY,
                    "Authorization": f"Bearer {SUPABASE_SERVICE_ROLE_KEY}",
                    "Content-Type": "application/json",
                    "Prefer": "return=representation",
                },
                json=data,
                timeout=10.0,
            )
            r.raise_for_status()
        except Exception:
            pass

    try:
        p = subprocess.Popen(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
        push_logs(status="running", progress=5)
        i = 0
        for line in iter(p.stdout.readline, ''):
            logs_buffer.append(line.rstrip())
            i += 1
            if i % 5 == 0:
                push_logs(status="running", progress=min(95, 5 + i // 2))
        p.wait()
        code = p.returncode
        if code == 0:
            push_logs(status="completed", progress=100, completed=True)
        else:
            logs_buffer.append(f"Process exited with code {code}")
            push_logs(status="failed", progress=100, completed=True)
    except Exception as e:
        logs_buffer.append(f"Runner error: {e}")
        push_logs(status="failed", progress=100, completed=True)

@app.post("/run")
def run_job(payload: RunPayload, background: BackgroundTasks, x_api_key: Optional[str] = Header(default=None)):
    if API_KEY and x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="unauthorized")
    tool = payload.tool.lower()
    allow = os.getenv("ALLOWLIST", "").strip()
    if allow:
        cidrs = [s.strip() for s in allow.split(',') if s.strip()]
        target = str(payload.parameters.get('target') or payload.parameters.get('domain') or payload.parameters.get('url') or '')
        # For URL, we do not resolve DNS here; only allow literal IPs to be checked against CIDR
        if target and all(ch.isdigit() or ch == '.' for ch in target):
            if not is_allowed_target(target, cidrs):
                raise HTTPException(status_code=403, detail="target_not_allowed")

    try:
        if 'metasploit' in tool:
            background.add_task(run_msf_job_stream, payload.jobId, payload.parameters or {})
            return {"ok": True, "streaming": True}
        elif 'nmap' in tool:
            params = payload.parameters or {}
            cmd = ['nmap']
            if params.get('scanType') == 'syn':
                cmd += ['-sS']
            if params.get('timing'):
                cmd += [params['timing']]
            if params.get('ports'):
                cmd += ['-p', str(params['ports'])]
            if params.get('additionalFlags'):
                cmd += str(params['additionalFlags']).split()
            cmd += [str(params.get('target') or '')]
            background.add_task(run_shell_job_stream, payload.jobId, cmd)
            return {"ok": True, "streaming": True}
        elif 'nuclei' in tool:
            params = payload.parameters or {}
            cmd = ['nuclei']
            target = str(params.get('target') or params.get('url') or '')
            if target:
                cmd += ['-u', target]
            if params.get('templates') and params['templates'] != 'all':
                cmd += ['-t', str(params['templates'])]
            if params.get('severity') and params['severity'] != 'all':
                cmd += ['-severity', str(params['severity'])]
            if params.get('rate'):
                cmd += ['-rate', str(params['rate'])]
            if params.get('timeout'):
                cmd += ['-timeout', str(params['timeout'])]
            if params.get('additionalFlags'):
                cmd += str(params['additionalFlags']).split()
            background.add_task(run_shell_job_stream, payload.jobId, cmd)
            return {"ok": True, "streaming": True}
        elif 'sqlmap' in tool:
            params = payload.parameters or {}
            cmd = ['sqlmap']
            if params.get('url'):
                cmd += ['-u', str(params['url'])]
            if params.get('method') and params['method'] != 'GET':
                cmd += ['--method', str(params['method'])]
            if params.get('data'):
                cmd += ['--data', str(params['data'])]
            if params.get('level'):
                cmd += ['--level', str(params['level'])]
            if params.get('risk'):
                cmd += ['--risk', str(params['risk'])]
            if params.get('additionalFlags'):
                cmd += str(params['additionalFlags']).split()
            cmd += ['--batch']
            background.add_task(run_shell_job_stream, payload.jobId, cmd)
            return {"ok": True, "streaming": True}
        else:
            raise HTTPException(status_code=400, detail="unsupported tool")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


