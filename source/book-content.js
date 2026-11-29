window.INFRA_BOOK = {
  figures: {
    foundations: {
      number: "图 1.1",
      title: "一次模型执行，穿过五层系统",
      caption:
        "模型定义只是起点。性能问题要沿 Graph、Kernel、Instruction 与硬件资源向下追踪。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="AI Infra 五层执行栈">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">WORKLOAD</text>
            <text x="650" y="30" text-anchor="end">SYSTEM STACK</text>
          </g>
          <g transform="translate(30 58)">
            <rect class="fig-box fig-box-accent" x="0" y="0" width="660" height="42" />
            <text class="fig-label" x="18" y="27">01 / MODEL · 数学关系与参数量</text>
            <path class="fig-arrow" d="M330 43 L330 55" />
            <rect class="fig-box" x="45" y="56" width="570" height="42" />
            <text class="fig-label" x="63" y="83">02 / GRAPH · 算子、布局与依赖</text>
            <path class="fig-arrow" d="M330 99 L330 111" />
            <rect class="fig-box fig-box-blue" x="90" y="112" width="480" height="42" />
            <text class="fig-label" x="108" y="139">03 / KERNEL · GEMM、Attention、Reduce</text>
            <path class="fig-arrow" d="M330 155 L330 167" />
            <rect class="fig-box" x="135" y="168" width="390" height="42" />
            <text class="fig-label" x="153" y="195">04 / DEVICE · SM、Tensor Core、HBM</text>
            <path class="fig-arrow" d="M330 211 L330 223" />
            <rect class="fig-box fig-box-dark" x="180" y="224" width="300" height="42" />
            <text class="fig-label fig-label-light" x="198" y="251">05 / FABRIC · 节点与集群</text>
          </g>
        </svg>
      `,
    },
    gpu: {
      number: "图 2.1",
      title: "GPU 的并行执行与存储层级",
      caption:
        "线程以 warp 调度；数据越靠近计算单元越快、越小。Kernel 优化通常同时改变并行与数据复用。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="GPU 执行模型与存储层级">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">EXECUTION</text>
            <text x="690" y="30" text-anchor="end">MEMORY</text>
          </g>
          <g transform="translate(30 58)">
            <rect class="fig-box" x="0" y="0" width="355" height="205" />
            <text class="fig-small" x="16" y="25">GRID / BLOCKS</text>
            <g transform="translate(18 45)">
              <rect class="fig-mini" x="0" y="0" width="72" height="44" />
              <rect class="fig-mini" x="82" y="0" width="72" height="44" />
              <rect class="fig-mini" x="164" y="0" width="72" height="44" />
              <rect class="fig-mini fig-mini-accent" x="246" y="0" width="72" height="44" />
              <rect class="fig-mini" x="0" y="54" width="72" height="44" />
              <rect class="fig-mini" x="82" y="54" width="72" height="44" />
              <rect class="fig-mini fig-mini-blue" x="164" y="54" width="72" height="44" />
              <rect class="fig-mini" x="246" y="54" width="72" height="44" />
              <rect class="fig-mini" x="0" y="108" width="72" height="44" />
              <rect class="fig-mini" x="82" y="108" width="72" height="44" />
              <rect class="fig-mini" x="164" y="108" width="72" height="44" />
              <rect class="fig-mini" x="246" y="108" width="72" height="44" />
            </g>
            <text class="fig-small fig-muted" x="18" y="190">BLOCKS → WARPS → THREADS</text>

            <g transform="translate(390 0)">
              <rect class="fig-box fig-box-blue" x="120" y="0" width="175" height="30" />
              <text class="fig-small" x="137" y="20">REGISTERS</text>
              <rect class="fig-box fig-box-accent" x="85" y="44" width="210" height="34" />
              <text class="fig-small" x="102" y="66">SHARED / L1</text>
              <rect class="fig-box" x="50" y="92" width="245" height="38" />
              <text class="fig-small" x="67" y="116">L2 CACHE</text>
              <rect class="fig-box fig-box-dark" x="0" y="144" width="295" height="62" />
              <text class="fig-label fig-label-light" x="18" y="171">HBM · CAPACITY</text>
              <text class="fig-small fig-label-light" x="18" y="191">HIGH BANDWIDTH / HIGH LATENCY</text>
            </g>
          </g>
        </svg>
      `,
    },
    performance: {
      number: "图 3.1",
      title: "先判断受限类型，再选择优化手段",
      caption:
        "Roofline 给出数量级边界，profiler 提供实际证据。先从时间线找等待，再深入 kernel。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="Roofline 与性能剖析流程">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g transform="translate(30 40)">
            <text class="fig-mono fig-muted" x="0" y="0">01 / CLASSIFY</text>
            <path class="fig-axis" d="M20 230 L310 230 M20 230 L20 20" />
            <path class="fig-roof" d="M20 230 L150 92 L310 92" />
            <path class="fig-dash" d="M150 20 L150 230" />
            <circle class="fig-dot" cx="92" cy="157" r="7" />
            <text class="fig-small fig-accent" x="102" y="161">memory-bound</text>
            <text class="fig-small fig-muted" x="202" y="76">compute-bound</text>
            <text class="fig-small fig-muted" x="130" y="258">arithmetic intensity →</text>
          </g>
          <g transform="translate(390 53)">
            <text class="fig-mono fig-muted" x="0" y="0">02 / MEASURE</text>
            <rect class="fig-box" x="0" y="24" width="290" height="185" />
            <path class="fig-track" d="M18 58 H270 M18 86 H230 M18 114 H258 M18 142 H175 M18 170 H235" />
            <rect class="fig-kernel" x="18" y="50" width="98" height="8" />
            <rect class="fig-kernel fig-kernel-blue" x="120" y="78" width="54" height="8" />
            <rect class="fig-kernel fig-kernel-accent" x="178" y="106" width="92" height="8" />
            <rect class="fig-kernel" x="18" y="134" width="68" height="8" />
            <rect class="fig-kernel fig-kernel-blue" x="110" y="162" width="116" height="8" />
            <text class="fig-small fig-muted" x="18" y="195">GPU TIMELINE · KERNEL + GAPS</text>
          </g>
        </svg>
      `,
    },
    training: {
      number: "图 4.1",
      title: "同一批训练状态，可以被四种方式切开",
      caption:
        "数据并行复制模型；ZeRO / FSDP 分片状态；张量并行切单层；流水并行切层。通信频率决定放置位置。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="数据并行、ZeRO、张量并行和流水并行对比">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">PARALLELISM PLAYBOOK</text>
            <text x="690" y="30" text-anchor="end">FIG. 4.1</text>
          </g>
          <g transform="translate(30 58)">
            <rect class="fig-box" x="0" y="0" width="145" height="200" />
            <text class="fig-label" x="14" y="26">DP</text>
            <g transform="translate(14 44)">
              <rect class="fig-mini" x="0" y="0" width="114" height="38" />
              <rect class="fig-mini" x="0" y="46" width="114" height="38" />
              <rect class="fig-mini" x="0" y="92" width="114" height="38" />
            </g>
            <text class="fig-small fig-muted" x="14" y="183">完整模型 × N</text>

            <rect class="fig-box" x="165" y="0" width="145" height="200" />
            <text class="fig-label" x="179" y="26">ZeRO</text>
            <g>
              <rect class="fig-mini fig-mini-accent" x="179" y="44" width="35" height="90" />
              <rect class="fig-mini fig-mini-blue" x="219" y="44" width="35" height="90" />
              <rect class="fig-mini" x="259" y="44" width="35" height="90" />
            </g>
            <text class="fig-small fig-muted" x="179" y="183">state shards</text>

            <rect class="fig-box" x="330" y="0" width="145" height="200" />
            <text class="fig-label" x="344" y="26">TP</text>
            <rect class="fig-mini" x="344" y="48" width="116" height="34" />
            <path class="fig-arrow" d="M402 82 L402 97" />
            <rect class="fig-mini fig-mini-accent" x="344" y="100" width="56" height="48" />
            <rect class="fig-mini fig-mini-blue" x="404" y="100" width="56" height="48" />
            <text class="fig-small fig-muted" x="344" y="183">layer split</text>

            <rect class="fig-box" x="495" y="0" width="165" height="200" />
            <text class="fig-label" x="509" y="26">PP</text>
            <rect class="fig-mini fig-mini-accent" x="509" y="48" width="55" height="42" />
            <path class="fig-arrow" d="M564 69 L584 69" />
            <rect class="fig-mini fig-mini-blue" x="585" y="48" width="55" height="42" />
            <rect class="fig-mini" x="509" y="108" width="131" height="22" />
            <text class="fig-small fig-muted" x="509" y="183">stage pipeline</text>
          </g>
        </svg>
      `,
    },
    distributed: {
      number: "图 5.1",
      title: "集合通信把每张卡的局部状态变成全局结果",
      caption:
        "Ring all-reduce 将消息分块沿环传递。节点越多，消息越大，拓扑和同步点越可能主导时间。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="NCCL Ring AllReduce 示意">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">COLLECTIVE / RING</text>
            <text x="690" y="30" text-anchor="end">NCCL</text>
          </g>
          <g transform="translate(55 58)">
            <circle class="fig-ring" cx="160" cy="110" r="92" />
            <g class="fig-node">
              <rect x="132" y="2" width="56" height="42" />
              <text x="160" y="28">R0</text>
            </g>
            <g class="fig-node">
              <rect x="252" y="92" width="56" height="42" />
              <text x="280" y="118">R1</text>
            </g>
            <g class="fig-node">
              <rect x="132" y="178" width="56" height="42" />
              <text x="160" y="204">R2</text>
            </g>
            <g class="fig-node">
              <rect x="12" y="92" width="56" height="42" />
              <text x="40" y="118">R3</text>
            </g>
            <path class="fig-arrow-loop" d="M190 29 Q270 49 282 88" />
            <path class="fig-arrow-loop" d="M280 138 Q251 196 192 198" />
            <path class="fig-arrow-loop" d="M128 198 Q55 174 42 138" />
            <path class="fig-arrow-loop" d="M40 88 Q63 31 128 26" />

            <g transform="translate(360 12)">
              <text class="fig-label" x="0" y="0">每个 rank 贡献一块梯度</text>
              <rect class="fig-mini" x="0" y="22" width="80" height="25" />
              <rect class="fig-mini fig-mini-accent" x="86" y="22" width="80" height="25" />
              <rect class="fig-mini fig-mini-blue" x="172" y="22" width="80" height="25" />
              <path class="fig-arrow" d="M130 66 L130 92" />
              <rect class="fig-box fig-box-dark" x="0" y="96" width="252" height="78" />
              <text class="fig-label fig-label-light" x="18" y="124">AllReduce</text>
              <text class="fig-small fig-label-light" x="18" y="148">≈ 2(N−1)/N · message bytes</text>
              <text class="fig-small fig-muted" x="0" y="198">先减小消息与次数，再比较带宽。</text>
            </g>
          </g>
        </svg>
      `,
    },
    inference: {
      number: "图 6.1",
      title: "Prefill 与 Decode 共用模型，却受不同资源约束",
      caption:
        "Prefill 并行处理 prompt，接近大矩阵计算；Decode 每步只生成一个 token，持续读取权重与 KV cache。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="Prefill 与 Decode 两阶段时间线">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">REQUEST LIFECYCLE</text>
            <text x="690" y="30" text-anchor="end">vLLM / SGLang</text>
          </g>
          <g transform="translate(30 62)">
            <text class="fig-label" x="0" y="0">PREFILL</text>
            <rect class="fig-box fig-box-accent" x="0" y="20" width="245" height="56" />
            <text class="fig-small" x="16" y="53">PROMPT TOKENS · MATRIX COMPUTE</text>
            <path class="fig-arrow" d="M245 48 H270" />
            <rect class="fig-box fig-box-dark" x="270" y="20" width="72" height="56" />
            <text class="fig-label fig-label-light" x="287" y="54">TTFT</text>
            <text class="fig-small fig-muted" x="0" y="102">输入越长，首 token 排队与计算越明显。</text>

            <text class="fig-label" x="0" y="151">DECODE</text>
            <path class="fig-axis-line" d="M0 180 H620" />
            <g class="fig-token">
              <rect x="0" y="162" width="38" height="36" />
              <rect x="70" y="162" width="38" height="36" />
              <rect x="140" y="162" width="38" height="36" />
              <rect x="210" y="162" width="38" height="36" />
              <rect x="280" y="162" width="38" height="36" />
              <rect x="350" y="162" width="38" height="36" />
              <rect x="420" y="162" width="38" height="36" />
              <rect x="490" y="162" width="38" height="36" />
            </g>
            <g class="fig-mono fig-muted">
              <text x="9" y="186">T1</text><text x="79" y="186">T2</text>
              <text x="149" y="186">T3</text><text x="219" y="186">T4</text>
              <text x="289" y="186">T5</text><text x="359" y="186">T6</text>
              <text x="429" y="186">T7</text><text x="499" y="186">T8</text>
            </g>
            <path class="fig-measure" d="M70 218 H108" />
            <text class="fig-small fig-accent" x="82" y="240">TPOT</text>
            <text class="fig-small fig-muted" x="260" y="240">持续读取 WEIGHTS + KV CACHE →</text>
          </g>
        </svg>
      `,
    },
    production: {
      number: "图 7.1",
      title: "模型引擎之外，还隔着一条生产服务链",
      caption:
        "请求从网关进入，经过排队、调度、prefill 与 decode，再由遥测反馈容量和成本。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="生产推理服务链路">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">SERVING CONTROL PLANE</text>
            <text x="690" y="30" text-anchor="end">OPERATIONS</text>
          </g>
          <g transform="translate(30 72)">
            <rect class="fig-box" x="0" y="0" width="113" height="70" />
            <text class="fig-label" x="15" y="29">GATEWAY</text>
            <text class="fig-small fig-muted" x="15" y="51">auth · route</text>
            <path class="fig-arrow" d="M113 35 H139" />
            <rect class="fig-box fig-box-blue" x="139" y="0" width="113" height="70" />
            <text class="fig-label" x="154" y="29">QUEUE</text>
            <text class="fig-small fig-muted" x="154" y="51">SLO · priority</text>
            <path class="fig-arrow" d="M252 35 H278" />
            <rect class="fig-box fig-box-accent" x="278" y="0" width="135" height="70" />
            <text class="fig-label" x="293" y="29">SCHEDULER</text>
            <text class="fig-small fig-muted" x="293" y="51">batch · cache</text>
            <path class="fig-arrow" d="M413 35 H439" />
            <rect class="fig-box fig-box-dark" x="439" y="0" width="191" height="70" />
            <text class="fig-label fig-label-light" x="454" y="29">GPU ENGINE</text>
            <text class="fig-small fig-label-light" x="454" y="51">prefill · decode</text>

            <path class="fig-feedback" d="M534 70 V138 H56 V70" />
            <path class="fig-feedback-arrow" d="M56 82 L51 92 L61 92 Z" />
            <rect class="fig-box" x="139" y="104" width="316" height="70" />
            <text class="fig-label" x="154" y="133">OBSERVABILITY</text>
            <text class="fig-small fig-muted" x="154" y="155">TTFT · TPOT · queue · KV · cost</text>
            <text class="fig-small fig-muted" x="471" y="147">反馈 → 扩缩容</text>
          </g>
        </svg>
      `,
    },
    capstone: {
      number: "图 8.1",
      title: "生产集群是计算、网络、存储与运营的联合系统",
      caption:
        "最终交付不只是一次模型推理，而是一套可复现、可观测、可估算成本并能够从故障中恢复的系统。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="AI 生产集群分层结构">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">PRODUCTION SYSTEM</text>
            <text x="690" y="30" text-anchor="end">CAPSTONE</text>
          </g>
          <g transform="translate(30 58)">
            <rect class="fig-box fig-box-dark" x="0" y="0" width="660" height="42" />
            <text class="fig-label fig-label-light" x="18" y="27">WORKLOAD · TRAINING / INFERENCE / POST-TRAINING</text>
            <rect class="fig-box fig-box-accent" x="32" y="58" width="194" height="96" />
            <text class="fig-label" x="49" y="86">GPU POOL</text>
            <text class="fig-small fig-muted" x="49" y="110">capacity · topology</text>
            <text class="fig-small fig-muted" x="49" y="130">scheduler · health</text>
            <rect class="fig-box fig-box-blue" x="233" y="58" width="194" height="96" />
            <text class="fig-label" x="250" y="86">NETWORK</text>
            <text class="fig-small fig-muted" x="250" y="110">NVLink · RDMA</text>
            <text class="fig-small fig-muted" x="250" y="130">collectives</text>
            <rect class="fig-box" x="434" y="58" width="194" height="96" />
            <text class="fig-label" x="451" y="86">STORAGE</text>
            <text class="fig-small fig-muted" x="451" y="110">dataset · checkpoint</text>
            <text class="fig-small fig-muted" x="451" y="130">cache · durability</text>
            <rect class="fig-box" x="32" y="172" width="596" height="50" />
            <text class="fig-label" x="49" y="202">RELIABILITY · OBSERVABILITY · SECURITY · COST</text>
            <path class="fig-arrow" d="M129 142 L129 165 M330 142 L330 165 M531 142 L531 165" />
          </g>
        </svg>
      `,
    },
  },

  lessonFigures: {
    "gpu/reduction-softmax": {
      number: "图 2.2",
      title: "规约树与 Online Softmax 的增量合并",
      caption:
        "规约先把并行结果逐层合并；Online Softmax 再在每处理一个块时更新局部最大值与归一化因子。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="并行规约树与 Online Softmax 增量合并">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">REDUCE / TREE</text>
            <text x="690" y="30" text-anchor="end">SOFTMAX / ONLINE</text>
          </g>
          <g transform="translate(30 62)">
            <g class="fig-token">
              <rect x="0" y="0" width="42" height="34" /><rect x="52" y="0" width="42" height="34" />
              <rect x="104" y="0" width="42" height="34" /><rect x="156" y="0" width="42" height="34" />
              <rect x="208" y="0" width="42" height="34" /><rect x="260" y="0" width="42" height="34" />
              <rect x="312" y="0" width="42" height="34" /><rect x="364" y="0" width="42" height="34" />
            </g>
            <path class="fig-arrow" d="M21 40 L55 73 M73 40 L65 73 M125 40 L126 73 M177 40 L136 73 M229 40 L234 73 M281 40 L244 73 M333 40 L296 73 M385 40 L306 73" />
            <rect class="fig-mini fig-mini-accent" x="34" y="76" width="116" height="34" />
            <rect class="fig-mini fig-mini-blue" x="216" y="76" width="116" height="34" />
            <text class="fig-small" x="53" y="98">warp reduce</text>
            <text class="fig-small" x="234" y="98">warp reduce</text>
            <path class="fig-arrow" d="M92 114 L144 146 M274 114 L194 146" />
            <rect class="fig-box fig-box-dark" x="110" y="148" width="170" height="42" />
            <text class="fig-label fig-label-light" x="137" y="175">BLOCK RESULT</text>

            <g transform="translate(340 18)">
              <rect class="fig-box" x="0" y="0" width="290" height="58" />
              <text class="fig-label" x="16" y="25">CHUNK 1</text>
              <text class="fig-small fig-muted" x="16" y="45">m₁, d₁</text>
              <path class="fig-arrow" d="M145 58 L145 76" />
              <rect class="fig-box fig-box-blue" x="0" y="78" width="290" height="58" />
              <text class="fig-label" x="16" y="103">CHUNK 2</text>
              <text class="fig-small fig-muted" x="16" y="123">m₂, d₂</text>
              <path class="fig-arrow" d="M145 136 L145 154" />
              <rect class="fig-box fig-box-dark" x="0" y="156" width="290" height="54" />
              <text class="fig-label fig-label-light" x="16" y="180">MERGE (m, d)</text>
              <text class="fig-small fig-label-light" x="16" y="198">d′ = d₁e^(m₁−m′) + d₂e^(m₂−m′)</text>
            </g>
          </g>
        </svg>
      `,
    },
    "training/mixed-precision": {
      number: "图 4.2",
      title: "低精度计算、FP32 状态与激活重计算",
      caption:
        "混合精度主要降低计算与存储字节；activation checkpointing 则删除部分前向激活，在反向时重新生成。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="混合精度训练状态与激活重计算">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">MEMORY STATE</text>
            <text x="690" y="30" text-anchor="end">RECOMPUTE</text>
          </g>
          <g transform="translate(30 58)">
            <rect class="fig-box" x="0" y="0" width="300" height="210" />
            <text class="fig-small" x="16" y="23">TRAINING STATE</text>
            <rect class="fig-mini fig-mini-blue" x="16" y="42" width="260" height="22" />
            <text class="fig-small" x="24" y="58">BF16 PARAMS</text>
            <rect class="fig-mini" x="16" y="72" width="260" height="22" />
            <text class="fig-small" x="24" y="88">BF16 GRADS</text>
            <rect class="fig-mini fig-mini-accent" x="16" y="102" width="260" height="22" />
            <text class="fig-small" x="24" y="118">FP32 MASTER + ADAM</text>
            <path class="fig-dash" d="M16 138 H276" />
            <text class="fig-small fig-muted" x="16" y="160">optimizer state 往往大于权重</text>
            <text class="fig-small fig-muted" x="16" y="182">低精度 ≠ 所有状态都用低精度</text>

            <g transform="translate(342 0)">
              <text class="fig-small" x="0" y="23">ACTIVATION CHECKPOINTING</text>
              <path class="fig-axis-line" d="M0 68 H318" />
              <rect class="fig-mini" x="0" y="44" width="72" height="24" />
              <rect class="fig-mini" x="82" y="44" width="72" height="24" />
              <rect class="fig-mini" x="164" y="44" width="72" height="24" />
              <rect class="fig-mini" x="246" y="44" width="72" height="24" />
              <rect class="fig-mini fig-mini-blue" x="0" y="80" width="44" height="22" />
              <rect class="fig-mini" x="52" y="80" width="44" height="22" />
              <rect class="fig-mini fig-mini-blue" x="104" y="80" width="44" height="22" />
              <rect class="fig-mini" x="156" y="80" width="44" height="22" />
              <rect class="fig-mini fig-mini-blue" x="208" y="80" width="44" height="22" />
              <rect class="fig-mini" x="260" y="80" width="44" height="22" />
              <text class="fig-small fig-muted" x="0" y="126">saved</text>
              <rect class="fig-mini fig-mini-accent" x="62" y="138" width="70" height="32" />
              <path class="fig-arrow" d="M230 112 Q200 160 132 154" />
              <text class="fig-small fig-accent" x="154" y="188">recompute</text>
              <text class="fig-small fig-muted" x="0" y="211">↔ 显存下降，反向计算增加</text>
            </g>
          </g>
        </svg>
      `,
    },
    "distributed/sequence-context-parallel": {
      number: "图 5.2",
      title: "SP 切激活，CP 切 Attention",
      caption:
        "序列并行沿 token 切非 Attention 区域；上下文并行进一步把 Q / K / V 的 Attention 工作分散到多个 rank。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="序列并行与上下文并行对比">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">SEQUENCE PARALLEL / SP</text>
            <text x="690" y="30" text-anchor="end">CONTEXT PARALLEL / CP</text>
          </g>
          <g transform="translate(30 64)">
            <rect class="fig-box" x="0" y="0" width="300" height="200" />
            <text class="fig-small" x="16" y="24">TOKENS</text>
            <g class="fig-token">
              <rect x="16" y="42" width="60" height="28" /><rect x="84" y="42" width="60" height="28" />
              <rect x="152" y="42" width="60" height="28" /><rect x="220" y="42" width="60" height="28" />
            </g>
            <path class="fig-arrow" d="M46 70 L46 105 M114 70 L114 105 M182 70 L182 105 M250 70 L250 105" />
            <rect class="fig-mini fig-mini-blue" x="16" y="108" width="60" height="50" />
            <rect class="fig-mini" x="84" y="108" width="60" height="50" />
            <rect class="fig-mini fig-mini-blue" x="152" y="108" width="60" height="50" />
            <rect class="fig-mini" x="220" y="108" width="60" height="50" />
            <text class="fig-small fig-muted" x="16" y="181">non-Attention activations</text>

            <g transform="translate(340 0)">
              <rect class="fig-box" x="0" y="0" width="290" height="200" />
              <circle class="fig-ring" cx="145" cy="100" r="69" />
              <rect class="fig-mini fig-mini-accent" x="122" y="8" width="46" height="30" />
              <rect class="fig-mini fig-mini-blue" x="232" y="77" width="46" height="30" />
              <rect class="fig-mini fig-mini-accent" x="122" y="162" width="46" height="30" />
              <rect class="fig-mini fig-mini-blue" x="12" y="77" width="46" height="30" />
              <text class="fig-small" x="130" y="28">Q0</text>
              <text class="fig-small" x="240" y="97">Q1</text>
              <text class="fig-small" x="130" y="182">Q2</text>
              <text class="fig-small" x="20" y="97">Q3</text>
              <path class="fig-arrow-loop" d="M174 28 Q235 41 238 72" />
              <path class="fig-arrow-loop" d="M231 111 Q211 162 175 173" />
              <path class="fig-arrow-loop" d="M115 174 Q60 159 48 113" />
              <path class="fig-arrow-loop" d="M49 72 Q55 33 116 25" />
              <text class="fig-small fig-muted" x="70" y="104">K/V rotate</text>
            </g>
          </g>
        </svg>
      `,
    },
    "distributed/moe-parallel": {
      number: "图 5.3",
      title: "MoE 的 Token Dispatch / Combine",
      caption:
        "Router 为 token 选择 Top-K 专家；All-to-All 把 token 发到专家所在设备，计算后再回到原 rank。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="MoE 专家并行与 All-to-All 通信">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">TOKEN ROUTING</text>
            <text x="690" y="30" text-anchor="end">EXPERT PARALLEL / EP</text>
          </g>
          <g transform="translate(30 62)">
            <g class="fig-token">
              <rect x="8" y="20" width="42" height="32" /><rect x="8" y="70" width="42" height="32" />
              <rect x="8" y="120" width="42" height="32" /><rect x="8" y="170" width="42" height="32" />
            </g>
            <path class="fig-arrow" d="M50 36 L108 94 M50 86 L108 100 M50 136 L108 118 M50 186 L108 132" />
            <rect class="fig-box fig-box-accent" x="108" y="70" width="98" height="78" />
            <text class="fig-label" x="125" y="101">ROUTER</text>
            <text class="fig-small fig-muted" x="125" y="123">top-k = 2</text>
            <path class="fig-arrow" d="M206 88 L274 62 M206 130 L274 150" />
            <rect class="fig-box fig-box-blue" x="274" y="28" width="146" height="88" />
            <text class="fig-label" x="291" y="56">DEVICE 0</text>
            <rect class="fig-mini fig-mini-blue" x="291" y="70" width="52" height="28" />
            <rect class="fig-mini fig-mini-blue" x="352" y="70" width="52" height="28" />
            <text class="fig-small" x="305" y="89">E0</text><text class="fig-small" x="366" y="89">E1</text>
            <rect class="fig-box" x="274" y="126" width="146" height="88" />
            <text class="fig-label" x="291" y="154">DEVICE 1</text>
            <rect class="fig-mini fig-mini-accent" x="291" y="168" width="52" height="28" />
            <rect class="fig-mini fig-mini-accent" x="352" y="168" width="52" height="28" />
            <text class="fig-small" x="305" y="187">E2</text><text class="fig-small" x="366" y="187">E3</text>
            <path class="fig-arrow" d="M420 72 L486 108 M420 170 L486 132" />
            <rect class="fig-box fig-box-dark" x="486" y="72" width="138" height="76" />
            <text class="fig-label fig-label-light" x="503" y="103">COMBINE</text>
            <text class="fig-small fig-label-light" x="503" y="125">sum top-k outputs</text>
            <text class="fig-small fig-accent" x="300" y="244">All-to-All is the critical path</text>
          </g>
        </svg>
      `,
    },
    "inference/paged-attention": {
      number: "图 6.2",
      title: "逻辑 KV Block 到物理 Block 的映射",
      caption:
        "请求看到连续逻辑块；Block Table 把每一块映射到任意物理块，从而消除按最大长度预留造成的碎片。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="PagedAttention Block Table 映射">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">LOGICAL BLOCKS</text>
            <text x="330" y="30">BLOCK TABLE</text>
            <text x="530" y="30">PHYSICAL KV POOL</text>
          </g>
          <g transform="translate(30 58)">
            <rect class="fig-mini fig-mini-accent" x="0" y="20" width="92" height="42" />
            <rect class="fig-mini fig-mini-blue" x="0" y="72" width="92" height="42" />
            <rect class="fig-mini" x="0" y="124" width="92" height="42" />
            <rect class="fig-mini fig-mini-accent" x="0" y="176" width="92" height="42" />
            <text class="fig-small" x="21" y="46">LOG 0</text><text class="fig-small" x="21" y="98">LOG 1</text>
            <text class="fig-small" x="21" y="150">LOG 2</text><text class="fig-small" x="21" y="202">LOG 3</text>
            <path class="fig-arrow" d="M92 41 H160 M92 93 H160 M92 145 H160 M92 197 H160" />
            <rect class="fig-box" x="160" y="12" width="118" height="214" />
            <text class="fig-small" x="184" y="38">BLOCK TABLE</text>
            <text class="fig-label" x="205" y="78">7</text>
            <text class="fig-label" x="205" y="130">2</text>
            <text class="fig-label" x="205" y="182">9</text>
            <text class="fig-label" x="202" y="216">1</text>
            <path class="fig-arrow" d="M278 41 H390 M278 93 H390 M278 145 H390 M278 197 H390" />
            <g transform="translate(390 0)">
              <g class="fig-token">
                <rect x="0" y="0" width="54" height="38" /><rect x="62" y="0" width="54" height="38" />
                <rect x="124" y="0" width="54" height="38" /><rect x="186" y="0" width="54" height="38" />
                <rect x="0" y="46" width="54" height="38" /><rect x="62" y="46" width="54" height="38" />
                <rect x="124" y="46" width="54" height="38" /><rect x="186" y="46" width="54" height="38" />
                <rect x="0" y="92" width="54" height="38" /><rect x="62" y="92" width="54" height="38" />
                <rect x="124" y="92" width="54" height="38" /><rect x="186" y="92" width="54" height="38" />
                <rect x="0" y="138" width="54" height="38" /><rect x="62" y="138" width="54" height="38" />
                <rect x="124" y="138" width="54" height="38" /><rect x="186" y="138" width="54" height="38" />
              </g>
              <text class="fig-small fig-accent" x="29" y="21">7</text>
              <text class="fig-small fig-accent" x="90" y="21">2</text>
              <text class="fig-small fig-accent" x="152" y="21">9</text>
              <text class="fig-small fig-accent" x="214" y="21">1</text>
              <text class="fig-small fig-muted" x="0" y="205">固定大小 / 按需分配 / 可共享</text>
            </g>
          </g>
        </svg>
      `,
    },
    "inference/pd-disaggregation": {
      number: "图 6.3",
      title: "Prefill 与 Decode 独立扩容，再迁移 KV",
      caption:
        "两个阶段拥有独立资源池与并行策略；请求在 Prefill 完成后通过 connector 把 KV 状态交给 Decode。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="Prefill 与 Decode 解耦架构">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">PD DISAGGREGATION</text>
            <text x="690" y="30" text-anchor="end">GOODPUT / SLO</text>
          </g>
          <g transform="translate(30 64)">
            <rect class="fig-box" x="0" y="28" width="120" height="70" />
            <text class="fig-label" x="18" y="57">ROUTER</text>
            <text class="fig-small fig-muted" x="18" y="79">queue · SLO</text>
            <path class="fig-arrow" d="M120 63 H164" />
            <rect class="fig-box fig-box-accent" x="164" y="18" width="188" height="112" />
            <text class="fig-label" x="183" y="48">PREFILL POOL</text>
            <text class="fig-small fig-muted" x="183" y="72">compute-heavy</text>
            <text class="fig-small fig-muted" x="183" y="94">TTFT · long prompt</text>
            <path class="fig-arrow" d="M352 74 H454" />
            <text class="fig-small fig-accent" x="370" y="60">KV transfer</text>
            <rect class="fig-box fig-box-blue" x="454" y="18" width="176" height="112" />
            <text class="fig-label" x="473" y="48">DECODE POOL</text>
            <text class="fig-small fig-muted" x="473" y="72">bandwidth-heavy</text>
            <text class="fig-small fig-muted" x="473" y="94">TPOT · stable output</text>
            <path class="fig-feedback" d="M542 130 V190 H60 V98" />
            <path class="fig-feedback-arrow" d="M60 109 L55 99 L65 99 Z" />
            <rect class="fig-box" x="160" y="164" width="414" height="54" />
            <text class="fig-label" x="178" y="188">SCHEDULER · 配比 / 路由 / 抢占</text>
            <text class="fig-small fig-muted" x="178" y="206">最大化满足 TTFT + TPOT 的 Goodput</text>
          </g>
        </svg>
      `,
    },
    "inference/edge-inference": {
      number: "图 6.4",
      title: "从模型导出到端侧异构运行",
      caption:
        "端侧链路受模型格式、算子覆盖、后端委托、功耗和真实设备性能共同约束，不能用桌面 GPU 结果直接替代。",
      svg: `
        <svg viewBox="0 0 720 310" role="img" aria-label="端侧模型导出与运行时链">
          <rect class="fig-paper" x="0" y="0" width="720" height="310" />
          <g class="fig-mono fig-muted">
            <text x="30" y="30">ON-DEVICE PIPELINE</text>
            <text x="690" y="30" text-anchor="end">CONSTRAINTS</text>
          </g>
          <g transform="translate(30 62)">
            <rect class="fig-box" x="0" y="42" width="128" height="78" />
            <text class="fig-label" x="18" y="71">MODEL</text>
            <text class="fig-small fig-muted" x="18" y="94">weights · ops</text>
            <path class="fig-arrow" d="M128 81 H164" />
            <rect class="fig-box fig-box-accent" x="164" y="42" width="128" height="78" />
            <text class="fig-label" x="182" y="71">EXPORT</text>
            <text class="fig-small fig-muted" x="182" y="94">quantize · lower</text>
            <path class="fig-arrow" d="M292 81 H328" />
            <rect class="fig-box fig-box-blue" x="328" y="42" width="128" height="78" />
            <text class="fig-label" x="346" y="71">RUNTIME</text>
            <text class="fig-small fig-muted" x="346" y="94">delegate · plan</text>
            <path class="fig-arrow" d="M456 81 H492" />
            <rect class="fig-box fig-box-dark" x="492" y="18" width="148" height="126" />
            <text class="fig-label fig-label-light" x="510" y="48">DEVICE</text>
            <text class="fig-small fig-label-light" x="510" y="70">CPU · GPU · NPU</text>
            <text class="fig-small fig-label-light" x="510" y="92">DSP · MCU</text>
            <text class="fig-small fig-label-light" x="510" y="114">memory · power</text>
            <g class="fig-mono fig-muted">
              <text x="0" y="184">01 MEMORY</text>
              <text x="120" y="184">02 POWER / THERMAL</text>
              <text x="300" y="184">03 OP COVERAGE</text>
              <text x="460" y="184">04 OS / APP LIFECYCLE</text>
            </g>
            <path class="fig-dash" d="M0 202 H640" />
            <text class="fig-small fig-muted" x="0" y="228">Measure cold start, first token, steady decode, peak memory and throttling on the target device.</text>
          </g>
        </svg>
      `,
    },
  },

  codeLenses: {
    "gpu/cuda-execution": {
      repo: "triton-lang/triton",
      path: "python/tutorials/",
      label: "Triton 官方教程",
      language: "python",
      title: "把“一个 block 处理一段数据”写成可运行 kernel",
      code: `@triton.jit
def copy_kernel(x_ptr, y_ptr, n_elements, BLOCK: tl.constexpr):
    offsets = tl.program_id(0) * BLOCK + tl.arange(0, BLOCK)
    mask = offsets < n_elements
    values = tl.load(x_ptr + offsets, mask=mask)
    tl.store(y_ptr + offsets, values, mask=mask)

# 每个 program 对应一个 block；BLOCK 内线程并行。`,
      note:
        "这是为了说明 grid / block / mask 关系而写的简化示例。完整向量加法与自动调优见 Triton 官方 tutorials。",
    },
    "gpu/roofline": {
      repo: "pytorch/pytorch",
      path: "torch/profiler/",
      label: "PyTorch Profiler",
      language: "python",
      title: "把 Roofline 判断变成一次可复现测量",
      code: `from torch.profiler import profile, ProfilerActivity

with profile(activities=[ProfilerActivity.CPU, ProfilerActivity.CUDA]) as p:
    for _ in range(5):
        y = model(x)

print(p.key_averages().table(sort_by="cuda_time_total", row_limit=10))`,
      note:
        "先找耗时最大的 kernel，再结合输入形状估算 FLOPs 与字节数。这里的代码是测量模板，不是项目源码片段。",
    },
    "gpu/reduction-softmax": {
      repo: "triton-lang/triton",
      path: "python/tutorials/06-fused-attention.py",
      label: "Triton Fused Attention Tutorial",
      language: "python",
      title: "把 online softmax 的统计量保存在寄存器里",
      code: `# 简化后的分块 Attention 内循环
for start_n in range(0, seqlen, BLOCK_N):
    k = tl.load(K_block(start_n))
    qk = tl.dot(q, k)
    m_new = tl.maximum(m_i, tl.max(qk, 1))
    alpha = tl.exp2(m_i - m_new)
    p = tl.exp2(qk - m_new[:, None])
    l_i = l_i * alpha + tl.sum(p, 1)
    acc = acc * alpha[:, None] + tl.dot(p, v)
    m_i = m_new`,
      note:
        "变量名与实现会随 Triton 版本更新。核心是每轮用新的局部最大值修正旧分母和累加器，不必物化完整 N×N 矩阵。",
    },
    "performance/flash-attention": {
      repo: "Dao-AILab/flash-attention",
      path: "README.md · Usage",
      label: "FlashAttention 官方用法",
      language: "python",
      title: "接口很轻，真正的变化发生在数据流里",
      code: `from flash_attn import flash_attn_func

# q, k, v: [batch, seqlen, nheads, headdim]
out = flash_attn_func(q, k, v, causal=True)
assert out.shape == q.shape`,
      note:
        "官方 README 当前同时介绍 FlashAttention-2/3/4。阅读时先确认目标 GPU 架构、精度和安装路径。",
    },
    "performance/compilation": {
      repo: "pytorch/pytorch",
      path: "torch/_dynamo/ · torch/_inductor/",
      label: "PyTorch Compile",
      language: "python",
      title: "先建立 eager 基线，再比较图编译收益",
      code: `model = torch.compile(
    model,
    mode="max-autotune",
    fullgraph=False,
)

# warmup 计入编译，不应混入稳定态吞吐
for _ in range(3):
    loss = model(batch).mean()
    loss.backward()`,
      note:
        "真实项目还需要记录 shape、guard、fallback、编译时间和缓存命中。只比较 steady-state tokens/s 会漏掉工程成本。",
    },
    "training/ddp": {
      repo: "pytorch/pytorch",
      path: "torch/nn/parallel/distributed.py",
      label: "PyTorch DDP",
      language: "python",
      title: "DDP 的接口简单，梯度同步才是主角",
      code: `model = DistributedDataParallel(
    model,
    device_ids=[local_rank],
    bucket_cap_mb=25,
)

loss = model(batch).mean()
loss.backward()   # 反向期间触发梯度 bucket 通信
optimizer.step()`,
      note:
        "bucket_cap_mb 会影响消息大小、显存峰值与通信重叠。先在 profiler 中确认 bucket 通信是否与反向重叠。",
    },
    "training/mixed-precision": {
      repo: "pytorch/pytorch",
      path: "torch/amp/",
      label: "PyTorch AMP",
      language: "python",
      title: "低精度计算与高精度状态可以同时存在",
      code: `scaler = torch.amp.GradScaler("cuda")

with torch.autocast(device_type="cuda", dtype=torch.bfloat16):
    logits = model(inputs)
    loss = criterion(logits, targets)

scaler.scale(loss).backward()
scaler.step(optimizer)
scaler.update()`,
      note:
        "BF16 通常不需要 GradScaler，FP16 往往需要；是否开启、使用哪种 dtype 要由硬件与数值稳定性决定。",
    },
    "training/zero-fsdp": {
      repo: "pytorch/pytorch",
      path: "torch/distributed/fsdp/",
      label: "PyTorch FSDP",
      language: "python",
      title: "参数分片后，计算前必须先准备局部参数",
      code: `model = FSDP(
    model,
    sharding_strategy=ShardingStrategy.FULL_SHARD,
    auto_wrap_policy=transformer_auto_wrap_policy,
    device_id=torch.cuda.current_device(),
)

# 前向 / 反向由 FSDP 管理 all-gather
# 与 reduce-scatter 的执行时机`,
      note:
        "分片不是免费显存：参数 gather、梯度和优化器状态通信都会进入关键路径。先用实验台估算 state bytes。",
    },
    "distributed/collectives": {
      repo: "NVIDIA/nccl",
      path: "README.md · NCCL",
      label: "NCCL README",
      language: "c",
      title: "集合通信 API 很短，拓扑与消息大小决定性能",
      code: `ncclAllReduce(
    sendbuff, recvbuff, count,
    ncclFloat, ncclSum,
    comm, stream
);

// 基准测试通常从 nccl-tests 开始：
// ./build/all_reduce_perf -b 8 -e 256M -f 2 -g 8`,
      note:
        "NCCL README 将 all-reduce、all-gather、reduce-scatter 和 send/recv 明确列为标准集合通信原语。",
    },
    "distributed/sequence-context-parallel": {
      repo: "NVIDIA/Megatron-LM",
      path: "megatron/core/context_parallel/",
      label: "Megatron Core · Context Parallel",
      language: "python",
      title: "长序列并行同时改变 Attention 的切分与通信",
      code: `# 并行配置通常通过参数组合表达
tensor_model_parallel_size = 4
context_parallel_size = 2

assert world_size == (
    tensor_model_parallel_size
    * context_parallel_size
    * data_parallel_size
)`,
      note:
        "这是配置关系示意，不是 Megatron 可直接运行的源码。SP 与 CP 解决不同激活区域，命名和实现需以当前文档为准。",
    },
    "distributed/moe-parallel": {
      repo: "NVIDIA/Megatron-LM",
      path: "megatron/core/transformer/moe/",
      label: "Megatron Core · MoE",
      language: "python",
      title: "MoE 的并行问题首先是 token 路由问题",
      code: `# 概念流程，不是项目源码
expert_ids = router_topk(hidden_states, k=2)
dispatched = all_to_all(hidden_states, expert_ids)
expert_out = experts[expert_ids](dispatched)
combined = all_to_all_reverse(expert_out)`,
      note:
        "真实实现还要处理 group GEMM、容量因子、dropless routing、负载均衡与通信重叠。",
    },
    "inference/prefill-decode": {
      repo: "vllm-project/vllm",
      path: "examples/",
      label: "vLLM Examples",
      language: "python",
      title: "同一引擎的两种 workload，需要分开测",
      code: `# 记录首 token 与后续 token 的时间
ttft = first_token_at - request_start
tpot = (last_token_at - first_token_at) / (output_tokens - 1)

# 吞吐必须带上下文
goodput = completed_requests_within_slo / seconds`,
      note:
        "vLLM README 将 continuous batching、chunked prefill、prefix caching 和 disaggregated prefill/decode 列为独立能力。",
    },
    "inference/kv-cache": {
      repo: "vllm-project/vllm",
      path: "PagedAttention paper + engine cache manager",
      label: "vLLM / PagedAttention",
      language: "python",
      title: "先把 KV cache 容量写成一个可检查的预算",
      code: `def kv_cache_gib(layers, kv_heads, head_dim,
                 seq_len, batch, bytes_per_value=2):
    values = layers * kv_heads * head_dim * seq_len * batch
    return 2 * values * bytes_per_value / 1024**3

print(kv_cache_gib(32, 8, 128, 8192, 32))`,
      note:
        "vLLM 的 PagedAttention 论文来自 SOSP 2023；工程实现还要加入 page、block、碎片和 prefix sharing。",
    },
    "inference/paged-attention": {
      repo: "vllm-project/vllm",
      path: "vllm/v1/core/ + vllm/v1/attention/",
      label: "vLLM V1 · KV Cache & Attention",
      language: "python",
      title: "先查块表，再让 Attention 后端读取物理 KV",
      code: `# 伪代码：把一个逻辑 token 位置映射到物理块
logical_block = token_pos // block_size
slot = token_pos % block_size
physical_block = block_table[request_id][logical_block]
kv_address = physical_block * block_size + slot`,
      note:
        "vLLM V1 已把许多 Attention 后端接入分页 KV。阅读当前源码时先看 backend 接口，再追具体的 FlashAttention / FlashInfer 路径。",
    },
    "inference/batching-scheduler": {
      repo: "sgl-project/sglang",
      path: "docs + python/sglang/srt",
      label: "SGLang Runtime",
      language: "bash",
      title: "先跑一次服务，再用请求分布观察调度",
      code: `python -m sglang.launch_server \\
  --model-path Qwen/Qwen3-8B \\
  --host 0.0.0.0 --port 30000

# 使用项目当前文档中的 benchmark 脚本
# 混合长短 prompt，并报告 TTFT / TPOT 分位数`,
      note:
        "SGLang 在 README 中强调 large-scale serving 与 agentic workloads。调度器优化必须带请求长度分布测量。",
    },
    "inference/pd-disaggregation": {
      repo: "vllm-project/vllm",
      path: "docs/features/disagg_prefill/",
      label: "vLLM Disaggregated Prefill",
      language: "text",
      title: "把阶段拆开之后，请求状态必须跨实例迁移",
      code: `Client
  → Prefill pool: compute prompt KV
  → KV connector: transfer ready state
  → Decode pool: continue token generation

SLO: TTFT + TPOT + KV transfer + queueing`,
      note:
        "不同 connector 的传输与调度方式不同。实验要分别记录 Prefill 计算、KV 传输、Decode 排队和恢复时间。",
    },
    "production/runtime-serving": {
      repo: "vllm-project/vllm",
      path: "examples/online_serving/",
      label: "vLLM Serving",
      language: "bash",
      title: "引擎服务化：先有稳定契约，再换 backend",
      code: `vllm serve Qwen/Qwen3-8B \\
  --served-model-name qwen \\
  --host 0.0.0.0 \\
  --port 8000

curl http://localhost:8000/v1/models`,
      note:
        "具体命令和参数会随版本变化。vLLM README 当前提供 OpenAI-compatible API、Anthropic Messages API 与 gRPC。",
    },
    "inference/edge-inference": {
      repo: "pytorch/executorch",
      path: "examples/",
      label: "ExecuTorch Examples",
      language: "python",
      title: "端侧部署从导出和委托开始",
      code: `# 概念流程，具体 API 以当前 ExecuTorch 版本为准
edge_model = torch.export.export(model, (example_inputs,))
edge_model = edge_model.run_decompositions()
edge_program = to_edge(edge_model)
executorch_program = edge_program.to_executorch()`,
      note:
        "导出后还要验证输出一致性、算子覆盖、量化格式、后端委托与真实设备性能。",
    },
    "production/autoscaling": {
      repo: "ray-project/ray",
      path: "python/ray/serve/",
      label: "Ray Serve",
      language: "python",
      title: "把有状态模型实例放进可观测的服务图",
      code: `@serve.deployment(
    autoscaling_config={
        "min_replicas": 1,
        "max_replicas": 4,
        "target_num_ongoing_requests_per_replica": 8,
    },
)
class ChatModel:
    async def __call__(self, request):
        return await self.engine.generate(request)`,
      note:
        "Ray README 列出 Tasks、Actors、Objects，以及 Train、Tune、Serve 等库。实际 GPU 扩缩还需 queue、KV 与冷启动信号。",
    },
    "capstone/benchmark-method": {
      repo: "vllm-project/vllm",
      path: "benchmarks/",
      label: "vLLM Benchmarks",
      language: "yaml",
      title: "一张 benchmark card 比一张排行榜截图更可信",
      code: `engine: vllm@<commit>
model: Qwen/Qwen3-8B
gpu: H100-80GB × 1
precision: bf16
input_tokens: p50=512, p95=4096
output_tokens: p50=128, p95=512
concurrency: 1, 8, 32
metrics: [TTFT p50/p95, TPOT p50/p95, tok/s, error]`,
      note:
        "这是为课程设计的 benchmark 记录模板。实际脚本应固定 revision、warmup、seed、clock 和请求调度。",
    },
  },
};
