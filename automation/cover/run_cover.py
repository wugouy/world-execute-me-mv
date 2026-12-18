#!/usr/bin/env python3
"""Submit a Qwen-Image 2.1 reference-edit cover job to local ComfyUI and save PNG+metadata."""
import argparse, hashlib, json, sys, time, urllib.parse, urllib.request
from datetime import datetime
from pathlib import Path

BASE = "http://127.0.0.1:8188"
ROOT = Path(__file__).resolve().parent

def api(path, data=None, timeout=60):
    url = BASE + path
    req = urllib.request.Request(url, data=json.dumps(data).encode("utf-8") if data is not None else None,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        raw = r.read()
    try:
        return json.loads(raw.decode("utf-8"))
    except Exception:
        return raw

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", required=True)
    ap.add_argument("--prompt-file", type=Path)
    ap.add_argument("--prompt")
    ap.add_argument("--negative", default="")
    ap.add_argument("--seed", type=int, default=101)
    ap.add_argument("--steps", type=int, default=25)
    ap.add_argument("--resolution", type=int, default=1536, help="Total pixel budget for ref/output; 1536 -> 2048x1152 for this 16:9 ref, 0 keeps source size")
    ap.add_argument("--cfg", type=float, default=1.0)
    ap.add_argument("--sampler", default="euler")
    ap.add_argument("--scheduler", default="simple")
    ap.add_argument("--out-dir", type=Path, default=ROOT / "rounds/r1")
    ap.add_argument("--timeout", type=int, default=3600)
    args = ap.parse_args()
    prompt = args.prompt_file.read_text(encoding="utf-8") if args.prompt_file else args.prompt
    if not prompt:
        raise SystemExit("provide --prompt or --prompt-file")
    args.out_dir.mkdir(parents=True, exist_ok=True)
    meta_dir = ROOT / "meta"; meta_dir.mkdir(exist_ok=True)
    workflow = {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "qwen_image_2.1_int8_convrot.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen3vl_8b_int8_convrot.safetensors", "type": "qwen_image", "device": "default"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "qwen_image_2.1_vae_bf16.safetensors"}},
        "4": {"class_type": "LoadImage", "inputs": {"image": "moss_00050_cover_ref.png"}},
        "5": {"class_type": "TextEncodeQwenImage21", "inputs": {"clip": ["2", 0], "prompt": prompt, "negative_prompt": args.negative, "vae": ["3", 0], "resolution": args.resolution, "images.image_1": ["4", 0]}},
        "6": {"class_type": "QwenImage21Cache", "inputs": {"model": ["1", 0], "device": "auto", "dtype": "default"}},
        "7": {"class_type": "KSampler", "inputs": {"model": ["6", 0], "positive": ["5", 0], "negative": ["5", 1], "latent_image": ["5", 2], "seed": args.seed, "steps": args.steps, "cfg": args.cfg, "sampler_name": args.sampler, "scheduler": args.scheduler, "denoise": 1}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["7", 0], "vae": ["3", 0]}},
        "9": {"class_type": "SaveImage", "inputs": {"images": ["8", 0], "filename_prefix": "cover_qwen21/" + args.name}},
    }
    (ROOT / "prompts" / f"{args.name}_api.json").write_text(json.dumps(workflow, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    t0 = time.time()
    print(f"[{args.name}] submitting seed={args.seed} steps={args.steps} res={args.resolution} cfg={args.cfg} {args.sampler}/{args.scheduler}", flush=True)
    resp = api("/prompt", {"prompt": workflow, "client_id": "cover-qwen21-runner"})
    if "prompt_id" not in resp:
        print("SUBMIT ERROR", json.dumps(resp, ensure_ascii=False)[:2500], flush=True); raise SystemExit(2)
    pid = resp["prompt_id"]
    print(f"[{args.name}] prompt_id={pid}", flush=True)
    last_note = -1
    while True:
        if time.time() - t0 > args.timeout:
            raise SystemExit(f"TIMEOUT after {args.timeout}s waiting {pid}")
        hist = api(f"/history/{pid}")
        if pid in hist:
            entry = hist[pid]
            status = entry.get("status", {})
            if status.get("status_str") == "error":
                print("EXEC ERROR", json.dumps(status, ensure_ascii=False)[:3000], flush=True); raise SystemExit(3)
            imgs = []
            for out in entry.get("outputs", {}).values():
                imgs.extend(out.get("images", []))
            if imgs:
                img = imgs[0]
                qs = urllib.parse.urlencode({"filename": img["filename"], "subfolder": img.get("subfolder", ""), "type": img.get("type", "output")})
                raw = api("/view?" + qs)
                out_path = args.out_dir / f"{args.name}.png"
                out_path.write_bytes(raw)
                elapsed = time.time() - t0
                meta = {
                    "name": args.name, "round": args.out_dir.name, "file": str(out_path), "bytes": len(raw),
                    "sha256": hashlib.sha256(raw).hexdigest(), "seed": args.seed, "steps": args.steps, "cfg": args.cfg,
                    "sampler": args.sampler, "scheduler": args.scheduler, "resolution": args.resolution,
                    "models": {"unet": "qwen_image_2.1_int8_convrot.safetensors", "clip": "qwen3vl_8b_int8_convrot.safetensors", "vae": "qwen_image_2.1_vae_bf16.safetensors"},
                    "reference": "moss_00050_cover_ref.png (provided by project author; original reference not redistributed)", "prompt": prompt, "negative": args.negative,
                    "elapsed_sec": round(elapsed, 1), "finished_at": datetime.now().isoformat(timespec="seconds"),
                    "comfy_filename": img["filename"], "comfy_subfolder": img.get("subfolder", ""), "workflow_file": str(ROOT / "prompts" / f"{args.name}_api.json"),
                }
                (meta_dir / f"{args.name}.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                print(f"[{args.name}] DONE {elapsed:.1f}s -> {out_path} ({len(raw)} bytes, sha {meta['sha256'][:12]})", flush=True)
                return
        waited = int(time.time() - t0)
        if waited // 30 != last_note:
            last_note = waited // 30
            try:
                q = api("/queue")
                running = len(q.get("queue_running", [])); pending = len(q.get("queue_pending", []))
            except Exception:
                running = pending = -1
            print(f"[{args.name}] waiting {waited}s running={running} pending={pending}", flush=True)
        time.sleep(5)

if __name__ == "__main__":
    main()
