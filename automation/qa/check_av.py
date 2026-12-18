#!/usr/bin/env python3
"""Assert delivery MP4 specs, stream layout, frame count, optional full decode.

Examples:
  python check_av.py final.mp4 --expect-width 3840 --expect-height 2160 --expect-fps 60 \
      --expect-frames 12740 --expect-duration 212.333333 --expect-subtitle-streams 0 \
      --decode --json-out qa/check_av.json

Needs ffprobe and ffmpeg (PATH or --ffprobe/--ffmpeg). For an external-subtitle MV,
expect subtitle streams = 0 (default). Exit 0 only when every requested check passes.
"""
import argparse
import json
import re
import subprocess
import sys
from fractions import Fraction
from pathlib import Path


def run(cmd, timeout=1800):
    return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace", timeout=timeout)


def fps_value(text):
    try:
        return float(Fraction(str(text)))
    except Exception:
        return None


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("video", type=Path)
    ap.add_argument("--ffprobe", default="ffprobe")
    ap.add_argument("--ffmpeg", default="ffmpeg")
    ap.add_argument("--expect-width", type=int)
    ap.add_argument("--expect-height", type=int)
    ap.add_argument("--expect-fps", type=float)
    ap.add_argument("--expect-frames", type=int)
    ap.add_argument("--expect-duration", type=float)
    ap.add_argument("--duration-tolerance", type=float, default=0.05)
    ap.add_argument("--expect-subtitle-streams", type=int, default=0)
    ap.add_argument("--expect-subtitle-streams-unspecified", action="store_true", help="Do not assert subtitle stream count.")
    ap.add_argument("--decode", action="store_true", help="Run full video and audio decode; slower on long/high-res files.")
    ap.add_argument("--json-out", type=Path)
    args = ap.parse_args()
    errors = []
    if not args.video.is_file():
        print(f"FAIL: video not found: {args.video}", file=sys.stderr)
        return 2
    cmd = [args.ffprobe, "-v", "error", "-show_entries", "format=duration,size,bit_rate,format_name", "-show_entries", "stream=index,codec_type,codec_name,profile,level,width,height,r_frame_rate,avg_frame_rate,nb_frames,nb_read_frames,pix_fmt,sample_rate,channels,channel_layout,bit_rate,color_space,color_range,color_primaries,color_transfer", "-of", "json", str(args.video)]
    p = run(cmd)
    if p.returncode != 0:
        print("FAIL: ffprobe failed:\n" + p.stderr[-2000:], file=sys.stderr)
        return 2
    probe = json.loads(p.stdout)
    streams = probe.get("streams", [])
    videos = [s for s in streams if s.get("codec_type") == "video"]
    audios = [s for s in streams if s.get("codec_type") == "audio"]
    subtitles = [s for s in streams if s.get("codec_type") == "subtitle"]
    if len(videos) != 1:
        errors.append(f"expected exactly 1 video stream, got {len(videos)}")
    if not audios:
        errors.append("no audio stream found")
    v = videos[0] if videos else {}
    a = audios[0] if audios else {}
    fmt = probe.get("format", {})
    try:
        duration = float(fmt.get("duration"))
    except Exception:
        duration = None
        errors.append("cannot parse format duration")
    if args.expect_width is not None and v.get("width") != args.expect_width:
        errors.append(f"width {v.get('width')} != {args.expect_width}")
    if args.expect_height is not None and v.get("height") != args.expect_height:
        errors.append(f"height {v.get('height')} != {args.expect_height}")
    fps = fps_value(v.get("r_frame_rate"))
    avg_fps = fps_value(v.get("avg_frame_rate"))
    if args.expect_fps is not None:
        if fps is None or abs(fps - args.expect_fps) > 0.001:
            errors.append(f"r_frame_rate {v.get('r_frame_rate')} != {args.expect_fps}")
        if avg_fps is None or abs(avg_fps - args.expect_fps) > 0.001:
            errors.append(f"avg_frame_rate {v.get('avg_frame_rate')} != {args.expect_fps}")
    frames = v.get("nb_frames")
    try:
        frames_int = int(frames)
    except Exception:
        frames_int = None
    if args.expect_frames is not None and frames_int != args.expect_frames:
        errors.append(f"nb_frames {frames} != {args.expect_frames}")
    if args.expect_duration is not None and duration is not None:
        if abs(duration - args.expect_duration) > args.duration_tolerance:
            errors.append(f"duration {duration} differs from {args.expect_duration} by more than {args.duration_tolerance}s")
    if not args.expect_subtitle_streams_unspecified and len(subtitles) != args.expect_subtitle_streams:
        errors.append(f"subtitle streams {len(subtitles)} != {args.expect_subtitle_streams} (external subtitle videos must have 0)")
    decode_report = {}
    if args.decode:
        vp = run([args.ffmpeg, "-hide_banner", "-nostats", "-i", str(args.video), "-map", "0:v:0", "-f", "null", "-"])
        matches = re.findall(r"frame=\s*(\d+)", vp.stderr)
        dec_frames = int(matches[-1]) if matches else None
        decode_report["video"] = {"returncode": vp.returncode, "decodedFrames": dec_frames}
        if vp.returncode != 0:
            errors.append(f"video decode failed rc={vp.returncode}: {vp.stderr[-500:]}")
        if args.expect_frames is not None and dec_frames != args.expect_frames:
            errors.append(f"decoded frames {dec_frames} != {args.expect_frames}")
        ap_run = run([args.ffmpeg, "-v", "error", "-nostats", "-i", str(args.video), "-map", "0:a:0", "-f", "null", "-"])
        decode_report["audio"] = {"returncode": ap_run.returncode}
        if ap_run.returncode != 0:
            errors.append(f"audio decode failed rc={ap_run.returncode}: {ap_run.stderr[-500:]}")
    report = {
        "file": str(args.video), "status": "PASS" if not errors else "FAIL",
        "format": fmt,
        "video": {k: v.get(k) for k in ("codec_name", "profile", "level", "width", "height", "r_frame_rate", "avg_frame_rate", "nb_frames", "pix_fmt", "color_range", "color_space", "color_primaries", "color_transfer", "bit_rate")},
        "audio": {k: a.get(k) for k in ("codec_name", "profile", "sample_rate", "channels", "channel_layout", "bit_rate")},
        "streamCounts": {"video": len(videos), "audio": len(audios), "subtitle": len(subtitles)},
        "duration": duration,
        "decode": decode_report, "errors": errors,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
