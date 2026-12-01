# Transformerのアーキテクチャ解説 / Architectural Of Transformer

初回更新日: 2026/10/26(月)  
最終更新日: 2026/10/26(月)  

`#Transformer` `#DeepLearning` `#Attention` `#LLM` `#MachineLearning`  
`#transformer` `#deep-learning` `#attention` `#llm` `#machine-learning`  


## 1. 概要

本備忘録では, Transformerアーキテクチャの内部構造, 計算フロー, 数理的背景および逆伝播の仕組みについて詳細に解説します.  
Self-Attentionの行列計算からPositional Encoding, Multi-Head Attentionの派生形 (MQA / GQA) , 活性化関数 (SwiGLU) , 正規化手法 (LayerNorm / RMSNorm) , そしてAttention機構における勾配伝播の導出までを包含し, 機械学習モデルの構造的理解を深めることを目的とします.  


## 2. 前提条件

### 2.1. 必要な知識

- 線形代数の基礎 (行列積, 転置行列, 固有値, ベクトルの内積とノルム) 
- 微分積分学および多変数関数の微分 (連鎖律, ヤコビ行列, Softmax関数の微分) 
- 確率・統計の基礎 (分散, 標準偏差, 正規分布) 
- テンソル計算と次元変形 (Batch, Sequence Length, Hidden Dimensionの概念) 

### 2.2. 動作・計算検証環境

**Framework:** PyTorch 2.5.0 / JAX 0.4.35  
**CUDA:** 12.4  
**Python:** 3.12.7  


## 3. アーキテクチャ全景とテンソル形状推移

### 3.1. Transformer全体のデータフロー

Transformerは, Encoder-Decoder構成またはDecoder-only構成を基本とします. 現代のLLMではDecoder-only構造が主流です.  

```mermaid
flowchart TD
    In[Input Tokens: B x S] --> Emb[Token Embedding: B x S x d_model]
    Emb --> Pos[Positional Encoding / RoPE]
    Pos --> BlockStart[Transformer Block x N]
    
    subgraph Block[Transformer Block]
        direction TB
        Norm1[Norm 1: RMSNorm / LayerNorm] --> MHA[Multi-Head Attention / GQA]
        MHA --> Add1((+ Residual))
        Add1 --> Norm2[Norm 2: RMSNorm / LayerNorm]
        Norm2 --> FFN[Feed-Forward Network / SwiGLU]
        FFN --> Add2((+ Residual))
    end
    
    BlockStart --> Block
    Block --> Head[LM Head: Linear Layer]
    Head --> Out[Logits: B x S x V]
```

### 3.2. テンソル形状（Shape）の推移一覧

各処理ステップにおけるテンソルの次元変化を整理します. ここで $B$ はバッチサイズ, $S$ はシーケンス長, $d_{\text{model}}$ は隠れ層の次元数, $h$ はヘッド数, $d_k = d_{\text{model}} / h$ は各ヘッドの次元数, $V$ はボキャブラリサイズを表します.  

| 処理ステップ | 入力テンソル形状 | 出力テンソル形状 | 備考・演算内容 |
|:---|:---|:---|:---|
| Token Embedding | `[B, S]` | `[B, S, d_model]` | 離散IDを連続ベクトル表現に射影 |
| Positional Embedding | `[B, S, d_model]` | `[B, S, d_model]` | 位置情報の付加 (加算または回転)  |
| Projection ($Q, K, V$) | `[B, S, d_model]` | `[B, S, d_model]` | 重み行列 $W^Q, W^K, W^V$ による線形変換 |
| Head Split | `[B, S, d_model]` | `[B, h, S, d_k]` | ヘッド軸の切り出しと転置 |
| Attention Weight ($QK^T$) | `[B, h, S, d_k]` | `[B, h, S, S]` | クエリとキーの類似度行列算出 |
| Softmax & Value Product | `[B, h, S, S]` & `[B, h, S, d_k]` | `[B, h, S, d_k]` | 重み付き和による文脈ベクトルの算出 |
| Head Concat & Output Proj | `[B, h, S, d_k]` | `[B, S, d_model]` | 全ヘッドの結合と重み行列 $W^O$ 射影 |
| FFN Expansion | `[B, S, d_model]` | `[B, S, d_ff]` | 次元拡張 ($d_{\text{ff}} \approx 4 d_{\text{model}}$)  |
| FFN Contraction | `[B, S, d_ff]` | `[B, S, d_model]` | 元の隠れ層次元への再射影 |
| LM Head Projection | `[B, S, d_model]` | `[B, S, V]` | 語彙空間への事後確率プロビット射影 |


## 4. Input Embedding & 位置エンコーディング (PE / RoPE)

### 4.1. Sinusoidal Positional Encoding

TransformerのAttention機構は可換演算 (Permutation Invariant) であり, 単語の順序情報を自前で保持できません. 固有の順序情報を与えるため, 定数的な三角関数を用いた Absolute Positional Encoding が用いられます.  

位置 $pos$ と次元インデックス $2i, 2i+1$ に対する計算式は以下の通りです.  

$$
PE_{(pos, 2i)} = \sin\left(\frac{pos}{10000^{2i/d_{\text{model}}}}\right)
$$

$$
PE_{(pos, 2i+1)} = \cos\left(\frac{pos}{10000^{2i/d_{\text{model}}}}\right)
$$

> [!NOTE]
> **位置エンコーディング非存在時の代償**  
> 位置エンコーディングを追加しない場合, `Attention(Q, K, V)` の計算結果は入力系列の並び替えに対して共変（順番を入れ替えても出力も同じだけ入れ替わるのみ）となります. つまり「AがBを追う」と「BがAを追う」の区別が不可能になります.  

### 4.2. Rotary Position Embedding (RoPE)

現代のLLM (Llama, Mistral等) では, 絶対位置ではなく相対位置関係を直感的にモデル化する `RoPE (Rotary Position Embedding)` が主流です.  

2次元ベクトル $x = (x_1, x_2)^T$ に対する位置 $m$ の回転演算は, 回転行列 $R_{\Theta, m}^2$ を用いて表されます.  

$$
R_{\Theta, m}^2 x = \begin{pmatrix} \cos m\theta & -\sin m\theta \\ \sin m\theta & \cos m\theta \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix}
$$

内積計算時に相対位置 $m - n$ の影響のみが残る性質を極座標系で実現します.  

```mermaid
flowchart LR
    subgraph Token_m[Token Index m]
        Qm[Vector Q_m] --> RotM[Rotation Matrix R_m]
        RotM --> Qm_rot[Rotated Q_m]
    end

    subgraph Token_n[Token Index n]
        Kn[Vector K_n] --> RotN[Rotation Matrix R_n]
        RotN --> Kn_rot[Rotated K_n]
    end

    Qm_rot --> Dot((Inner Product))
    Kn_rot --> Dot
    Dot --> Rel[Function of Relative Distance: m - n]
```


## 5. Scaled Dot-Product Attentionの数理と計算グラフ

### 5.1. 定義式とスケーリング因子

Scaled Dot-Product Attentionの基本定義式は以下の通りです.  

$$
\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V
$$

ここで, $Q \in \mathbb{R}^{S \times d_k}, K \in \mathbb{R}^{S \times d_k}, V \in \mathbb{R}^{S \times d_k}$ です.  

> [!IMPORTANT]
> **スケーリング因子 $\sqrt{d_k}$ の数理的根拠**  
> $Q$ と $K$ の各成分が平均 $0$ , 分散 $1$ の独立同分布な確率変数に従うと仮定します.  
> 内積の成分 $q_i k_i$ の平均は $0$ , 分散は $1$ となります.  
> したがって, $d_k$ 個の和である内積 $q \cdot k = \sum_{i=1}^{d_k} q_i k_i$ の平均は $0$ , 分散は $d_k$ に拡大します.  
> $d_k$ が大きくなると内積の絶対値が非常に大きくなり, Softmax関数の入力領域が飽和領域に達します. これにより勾配が極めて小さくなり (勾配消失) 学習が停止します.  
> そこで, 分散を $1$ に正規化するために $\sqrt{d_k}$ で除算します.  

### 5.2. Attentionの計算パイプライン

```mermaid
flowchart TD
    Q[Query Tensor: S x d_k] --> MatMul1((MatMul: Q K^T))
    K[Key Tensor: S x d_k] --> MatMul1
    MatMul1 --> RawScore[Raw Attention Scores: S x S]
    RawScore --> Scale[Scale: / sqrt d_k]
    Scale --> ScaledScore[Scaled Scores: S x S]
    ScaledScore --> Mask{Masking Applied?}
    Mask -- Yes --> ApplyMask[Add -inf to Masked Pos]
    Mask -- No --> SoftmaxStep[Softmax Layer]
    ApplyMask --> SoftmaxStep
    SoftmaxStep --> AttnWeights[Attention Weights A: S x S]
    AttnWeights --> MatMul2((MatMul: A V))
    V[Value Tensor: S x d_k] --> MatMul2
    MatMul2 --> Output[Output Context Matrix: S x d_k]
```


## 6. Multi-Head Attention (MHA) とその派生 (MQA / GQA)

### 6.1. Multi-Head Attention (MHA) の数理

Multi-Head Attentionは, 表現空間を $h$ 個の異なる部分空間に分割して並列にAttentionを計算します.  

$$
\text{MHA}(Q, K, V) = \text{Concat}(\text{head}_1, \dots, \text{head}_h) W^O
$$

$$
\text{head}_i = \text{Attention}(Q W_i^Q, K W_i^K, V W_i^V)
$$

重み行列の次元は以下の通りです.  
- $W_i^Q \in \mathbb{R}^{d_{\text{model}} \times d_k}$  
- $W_i^K \in \mathbb{R}^{d_{\text{model}} \times d_k}$  
- $W_i^V \in \mathbb{R}^{d_{\text{model}} \times d_k}$  
- $W^O \in \mathbb{R}^{h d_k \times d_{\text{model}}}$  

### 6.2. MHA vs MQA vs GQA 構造比較

大規模言語モデルの自律的推論時において, KVキャッシュのメモリ帯域制約（Memory Bandwidth Bottleneck）が重大なボトルネックとなります. これに対処するため, キー・バリューのヘッド数を削減する手法が考案されました.  

```mermaid
flowchart TD
    subgraph MHA[Multi-Head Attention]
        Q1[Q Head 1..8] --> A1[Attn 1..8]
        K1[K Head 1..8] --> A1
        V1[V Head 1..8] --> A1
    end

    subgraph MQA[Multi-Query Attention]
        Q2[Q Head 1..8] --> A2[Attn 1..8]
        K2[K Head 1 Shared] --> A2
        V2[V Head 1 Shared] --> A2
    end

    subgraph GQA[Grouped-Query Attention]
        Q3[Q Head 1..8] --> A3[Attn 1..8]
        K3[K Head Group 1..2] --> A3
        V3[V Head Group 1..2] --> A3
    end
```

### 6.3. キャッシュ容量・性能比較表

ヘッド数 $h = 8$ , グループ数 $g = 2$ の設定における構成比較一覧です.  

| 手法 | Key / Value ヘッド数 | KVキャッシュサイズ比率 | 推論時メモリ帯域圧迫度 | 表現力の保持 |
|:---|:---|:---|:---|:---|
| **MHA (Multi-Head Attention)** | $h$ (例: 8) | $1.0$ (基準) | 甚大 (High) | 最高 (Baseline) |
| **MQA (Multi-Query Attention)** | $1$ | $1/h$ (例: 0.125) | 極小 (Low) | 低下リスクあり |
| **GQA (Grouped-Query Attention)** | $g$ (例: 2) | $g/h$ (例: 0.25) | 低〜中 (Moderate) | MHAと同等水準 |


## 7. Causal Masking (因果マスク)

### 7.1. 因果マスクの数理表現

言語モデル生成タスクでは, 時刻 $t$ のトークンが未来の時刻 $t+1, \dots, S$ の情報にアクセスすることを禁止しなければなりません. これを実現するのが因果マスク（Causal Mask / Upper Triangular Mask）です.  

マスク行列 $M \in \mathbb{R}^{S \times S}$ を以下のように定義します.  

$$
M_{i, j} = \begin{cases} 0 & (i \ge j) \\ -\infty & (i < j) \end{cases}
$$

Softmax適用前のスコア行列に加算処理を行います.  

$$
\text{Softmax}\left( \frac{Q K^T}{\sqrt{d_k}} + M \right)
$$

> [!WARNING]
> **学習時（Teacher Forcing）と推論時（KV Cache）の動作差**  
> 学習時は全系列 $S$ を一度に入力し, 上三角領域を $-\infty$ で潰す parallel masking を実行します. 一方で自動再帰推論時は, 過去の $K, V$ をキャッシュとして保持し, 新規1トークンの $Q$ （サイズ `[B, 1, d_k]`）のみを計算するため, 明示的な大きなマスク行列演算は不要となります.  


## 8. Feed-Forward Network (FFN) と活性化関数 (SwiGLU)

### 8.1. 伝統的FFN (GELU / ReLU)

Attention層の出力は, 各位置独立（Point-wise）に処理される全結合順伝播ネットワーク (FFN) に投入されます.  

$$
\text{FFN}(x) = \text{GELU}(x W_1 + b_1) W_2 + b_2
$$

隠れ層次元は一般に $d_{\text{ff}} = 4 d_{\text{model}}$ に拡張された後, 再び $d_{\text{model}}$ に縮小されます.  

### 8.2. 現代的FFN: SwiGLU (Swish-Gated Linear Unit)

近年表現力の高さからLlama等で標準化されているSwiGLU構成は, 2つの線形変換の要素積（Hadamard product）を取り入れます.  

$$
\text{SwiGLU}(x) = \left( \text{Swish}_{1}(x W) \otimes x V \right) W_2
$$

ここで $\text{Swish}_{\beta}(x) = x \cdot \sigma(\beta x)$ です. パラメータ数を伝統的FFNと同等に保持するため, 隠れ層次元 $d_{\text{ff}}$ は一般に $\frac{8}{3} d_{\text{model}}$ 程度に設定されます.  

```mermaid
flowchart LR
    X[Input Tensor: B x S x d_model] --> W_Gate[Linear W_gate: B x S x d_ff]
    X --> W_Up[Linear W_up: B x S x d_ff]
    W_Gate --> Swish[Swish Activation]
    Swish --> Hadam((Hadamard Product *))
    W_Up --> Hadam
    Hadam --> W_Down[Linear W_down: B x S x d_model]
    W_Down --> Out[Output Tensor: B x S x d_model]
```


## 9. Residual Connection & Normalization (LayerNorm vs RMSNorm / Pre-LN)

### 9.1. LayerNorm と RMSNorm の数理的相違

Transformerの深層化に伴う勾配消失・爆発を防ぐため正規化層が必須です.  

#### LayerNormの計算式

$$
\text{LN}(x) = \frac{x - \mu}{\sqrt{\sigma^2 + \epsilon}} \odot \gamma + \beta
$$

平均 $\mu = \frac{1}{d} \sum_{i=1}^{d} x_i$ , 分散 $\sigma^2 = \frac{1}{d} \sum_{i=1}^{d} (x_i - \mu)^2$  

#### RMSNorm (Root Mean Square Normalization) の計算式

平均再中心化（Mean Centering）を省略し, 二乗平均平方根のみで正規化する超軽量手法です. 計算コストを $10\% \sim 50\%$ 削減します.  

$$
\text{RMSNorm}(x) = \frac{x}{\text{RMS}(x)} \odot \gamma, \quad \text{where } \text{RMS}(x) = \sqrt{\frac{1}{d} \sum_{i=1}^{d} x_i^2 + \epsilon}
$$

### 9.2. Pre-LN と Post-LN の構造比較

```mermaid
flowchart TD
    subgraph Post_LN[Post-LN (Original Transformer)]
        X1[Input x] --> SubBlock1[Sub-Layer: Attn/FFN]
        X1 --> Add1((+))
        SubBlock1 --> Add1
        Add1 --> LN1[LayerNorm / RMSNorm]
        LN1 --> Out1[Output]
    end

    subgraph Pre_LN[Pre-LN (Modern Standard)]
        X2[Input x] --> LN2[LayerNorm / RMSNorm]
        LN2 --> SubBlock2[Sub-Layer: Attn/FFN]
        X2 --> Add2((+))
        SubBlock2 --> Add2
        Add2 --> Out2[Output]
    end
```

> [!TIP]
> **Pre-LNが学習の安定性をもたらす理由**  
> Post-LNではパラメータ更新時に層が深くなるにつれてアイデンティティパス（残差パス）上にも正規化が入るため, 勾配が各層を通過するたびにスケール変化を受け勾配爆発を起こしやすい傾向があります（学習初期に Warmup が必須）.  
> 対照的に Pre-LN では残差パス上には正規化が入らないダイレクトな加算パス $x_{l+1} = x_l + F_l(\text{Norm}(x_l))$ が確保されるため, アイデンティティマッピングにより勾配が直接初層まで届き, Warmupへの依存度が大幅に下がります.  


## 10. Attentionの逆伝播 (Backpropagation) と勾配流

### 10.1. 逆伝播の計算フロー

Attentionブロックの出力 $O = A V$ （ただし $A = \text{softmax}(P)$ , $P = \frac{QK^T}{\sqrt{d_k}}$）に対する損失 $L$ の逆伝播を導出します.  

```mermaid
flowchart BT
    dL_dO[dL / dO] --> dL_dV[dL / dV = A^T * dL/dO]
    dL_dO --> dL_dA[dL / dA = dL/dO * V^T]
    dL_dA --> dL_dP[dL / dP = Softmax_Backward dL/dA]
    dL_dP --> dL_dQ[dL / dQ = (dL/dP * K) / sqrt d_k]
    dL_dP --> dL_dK[dL / dK = (dL/dP)^T * Q / sqrt d_k]
```

### 10.2. 勾配の具体的数理導出

#### 1. Value行列に対する勾配 $\frac{\partial L}{\partial V}$

$$
O = A V \implies \frac{\partial L}{\partial V} = A^T \frac{\partial L}{\partial O}
$$

#### 2. Attention Weight行列に対する勾配 $\frac{\partial L}{\partial A}$

$$
\frac{\partial L}{\partial A} = \frac{\partial L}{\partial O} V^T
$$

#### 3. Softmax層の逆伝播 $\frac{\partial L}{\partial P}$

Softmaxの微分特性より, スコアテンソル $P$ に対する各成分の勾配 $d P_{i, j}$ は以下のように与えられます.  

$$
d P_{i, j} = A_{i, j} \left( d A_{i, j} - \sum_{k} d A_{i, k} A_{i, k} \right)
$$

行列形式では, $d P = A \circ \left( d A - \text{rowsum}(d A \circ A) E \right)$ と記述できます（ $\circ$ はアダマール積）.  

#### 4. QueryおよびKey行列に対する勾配 $\frac{\partial L}{\partial Q}, \frac{\partial L}{\partial K}$

$P = \frac{Q K^T}{\sqrt{d_k}}$ より, 連鎖律を適用して以下のようになります.  

$$
\frac{\partial L}{\partial Q} = \frac{1}{\sqrt{d_k}} \left( \frac{\partial L}{\partial P} \right) K
$$

$$
\frac{\partial L}{\partial K} = \frac{1}{\sqrt{d_k}} \left( \frac{\partial L}{\partial P} \right)^T Q
$$

この精密な行列微分計算が並列に実行されることで, 全体のパラメータ更新が可能となります.  


## 11. 結果

本備忘録により, Transformerの内部構造における主要な構成要素（Embedding, Attention, Normalization, FFN, Masking）のテンソル次元変化および数理的背景が一元的に整理されました.  


## 12. 補足

本構成は近年の標準的Decoder-only LLMアーキテクチャ（Llama 3, Mistral, Qwen等）に即した内容となっており, RoPEやSwiGLU, RMSNorm, GQAといった最適化要素の理解を網羅しています.  


## 13. 注意

- 三角関数による位置エンコーディングやRoPEの計算時, 精度の低い型（FP16等）を用いるとアンダーフローや精度劣化が生じるため, 位置インデックス計算はFP32で行うことが推奨されます.  
- マスク処理における $-\infty$ 代入は, 実際の実装上では `torch.finfo(dtype).min` （例: `-1e9` や `-65504` など）を使用するのが安全です.  


## 14. 参考

[Vaswani et al., Attention Is All You Need(2026/10/26閲覧)](https://arxiv.org/abs/1706.03762)  
[Su et al., RoFormer: Enhanced Transformer with Rotary Position Embedding(2026/10/26閲覧)](https://arxiv.org/abs/2104.09864)  
[Shazeer., GLU Variants Improve Transformer(2026/10/26閲覧)](https://arxiv.org/abs/2002.05202)  
[Ainslie et al., GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints(2026/10/26閲覧)](https://arxiv.org/abs/2305.13245)  
[Zhang and Sennrich., Root Mean Square Layer Normalization(2026/10/26閲覧)](https://arxiv.org/abs/1910.07467)
