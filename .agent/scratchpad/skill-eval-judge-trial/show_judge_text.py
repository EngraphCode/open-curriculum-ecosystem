"""Show the text that the eval runner sends its judge, without a model call.

A stand-in for the API on 127.0.0.1 keeps the body of each request and nothing of its headers. It answers
the session under test with a kept answer, and each judge with PASS. The runner is given a made-up key and
an empty configuration folder, so no sign-in is used and nothing leaves this computer.

usage: python3 show_judge_text.py <empty work folder> <kept answer .md> <criterion .txt>
"""
import json, os, subprocess, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

work, answer, criterion = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).read_text(), Path(sys.argv[3]).read_text()
work.mkdir(parents=True, exist_ok=False)
bodies = []

class Stub(BaseHTTPRequestHandler):
    def log_message(self, *_): pass
    def do_GET(self): self.reply({})
    def do_HEAD(self): self.reply({})
    def reply(self, data):
        raw = json.dumps(data).encode()
        self.send_response(200); self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(raw))); self.end_headers(); self.wfile.write(raw)
    def do_POST(self):
        raw = self.rfile.read(int(self.headers.get("content-length") or 0))
        if "/v1/messages" not in self.path or "count_tokens" in self.path:
            return self.reply({"input_tokens": 1})
        body = json.loads(raw); bodies.append(body)
        text = "PASS" if "exactly one word: PASS or FAIL" in json.dumps(body["messages"]) else answer
        msg = {"id": "msg_1", "type": "message", "role": "assistant", "model": body["model"], "content": [],
               "stop_reason": None, "stop_sequence": None, "usage": {"input_tokens": 1, "output_tokens": 1}}
        if not body.get("stream"):
            return self.reply({**msg, "content": [{"type": "text", "text": text}], "stop_reason": "end_turn"})
        events = [
            {"type": "message_start", "message": msg},
            {"type": "content_block_start", "index": 0, "content_block": {"type": "text", "text": ""}},
            {"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": text}},
            {"type": "content_block_stop", "index": 0},
            {"type": "message_delta", "delta": {"stop_reason": "end_turn", "stop_sequence": None}, "usage": {"output_tokens": 1}},
            {"type": "message_stop"},
        ]
        self.send_response(200); self.send_header("content-type", "text/event-stream"); self.end_headers()
        for event in events:
            self.wfile.write(f"event: {event['type']}\ndata: {json.dumps(event)}\n\n".encode())
        self.close_connection = True

server = ThreadingHTTPServer(("127.0.0.1", 0), Stub)
threading.Thread(target=server.serve_forever, daemon=True).start()

plugin = work / "plugin"
def put(path, text, mode=0o644):
    target = plugin / path; target.parent.mkdir(parents=True, exist_ok=True); target.write_text(text); target.chmod(mode)
put(".claude-plugin/plugin.json", json.dumps({"name": "judge-probe", "version": "0.0.0", "description": "probe"}))
put("evals/case-01/case.yaml", 'schema_version: "1.1"\nname: case-01\ncontext:\n  scaffold_script: scaffold.sh\n')
put("evals/case-01/prompt.md", "---\nname: case-01\nmax_turns: 2\ntimeout_seconds: 120\n---\n\nSay done.\n")
put("evals/case-01/scaffold.sh", '#!/usr/bin/env bash\nset -eu\nhere="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"\ncp "$here/../../kept/answer.md" .\n', 0o755)
put("kept/answer.md", answer)
put("evals/case-01/graders/a-last.md", f"---\ntype: llm\nweight: 1\n---\n\n{criterion}")
put("evals/case-01/graders/b-file.md", f'---\ntype: llm\nweight: 1\nfocus: {{ source: file, path: "answer.md" }}\n---\n\n{criterion}')

env = {k: v for k, v in os.environ.items() if not k.startswith(("ANTHROPIC", "CLAUDE"))}
(work / "config").mkdir()
env |= {"ANTHROPIC_BASE_URL": f"http://127.0.0.1:{server.server_port}", "ANTHROPIC_API_KEY": "made-up-key",
        "CLAUDE_CONFIG_DIR": str(work / "config"), "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1"}
run = subprocess.run(["claude", "plugin", "eval", str(plugin), "--no-publish", "--trust-plugin", "--threshold", "0",
                      "--ablation", "none", "--runs", "1", "--scaffold", "--json", str(work / "result.json"), *sys.argv[4:]],
                     env=env, cwd=work, capture_output=True, text=True, timeout=300)
server.shutdown()
print("runner exit", run.returncode); print(run.stderr[-1500:])
(work / "requests.json").write_text(json.dumps(bodies, indent=1))
judges = [b for b in bodies if "exactly one word: PASS or FAIL" in json.dumps(b["messages"])]
print("requests", len(bodies), "judge requests", len(judges))
seen = {}
for body in judges:
    seen.setdefault(json.dumps(body, sort_keys=True), 0); seen[json.dumps(body, sort_keys=True)] += 1
for i, (raw, count) in enumerate(seen.items()):
    body = json.loads(raw)
    print(f"\n#### judge request {i}, sent {count} times; keys", {k: v for k, v in body.items() if k != "messages"})
    text = "".join(b if isinstance(b, str) else b.get("text", "") for m in body["messages"]
                   for b in (m["content"] if isinstance(m["content"], list) else [m["content"]]))
    print("whole criterion in it", criterion.strip() in text, "| whole answer in it", answer.strip() in text)
    print(text.replace(answer.strip(), "<<THE ANSWER>>").replace(criterion.strip(), "<<THE CRITERION>>"))
