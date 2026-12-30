# M²Canvas

Kokoro 82M · af_heart · English · 0.985×

## Applications

**00:00 · From a sentence to a step**

Imagine directing a digital character. You might start with a sentence.

想象你正在为虚拟角色编排动作。你可以先写一句话。

**00:05 · The prompt**

Walk in a circle, with your hands up. The words describe a whole sequence.

举起双手，绕圈走。短短一句话，描述了整个动作。

**00:10 · The track**

Now, give the character a piece of music. Every shift of weight has a place in time.

换成一段音乐，每一次重心转移都有自己的时机。

## Challenges

**00:15 · Two inputs, three challenges**

Building one model for text and music raises three challenges.

用同一个模型根据文本或音乐生成动作，需要解决三个问题。

**00:20 · Dataset-specific motion representations**

First, each dataset represents motion in its own way. Skeletons and frame rates vary.

第一，各数据集的动作表征不同。骨架和帧率都可能有差异。

**00:27 · Global trajectory drift**

Second, the character can drift off course. Here, both walks start together, but their endpoints are more than half a meter apart.

第二，角色的整体轨迹可能偏移。这里两段行走的起点相同，终点却相差半米多。

**00:35 · Mismatched conditioning timescales**

Third, timing differs. A sentence guides the whole clip. A beat can cue a turn.

第三，文本和音乐的时间尺度不同。一句话能引导整段动作，一个重拍就能提示何时转身。

## The core idea

**00:41 · M²Canvas**

Our idea is to give motion and music a common time axis. We call it M²Canvas.

我们让动作与音乐共享一条时间轴。这就是 M²Canvas。

**00:48 · Read down the canvas**

Read from top to bottom to follow time. Read across a row to see the body at that instant.

从上往下看时间，横向读一行，就能看到这一刻的身体姿态。

**00:54 · Follow the root**

Neighboring columns trace connected joints. At the edge, two more columns record where the body travels, and which way it faces.

相邻列沿肢体排列，边缘两列记录身体的位置与朝向。

## Building the canvas

**01:02 · One grid, many lengths**

We resample each clip onto a square grid. A short gesture and a long walk now fit the same encoder.

每段动作都被重采样到方形网格上。短促的手势和长距离行走可以使用同一个编码器。

**01:09 · Continuous motion**

A variational autoencoder compresses this canvas into a continuous latent grid, sixteen cells on each side.

变分自编码器把画布压缩成连续的潜在网格，每边十六格。

**01:17 · Learning to turn**

We also supervise changes in root position and velocity. For turns, the direction of rotation matters.

我们也监督根位置和速度的变化。转身时，旋转方向至关重要。

**01:24 · Across the boundary**

From one hundred and seventy-nine degrees to minus one hundred and seventy-nine, the short turn is just two degrees. Our heading loss follows that arc.

从正一百七十九度到负一百七十九度，最短只需转两度。朝向损失沿这段短弧计算。

**01:34 · A parallel canvas**

Music gets its own canvas. Each row holds audio features sampled at the corresponding moment in the motion.

音乐有一张独立的画布。每行的音频特征都对应动作中的同一时刻。

## Generating motion

**01:41 · One generator**

We freeze the autoencoder and train a flow matching Transformer to generate motion from text.

我们冻结自编码器，训练一个流匹配 Transformer，让它根据文本生成动作。

**01:47 · Two ways in**

Text supplies the overall intent. For dance, cross-attention lets motion tokens draw information from different moments in the music.

文本给出整体意图。生成舞蹈时，交叉注意力让动作令牌从不同时间点的音乐中提取信息。

**01:56 · Keep both skills**

During music adaptation, one quarter of each batch still comes from text. This lets the model keep practicing both tasks.

适配音乐时，每个批次仍有四分之一来自文本，使模型能持续练习两种任务。

**02:04 · Noise to motion**

At inference, we start from noise. Fifty steps refine the latent, then the decoder returns a motion canvas at the requested duration.

推理从噪声起步。经过五十步更新，解码器输出画布，再恢复所需时长的动作。

## Results

**02:13 · Generated motion**

Watch the hand, the torso, and the feet as the character bends down and stands back up.

观察角色弯腰再站起时，手、躯干与双脚如何配合。

**02:22 · Generated motion**

Now watch the character raise the right arm and point forward.

现在看角色抬起右臂，向前指。

**02:26 · Music to dance**

For these next clips, listen to the music that conditioned each dance.

接下来，请听每段舞蹈生成时使用的原始音乐。

**02:31 · Listening to the source**

Original conditioning audio · FineDance

**02:35 · Listening to the source**

Original conditioning audio · FineDance

**02:39 · Listening to the source**

Original conditioning audio · FineDance

**02:43 · The benchmark**

On OmniHuMo Music, the model achieves a kinetic FID of 2.61, compared with 18.17 for AnyMo. Lower is better.

在 OmniHuMo-Music 上，我们的运动学 FID 为 2.61，AnyMo 为 18.17。该指标越低越好。

**02:53 · M²Canvas**

One canvas for motion. Two ways to direct it. With words, or with music.

一张动作画布，两种控制方式。用文字，也可以用音乐。
