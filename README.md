# M²Canvas

**Multimodal-Conditioned Full-Body Motion Generation via Temporal Aligned 2D Canvas Representations**

Lixing Tan, Yanghao Zhou, Kaiwen Sun, Yuting Guo, Qing Xia, Shuai Li, and Aimin Hao

[Project page](https://lextran.github.io/M2Canvas/) · [Paper](https://lextran.github.io/M2Canvas/M2Canvas.pdf) · [Film](https://lextran.github.io/M2Canvas/#film) · [Motion gallery](https://lextran.github.io/M2Canvas/#gallery)

M²Canvas generates full-body motion from a text prompt or a piece of music. Explore six text prompts and eight dances, or watch the three-minute film with English and Simplified Chinese captions. A [bilingual transcript](narration.md) is also available.

## Viewing the site locally

Download the repository and open `index.html` in a browser. The page uses relative paths for playback and requires no build step.

## Visualization notes

The demonstrations show generated joint trajectories retargeted to the Michelle character. The 22 joint positions do not encode gaze or finger poses. We estimate head orientation from upper-body motion and adjust arm and foot orientations for rendering. These display adjustments do not affect the reported metrics.

The dance examples use music excerpts from FineDance. The film uses Kokoro for English narration. The page design draws on [ARDY](https://research.nvidia.com/labs/sil/projects/ardy/) and [Nerfies](https://nerfies.github.io/).
