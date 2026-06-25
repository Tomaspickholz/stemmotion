"""Media pipeline contract for the future asynchronous worker."""
from dataclasses import dataclass
from pathlib import Path

@dataclass(frozen=True)
class PipelineResult:
    stems_directory: Path
    analysis_file: Path


def process_video(source: Path, output: Path) -> PipelineResult:
    """Extract audio, separate stems and create analysis JSON.

    Implementation order:
    1. Validate input with ffprobe.
    2. Extract normalized WAV with FFmpeg.
    3. Run Demucs in a subprocess or isolated Python environment.
    4. Calculate energy and transient time series.
    5. Write versioned analysis JSON.
    """
    raise NotImplementedError("Worker pipeline is the next milestone")
