window.INFRA_DATA = {
  meta: {
    title: "AI INFRA // LAB",
    weeks: 10,
    hoursPerWeek: "6–10h",
    version: "2026.11",
  },

  phases: [
    {
      number: "01",
      title: "看懂系统",
      caption: "建立性能语言",
      modules: ["foundations", "gpu"],
      output: "画出一次训练与推理的计算 / 数据流",
    },
    {
      number: "02",
      title: "跑得更快",
      caption: "优化单机性能",
      modules: ["performance", "training"],
      output: "完成一份 GPU 性能剖析报告",
    },
    {
      number: "03",
      title: "扩到多机",
      caption: "理解分布式与故障",
      modules: ["distributed", "inference"],
      output: "算出并行策略与显存预算",
    },
    {
      number: "04",
      title: "送到生产",
      caption: "服务、观测与成本",
      modules: ["production", "capstone"],
      output: "部署并压测一个推理服务",
    },
  ],

  modules: [
    {
      id: "foundations",
      number: "01",
      title: "建立系统直觉",
      english: "SYSTEM SENSE",
      phase: "看懂系统",
      weeks: "第 1–2 周",
      color: "#ff5a36",
      description:
        "先建立统一语言：一次训练和推理到底消耗什么，延迟与吞吐为什么会互相拉扯，硬件指标应该怎样读。",
      lessons: [
        {
          id: "systems-map",
          question: "一次模型调用如何从 Python 走到 GPU？",
          title: "AI Infra 全栈地图",
          time: 24,
          summary:
            "把模型代码、框架、编译器、运行时、GPU 与集群放回同一张系统图里，知道性能问题可能发生在哪一层。",
          objectives: [
            "说出一次前向计算经过的主要软件与硬件层",
            "区分模型能力问题与系统效率问题",
            "建立后续课程的坐标：训练、推理、集群、运营",
          ],
          sections: [
            {
              heading: "Infra 不是“把模型跑起来”",
              body: [
                "模型定义只描述数学关系；AI Infra 关心的是这组数学关系如何映射到真实资源上。同一套 Transformer 代码，可能因为 batch、数据精度、张量布局、并行策略和缓存管理不同，吞吐相差数倍。",
                "可以把全栈分成五层：模型与算法、训练 / 推理框架、图与算子编译、运行时与通信、GPU 与集群。每一层都试图把上层 workload 翻译成下层更具体的资源动作。",
              ],
            },
            {
              heading: "两条主链路",
              body: [
                "训练链路大致是：样本读取 → 预处理 → 前向 → 反向 → 梯度同步 → 参数更新 → checkpoint。推理链路则是：请求路由 → 调度与批处理 → prefill / decode → detokenize → 返回。两条链路都包含计算与数据移动，但瓶颈不同。",
                "遇到慢，不要先猜“GPU 不够”。先问四个问题：发生了什么操作？数据在哪里？它如何移动？当前资源是被算力、带宽、容量还是同步等待卡住？",
              ],
            },
          ],
          formula: {
            label: "全栈翻译链",
            expression: "Model → Graph → Kernel → Instruction → Hardware",
            note: "每一层都会改变实际执行形态，所以“理论 FLOPs”不等于真实耗时。",
          },
          takeaway:
            "AI Infra 的核心不是背组件，而是沿着 workload 找瓶颈：计算、内存、通信、调度、可靠性。",
          practice:
            "用自己的话画一张两栏图：左边写训练步骤，右边写推理步骤；标出至少 3 个可能成为瓶颈的位置。",
          quiz: {
            question: "优化推理延迟时，最先应该明确什么？",
            options: [
              "购买显存最大的 GPU",
              "当前请求路径和性能指标的具体定义",
              "把模型全部换成更小的架构",
            ],
            answer: 1,
            explain:
              "必须先知道端到端路径、流量形态和指标定义，否则无法判断瓶颈在计算、内存还是排队。",
          },
        },
        {
          id: "pytorch-stack",
          question: "一行 model(x) 如何选择算子，显存又去了哪里？",
          title: "PyTorch 执行原理与调试",
          time: 30,
          summary:
            "把 Tensor、autograd、Module、训练循环与显存调试串起来，形成后续读 CUDA、并行和推理代码的共同语言。",
          objectives: [
            "说清 Tensor、Parameter、Module 与优化器各自维护什么状态",
            "独立写出 forward、loss、backward、step 与 checkpoint 闭环",
            "知道怎样用显存摘要和 profiler 定位第一层问题",
          ],
          sections: [
            {
              heading: "模型是 Module 图，训练是状态机",
              body: [
                "PyTorch 的 nn.Module 把参数、子模块和前向过程组织成一棵树。Parameter 需要梯度，buffer 不需要；state_dict 保存的是模型状态，优化器还持有动量与方差，所以 checkpoint 不能只保存模型权重。",
                "一次训练循环经历 DataLoader、前向、损失、反向、梯度裁剪、优化器更新与学习率调度。真正排错时，先判断故障属于数据、形状、数值、显存还是分布式同步，再决定使用哪一种调试手段。",
              ],
            },
            {
              heading: "显存要从哪里查",
              body: [
                "`torch.cuda.memory_summary()` 回答 allocator 当前如何分配内存；`torch.profiler` 回答哪些算子和搬运在耗时间。它们分别对应容量与执行，不应互相替代。",
                "每次调参都固定 dtype、device、batch 与输入形状。shape、contiguity、autocast 和是否持有计算图，都会让同一段代码出现完全不同的内存曲线。",
              ],
            },
          ],
          formula: {
            label: "训练状态粗账本",
            expression: "Memory = Params + Grads + Optimizer State + Activations + Workspace",
            note: "每一项的 dtype 与生命周期不同；先判断哪一项占主导，再决定量化、重计算或分片。",
          },
          takeaway:
            "读任何训练框架前，先掌握 PyTorch 的最小闭环；分布式系统只是把这个闭环中的部分状态与计算搬到更多设备。",
          practice:
            "不用 Trainer，写一个包含 DataLoader、AMP、梯度裁剪、optimizer.step、scheduler.step 和 checkpoint 保存的最小训练脚本。",
          quiz: {
            question: "为什么 checkpoint 不能只保存模型 state_dict？",
            options: [
              "优化器状态、step 和数据迭代位置也会影响训练能否准确续跑",
              "PyTorch 不允许保存 Tensor",
              "只有分布式训练需要保存参数",
            ],
            answer: 0,
            explain:
              "完整恢复需要模型、优化器、调度器、step、随机状态和数据位置等共同状态。",
          },
        },
        {
          id: "workload-math",
          question: "7B 模型的训练和推理各要多少显存？",
          title: "大模型的计算与显存",
          time: 28,
          summary:
            "用参数量、token 数、精度和硬件效率做一阶估算，避免被“有多少张卡”这种单一指标误导。",
          objectives: [
            "区分参数量、FLOPs、内存占用与带宽需求",
            "使用 2N 与 6ND 做粗略计算",
            "理解 MFU 为什么通常远低于 100%",
          ],
          sections: [
            {
              heading: "先估算，再测量",
              body: [
                "训练时，每处理一个 token 的前向约需 2N FLOPs（N 为参数量），反向通常约为前向的两倍，因此整个训练步骤常用 6ND 粗估，D 是本 step 的 token 数。这不是精确值，因为 Attention、长上下文和 MoE 会改变系数。",
                "推理时，prefill 更接近大矩阵计算；decode 每生成一个 token 都要读取权重和 KV cache，往往暴露的是 HBM 带宽而不是峰值算力。记住单位：1 TFLOP/s = 10¹² FLOP/s，1 TB/s = 10¹² byte/s。",
              ],
            },
            {
              heading: "Roofline 是共同语言",
              body: [
                "算术强度 I = FLOPs / Bytes。把 workload 的 I 与硬件脊点 I* = 峰值算力 / 峰值带宽比较，就能知道它理论上更受算力还是带宽约束。",
                "模型 FLOPs 效率（MFU）用实际吞吐除以硬件峰值，是训练侧重要指标；推理还要同时看 TTFT、TPOT、吞吐和显存。一个数字变好，不代表用户得到更好服务。",
              ],
            },
          ],
          formula: {
            label: "一阶训练估算",
            expression: "Ctrain ≈ 6 · N · D",
            note: "N 为模型参数量，D 为训练 token 数；只用于数量级判断。",
          },
          takeaway:
            "AI Infra 的第一能力是用简单公式淘汰明显不可行的方案，再把昂贵的测量留给真正值得验证的假设。",
          practice:
            "估算一个 7B 模型训练 1T tokens 的理论 FLOPs，并与 A100 的 BF16 峰值算力比较，假设 MFU 为 40%。",
          quiz: {
            question: "为什么 decode 阶段经常是 memory-bound？",
            options: [
              "每个 token 的计算量很小，但必须读取权重与 KV cache",
              "decode 无法使用矩阵乘法",
              "输出 token 必须全部写入磁盘",
            ],
            answer: 0,
            explain:
              "逐 token 生成时，单次计算相对数据读取偏少，HBM 带宽和缓存布局常成为主要限制。",
          },
        },
        {
          id: "latency-throughput",
          question: "为什么吞吐提高了，用户却等得更久？",
          title: "延迟、吞吐与 SLO",
          time: 26,
          summary:
            "理解排队如何把系统从“平均很快”变成“用户经常等待”，并建立 p95、goodput 与容量视角。",
          objectives: [
            "区分 p50、p95、p99 与平均值",
            "解释吞吐提高为何可能恶化单请求延迟",
            "用 little law 和 goodput 做容量判断",
          ],
          sections: [
            {
              heading: "平均值会撒谎",
              body: [
                "生成式服务里，请求长度、输入长度和缓存命中率差异很大，平均延迟会掩盖长尾。p95 = 1s 表示 5% 的请求至少要等 1s；如果这些请求对应大客户或长文档，业务影响可能很大。",
                "吞吐是单位时间完成的工作，goodput 是其中满足 SLO 的有效工作。把大量请求塞进系统可能提高名义吞吐，却因为排队和 KV cache 挤占，让更多请求超过 SLO。",
              ],
            },
            {
              heading: "容量不是峰值除以平均值",
              body: [
                "请求达到率 λ、系统可并发处理数与单请求服务时间共同决定排队。系统在接近饱和区时，延迟会非线性上涨。生产中必须保留冗余，并给冷启动、重试和流量突刺留下空间。",
                "先定义 SLO，再决定 batch 与并发。例如目标 p95 TTFT < 1s、TPOT < 80ms；这两个约束会排除一部分只追求 tokens/s 的配置。",
              ],
            },
          ],
          formula: {
            label: "有效吞吐",
            expression: "Goodput = 满足 SLO 的请求数 / 单位时间",
            note: "不是所有完成的 token 都有业务价值，先看 SLO 再看吞吐。",
          },
          takeaway:
            "服务优化是一个受 SLO 约束的多目标问题：延迟、吞吐、成本、稳定性和公平性需要同时看。",
          practice:
            "为你的假想产品定义 3 个 SLO，并写出压测时需要采集的对应指标，而非只写“响应快”。",
          quiz: {
            question: "系统名义吞吐上升但 p95 延迟恶化，最可能发生了什么？",
            options: [
              "系统承载更多并发，请求在队列中等待更久",
              "GPU 峰值算力下降了",
              "模型参数量自动增加",
            ],
            answer: 0,
            explain:
              "接近饱和时，更多在途请求会增加排队时间；吞吐数字不能单独代表服务质量。",
          },
        },
        {
          id: "hardware-landscape",
          question: "如何比较 A100、H100 和 B200 的硬件规格？",
          title: "AI 加速器硬件",
          time: 32,
          summary:
            "从 SM、Tensor Core、HBM、NVLink 到互联网络，建立“芯片内—节点内—节点间”的分层硬件观。",
          objectives: [
            "读出 GPU 参数表中的关键指标",
            "区分算力、显存容量、显存带宽和互联带宽",
            "理解为什么集群是分层资源系统",
          ],
          sections: [
            {
              heading: "芯片内部",
              body: [
                "GPU 由多个 SM 组成，每个 SM 可同时执行大量 warp。CUDA Core 适合通用浮点与整数运算，Tensor Core 专门加速低精度矩阵乘。寄存器、L1 / shared memory 和 L2 决定数据复用的空间与速度。",
                "HBM 容量限制一个模型状态能否放下，HBM 带宽限制单位时间能搬运多少数据。大显存不等于快，显存带宽与缓存命中同样重要。",
              ],
            },
            {
              heading: "从节点到集群",
              body: [
                "节点内 GPU 通过 NVLink 或 PCIe 通信，节点间通过 InfiniBand / RoCE 等网络通信。每跨一层，带宽通常下降、延迟上升，所以并行策略与拓扑强相关。",
                "硬件选型要绑定 workload、供应、软件兼容和成本目标。对学习者来说，先掌握指标含义，再研究具体型号表格。",
              ],
            },
          ],
          formula: {
            label: "关键硬件四元组",
            expression: "Peak Compute · Memory Capacity · Memory BW · Interconnect BW",
            note: "任何一项都可能成为瓶颈，不能只比较 TFLOPS。",
          },
          takeaway:
            "硬件优劣是相对于 workload 的。先描述数据流，再问这套硬件在该数据流里是否平衡。",
          practice:
            "找一块你能访问的 GPU，记录 SM 数、显存、HBM 带宽、Tensor Core 精度和节点互联方式，并判断它适合训练还是推理。",
          quiz: {
            question: "哪组指标最能决定大模型能否在单卡运行？",
            options: [
              "显存容量与可用的模型状态大小",
              "风扇数量和机箱尺寸",
              "CPU 单核频率",
            ],
            answer: 0,
            explain:
              "容量决定能否放下权重、激活、梯度和优化器状态；速度决定放下之后跑得怎样。",
          },
        },
      ],
    },
    {
      id: "gpu",
      number: "02",
      title: "深入 GPU 架构",
      english: "GPU EXECUTION",
      phase: "看懂系统",
      weeks: "第 2–3 周",
      color: "#0ba6b1",
      description:
        "从 CUDA 线程模型、内存层级、Reduce 与 Online Softmax 到 Roofline，学会解释一个 kernel 为什么快。",
      lessons: [
        {
          id: "cuda-execution",
          question: "同一个 Warp 里的线程走不同分支会怎样？",
          title: "CUDA、SIMT 与 Warp",
          time: 30,
          summary:
            "理解 grid / block / thread / warp 如何映射到 SM，以及 occupancy、分支发散和延迟隐藏在优化中的作用。",
          objectives: [
            "描述一个 CUDA kernel 如何被调度",
            "解释 warp divergence 与 occupancy",
            "知道何时应该先怀疑执行配置",
          ],
          sections: [
            {
              heading: "GPU 的并行执行模型",
              body: [
                "CUDA 程序以 kernel 形式在 GPU 上启动。线程按 block 组织，block 被分配到一个 SM；线程在硬件上以 32 个为一组形成 warp，并按 warp 执行。多个 warp 的交替执行可以隐藏内存访问和流水线延迟。",
                "如果同一 warp 内的线程走不同分支，执行单元会分别走这些路径，这叫 warp divergence。对于规则的大矩阵运算，编译器会尽量让数据布局和执行路径保持整齐。",
              ],
            },
            {
              heading: "Occupancy 不是越高越好",
              body: [
                "Occupancy 是活跃 warp 与硬件上限的比值，受寄存器、shared memory 和 block 大小影响。更高的 occupancy 能提供更多延迟隐藏机会，但不保证更快；关键还在于是否有足够的数据并行和高效的内存访问。",
                "实践中应先用 profiler 看 stall reason、warp 活跃度、内存吞吐和实际指令，再调整 tile、block 或寄存器使用。",
                "同步与原子操作会制造额外约束：__syncthreads 让 block 内线程等待，原子争用会把并行更新串行化。高性能 Reduce、Softmax 与直方图都要尽量减少这两类操作。",
              ],
            },
          ],
          formula: {
            label: "执行层次",
            expression: "Grid → Blocks → Warps → Threads → SIMT instructions",
            note: "一个 block 固定落在一个 SM；warp 是分支与调度的基本单位。",
          },
          takeaway:
            "GPU 性能来自并行度、数据局部性和流水线利用率共同作用，不应把 occupancy 当作单一分数。",
          practice:
            "画出一个 256-thread block 的 warp 组成，并解释为什么访问连续地址通常优于跨步访问。",
          quiz: {
            question: "一个 block 在 CUDA 执行模型中被调度到哪里？",
            options: ["一个 SM", "一个 HBM bank", "一个 CPU 核心"],
            answer: 0,
            explain: "线程 block 会整体分配在一个 SM 上执行。",
          },
        },
        {
          id: "memory-hierarchy",
          question: "数据如何在 HBM、缓存、共享内存和寄存器间移动？",
          title: "GPU 存储层级",
          time: 32,
          summary:
            "把寄存器、shared memory、L1/L2、HBM 的速度差转化为 tile 设计，理解 coalescing 与 bank conflict。",
          objectives: [
            "按速度与容量排列 GPU 内存层级",
            "解释 coalesced access 和 bank conflict",
            "判断一个 kernel 是否在做不必要的数据搬运",
          ],
          sections: [
            {
              heading: "越靠近计算，越快也越小",
              body: [
                "寄存器最快但数量有限，shared memory 位于 SM 内、可由同一 block 的线程协作复用，L1 / L2 缓存自动管理，HBM 容量最大但相对慢。GPU kernel 的核心优化经常是提高数据复用，避免反复读写 HBM。",
                "线程访问相邻、对齐的地址时，内存事务可能被合并；如果 warp 内访问分散，就会产生更多事务。shared memory 按 bank 组织，不当的跨步访问会造成 bank conflict。",
              ],
            },
            {
              heading: "把矩阵乘看成搬运问题",
              body: [
                "计算 C = A × B 时，如果每个输出线程都直接从 HBM 取 A、B，数据会被重复读取。分块后，将 A、B 的 tile 搬入 shared memory，再让多个线程复用，可以显著降低 HBM 流量。",
                "这也是 FlashAttention 的关键：不是减少了 Attention 的数学 FLOPs，而是改变了中间矩阵在 HBM 与片上存储之间的移动方式。",
              ],
            },
          ],
          formula: {
            label: "带宽公式",
            expression: "Time ≥ Bytes moved / Effective Memory Bandwidth",
            note: "有效带宽受访问模式、缓存命中、并发和控制器效率影响。",
          },
          takeaway:
            "高性能 kernel 不只是“算得多”，而是尽量让关键数据在离计算单元更近的地方被多次使用。",
          practice:
            "为 128×128 的矩阵乘设计一个分块草图，标出哪些数据进入 shared memory、每个 tile 会被复用多少次。",
          quiz: {
            question: "使用 shared memory 的主要收益通常是？",
            options: [
              "增加永久显存容量",
              "让同一 block 内的线程复用数据并减少 HBM 访问",
              "让 kernel 自动支持多机通信",
            ],
            answer: 1,
            explain:
              "shared memory 是片上暂存，重点是提高局部数据复用，而不是扩大总容量。",
          },
        },
        {
          id: "reduction-softmax",
          question: "如何分块计算数值稳定的 Softmax？",
          title: "Reduce 与 Online Softmax",
          time: 36,
          summary:
            "通过规约与 Softmax 亲手建立 GPU 优化方法：减少同步、消除分支、避免 bank conflict，并为 FlashAttention 推导 online normalizer。",
          objectives: [
            "解释树形归约、warp shuffle 与 shared memory 规约的差异",
            "分析 Safe Softmax 多遍扫描的读写成本",
            "写出 online softmax 的增量合并公式",
          ],
          sections: [
            {
              heading: "规约是一棵并行树",
              body: [
                "Reduce 把一组值合并成一个结果，例如求和、最大值或范数。朴素实现让每个线程竞争写同一个地址，会产生全局原子操作；更好的做法先在 warp 内用 shuffle 做树形归约，再让每个 warp 的代表通过 shared memory 合并。",
                "优化 Reduce 的常见阶梯是：消除 warp divergence、调整 shared memory 步长避免 bank conflict、减少不工作的线程、让最后几个 warp 不再反复同步，最后使用向量化加载与 grid-stride loop 处理大数组。每一步都应通过 profiler 证明瓶颈真的改变。",
              ],
            },
            {
              heading: "Softmax 为什么要扫描多遍",
              body: [
                "数值稳定的 Safe Softmax 通常先求最大值 m，再计算指数和 d，最后归一化输出，因此会多次读取输入。长行 Softmax 如果每遍都从 HBM 重读，带宽成本会压过算术成本。",
                "Online Softmax 在扫描新元素时同步维护最大值与归一化因子。当最大值变化时，把旧分母乘上指数修正项，再吸收新元素。矩阵 Attention 的分块计算正是重复应用这种局部合并。",
              ],
            },
          ],
          formula: {
            label: "Online 合并",
            expression:
              "m′ = max(m, x); d′ = d · exp(m − m′) + exp(x − m′)",
            note: "旧分母先随新最大值缩放，再加入新元素的贡献；这一递推把多遍扫描变成单遍合并。",
          },
          takeaway:
            "FlashAttention 的数学核心并不神秘：分块、局部统计、增量合并，再避免把巨大中间矩阵写回 HBM。",
          practice:
            "在 Triton tutorials 中挑一个 fused softmax，记录行长度从 1K 增加到 16K 时的带宽与耗时变化，并解释寄存器压力。",
          quiz: {
            question: "Online Softmax 最主要的收益是什么？",
            options: [
              "在扫描过程中增量维护最大值和归一化因子，减少重复读取",
              "完全消除指数运算",
              "让 GPU 自动增加 HBM 容量",
            ],
            answer: 0,
            explain:
              "它通过局部统计的合并减少多次扫描，为分块 Attention 提供数值稳定的基础。",
          },
        },
        {
          id: "roofline",
          question: "如何判断一个算子受算力还是带宽限制？",
          title: "Roofline 性能模型",
          time: 28,
          summary:
            "用算术强度判断 kernel 被算力还是带宽限制，并学会估算理论上限与实际差距。",
          objectives: [
            "计算算术强度 I",
            "找到硬件脊点与受限区域",
            "用 Roofline 提出可验证的优化假设",
          ],
          sections: [
            {
              heading: "画出一条屋顶",
              body: [
                "Roofline 横轴是算术强度，纵轴是可达性能。低强度时，性能上界由带宽乘以强度决定，是一条上升斜线；高强度时，性能上界由峰值算力封顶，是一条横线。两者交点是 hardware ridge point。",
                "真实性能通常低于屋顶，因为占用率不足、访存不合并、指令依赖、同步和尾效应都存在。Roofline 的价值不是给出精确答案，而是告诉你更该优化读数还是优化搬运。",
              ],
            },
            {
              heading: "三个常用判断",
              body: [
                "如果 workload 明显在带宽斜线，增加更多算力不会解决根因，应先提升复用、融合算子或改变数据类型。如果在算力平台区，才更适合检查 Tensor Core 使用率、tile 大小和 occupancy。",
                "比较不同精度时要同时改变峰值算力和字节数。例如把 BF16 换成 FP8 可能让算力上升，也可能让带宽压力下降，但量化 / 反量化开销和精度风险仍然存在。",
              ],
            },
          ],
          formula: {
            label: "脊点",
            expression: "I* = Peak FLOPS / Peak Bandwidth",
            note: "I < I* 偏带宽受限，I > I* 偏算力受限。",
          },
          takeaway:
            "Roofline 是提出假设的工具：先判断受限类型，再用实验测量真实上界。",
          practice:
            "假设 GPU 峰值 300 TFLOP/s、带宽 2 TB/s，求脊点；再判断 intensity 为 40 和 400 的 kernel 分别落在哪一侧。",
          quiz: {
            question: "算术强度低于硬件脊点时，通常优先优化什么？",
            options: [
              "减少数据搬运并提高复用",
              "继续增加矩阵维度而忽略访存",
              "只提高 CPU 主频",
            ],
            answer: 0,
            explain:
              "低算术强度落在带宽斜线侧，优化 HBM 流量与缓存复用更有机会。",
          },
        },
        {
          id: "profile-first",
          question: "如何用 PyTorch Profiler 和 Nsight 定位慢操作？",
          title: "GPU 性能分析",
          time: 26,
          summary:
            "用 Nsight Systems 和 Nsight Compute 建立从时间线到 kernel 细节的证据链，避免凭感觉调参。",
          objectives: [
            "区分系统级时间线与 kernel 级指标",
            "识别 gap、overlap 和热点 kernel",
            "形成可复现的 profiler 工作流",
          ],
          sections: [
            {
              heading: "先看整条时间线",
              body: [
                "Nsight Systems 这类工具适合先看 CPU 线程、CUDA API、kernel、通信和内存拷贝的时间关系。你会看到 GPU 是否空闲、数据加载是否让计算等待、通信有没有与计算重叠。",
                "时间线上 major gap 往往比单个慢 kernel 更值得先修。若 GPU 长时间空转在等待 dataloader，直接优化 GEMM 没有意义。",
              ],
            },
            {
              heading: "再看单个 kernel",
              body: [
                "Nsight Compute 可以给出 SM 利用率、DRAM 吞吐、cache 命中、warp stall、指令类型和 occupancy。一次 profile 只改变一个变量，并记录 warmup、输入形状、clock、版本和命令。",
                "把“观测 → 假设 → 改动 → 重测”写成实验记录，避免把小样本波动误当成优化收益。",
              ],
            },
          ],
          formula: {
            label: "优化闭环",
            expression: "Measure → Explain → Change one variable → Re-measure",
            note: "没有基线和重复测量的“优化”只是猜测。",
          },
          takeaway:
            "profiler 不替你优化，它替你减少错误的优化。先找最大的等待和搬运动作，再深入指令级细节。",
          practice:
            "运行一个 PyTorch 小模型，用 Nsight Systems 截取 10 个 step，列出 top 3 kernel 和所有大于 1ms 的 GPU gap。",
          quiz: {
            question: "时间线显示 GPU 长期空闲，最先应该检查什么？",
            options: [
              "数据加载、CPU 预处理或同步等待是否阻塞了 GPU",
              "Tensor Core 的指令编码格式",
              "模型的 Attention head 数",
            ],
            answer: 0,
            explain: "GPU 空转更像端到端喂数据或同步问题，先看时间线中的阻塞来源。",
          },
        },
      ],
    },
    {
      id: "performance",
      number: "03",
      title: "单机性能优化",
      english: "KERNEL & COMPILER",
      phase: "跑得更快",
      weeks: "第 3–5 周",
      color: "#f0ab18",
      description:
        "从 GEMM、FlashAttention、算子融合到编译与图捕获，理解现代训练栈如何把算子变快。",
      lessons: [
        {
          id: "gemm",
          question: "怎样切分矩阵，让读入的元素得到充分复用？",
          title: "GEMM、分块矩阵乘法与 Tensor Core",
          time: 32,
          summary:
            "Transformer 的大部分 FLOPs 最终落到矩阵乘。理解 tile、MMA、数据精度和尾效应。",
          objectives: [
            "解释 GEMM 的计算与访存结构",
            "理解 Tensor Core 对矩阵形状的要求",
            "知道 cuBLAS 与自写 kernel 的边界",
          ],
          sections: [
            {
              heading: "为什么 GEMM 如此重要",
              body: [
                "Transformer 的线性层、Attention 中的 QKᵀ 与 PV 都是矩阵乘。大规模 GEMM 容易获得高算术强度，因此是 Tensor Core 和厂商库最先重点优化的对象。",
                "高效 GEMM 使用多层 tiling：把大矩阵拆成适合 shared memory 和寄存器的小块，再通过流水线把下一块数据提前搬到片上，形成计算与搬运重叠。",
              ],
            },
            {
              heading: "形状决定效率",
              body: [
                "Tensor Core 偏好适合其 instruction tile 的矩阵形状。batch、sequence、hidden size 过小会产生尾块和低利用率；非连续 layout 也会引入额外拷贝。",
                "PyTorch 的线性层通常已经调用高质量库。只有当模式特殊、融合收益明显或库无法覆盖时，才值得用 Triton / CUDA 自己实现。",
              ],
            },
          ],
          formula: {
            label: "矩阵乘 FLOPs",
            expression: "C[M,N] = A[M,K] × B[K,N] → 2MNK FLOPs",
            note: "乘加各计一次；真实耗时还取决于读写、tile 和精度。",
          },
          takeaway:
            "遇到 GEMM 慢，先检查形状、布局和精度，再讨论手写 kernel。",
          practice:
            "用 PyTorch 测量 (1×4096×4096) 与 (512×4096×4096) 的同一线性层吞吐，解释差距。",
          quiz: {
            question: "启用 Tensor Core 最直接的前提通常是什么？",
            options: [
              "输入使用受支持的精度并形成适合矩阵乘的形状",
              "把所有张量搬到 CPU",
              "把 batch size 固定为 1",
            ],
            answer: 0,
            explain: "Tensor Core 需要合适的数据类型、矩阵布局和指令形状。",
          },
        },
        {
          id: "flash-attention",
          question: "如何避免把整张注意力矩阵写回显存？",
          title: "FlashAttention 原理与实现",
          time: 34,
          summary:
            "不减少 Attention 的数学复杂度，却通过分块和在线 softmax 减少 HBM 读写，把注意力变快。",
          objectives: [
            "理解标准 Attention 的中间矩阵成本",
            "说清 online softmax 的直觉",
            "区分算法复杂度与 IO 复杂度",
          ],
          sections: [
            {
              heading: "标准 Attention 的隐性成本",
              body: [
                "标准实现会显式生成 N×N 的 score 矩阵，再做 softmax 和与 V 相乘。长序列下，中间矩阵不仅占用显存，还会多次写入和读出 HBM。",
                "FlashAttention 将 Q、K、V 切成 tile，在片上计算局部 score、局部 max 与归一化因子，并用在线 softmax 方法逐步合并结果。最终不必把完整 N×N 矩阵写回 HBM。",
              ],
            },
            {
              heading: "它改变了什么",
              body: [
                "数学上仍是精确注意力，复杂度仍是 O(N²) 量级的计算；变化在 IO 与内存占用。它证明了现代 GPU 上“少搬数据”经常比“少做 FLOPs”更重要。",
                "长上下文、不同 head dimension、因果 mask 和多 GPU 场景会使用不同实现变体。选择时要关注精度、支持的 shape 和实际 workload。",
              ],
            },
          ],
          formula: {
            label: "IO 观察",
            expression: "Wall Time ≈ max(Compute Time, Memory Traffic / Bandwidth)",
            note: "减少 FLOPs 不一定变快；减少关键路径上的 HBM 流量也可能显著加速。",
          },
          takeaway:
            "FlashAttention 是 IO-aware 设计的代表：算法不变，通过改变数据流重新平衡硬件资源。",
          practice:
            "比较 8K sequence 下标准 PyTorch attention 与 FlashAttention 的峰值显存和单步时间，记录 batch=1 与 batch=8 的差异。",
          quiz: {
            question: "FlashAttention 的主要优化目标是什么？",
            options: [
              "减少 Attention 中间矩阵带来的 HBM 读写",
              "完全消除 Attention 的平方级计算",
              "让 CPU 承担 softmax",
            ],
            answer: 0,
            explain: "它通过 tiling 与在线 softmax 改变 IO，减少中间矩阵持久化。",
          },
        },
        {
          id: "operator-fusion",
          question: "什么时候合并多个 Kernel 值得做？",
          title: "算子融合、计算图与内存优化",
          time: 28,
          summary:
            "理解为什么 LayerNorm、GELU、Bias 等小算子会累积成显著开销，以及融合何时适得其反。",
          objectives: [
            "识别启动开销与中间张量开销",
            "解释 fusion 的常见模式",
            "认识寄存器压力与重计算权衡",
          ],
          sections: [
            {
              heading: "小算子也会很贵",
              body: [
                "一个融合点后的多个 elementwise 算子分别读写大张量，会制造多次 HBM 往返和 kernel launch。把这些逐元素操作合并进一个 kernel，可以复用寄存器中的中间结果。",
                "训练中还会出现“重计算换显存”的融合机会：不保存某些激活，在反向时重新算。它会增加 FLOPs，却可能节省大量显存。",
              ],
            },
            {
              heading: "融合不是免费午餐",
              body: [
                "融合太大的 kernel 可能超过寄存器或 shared memory 预算，降低 occupancy，甚至迫使溢出。动态 shape、控制流、精度边界也会让通用融合变得困难。",
                "先看 profiler 里的 kernel 时间占比和 memory traffic，再决定融合哪几个算子。",
              ],
            },
          ],
          formula: {
            label: "启动成本",
            expression: "Total ≈ Σ Compute_i + Launches × Launch Overhead + Bytes × Memory Cost",
            note: "小张量、多算子时，启动与中间搬运占比会迅速增加。",
          },
          takeaway:
            "融合的价值来自减少中间张量和启动成本，但必须用资源占用与可维护性做交换。",
          practice:
            "用 TorchInductor 稳定日志查看一个 Transformer block 被拆成哪些 kernel，找出最大的 elementwise 热点。",
          quiz: {
            question: "算子融合最直接的潜在收益是？",
            options: [
              "减少中间张量读写与 kernel 启动次数",
              "自动让模型变大",
              "消除所有数值误差",
            ],
            answer: 0,
            explain: "融合让相邻计算在更少的数据往返和启动开销下完成。",
          },
        },
        {
          id: "compilation",
          question: "编译与图重放分别减少了哪些开销？",
          title: "Triton、TorchInductor 与 CUDA Graph",
          time: 30,
          summary:
            "了解 Dynamo、Inductor、Triton、图捕获在真实栈中的位置，以及什么时候这些工具真正有帮助。",
          objectives: [
            "区分 eager、图编译与内核生成",
            "理解 guard、fallback 与动态 shape",
            "知道 CUDA Graph 解决的是哪类开销",
          ],
          sections: [
            {
              heading: "从 Python 到 GPU 指令",
              body: [
                "PyTorch eager 模式逐个执行算子，灵活但存在 Python、调度和启动开销。Torch.compile 先用 Dynamo 捕获图，再由 Inductor 做融合、布局和低层代码生成，部分 kernel 可由 Triton 生成。",
                "图会在 shape、dtype 或控制流变化时触发重新捕获或 fallback。动态 batch 与长序列会把问题变复杂，因此生产编译经常使用 padding bucket 或专门策略。",
                "更广义的 AI 编译器还包括 TVM 与 XLA：它们从计算图出发做算子融合、布局选择、内存规划和目标代码生成。无论具体项目，评估编译收益时都要同时看 steady-state 性能、编译时间和 shape 覆盖。",
              ],
            },
            {
              heading: "何时使用 CUDA Graph",
              body: [
                "当相同的一组 kernel 反复以小 workload 执行时，CPU launch 开销可能显著。CUDA Graph 把启动序列预先捕获并重放，减少主机端调度。它对 decode、小模型和固定 shape 的 pipeline 很有吸引力。",
                "图形捕获要求静态内存、稳定控制和固定地址。不要在没有基准的情况下假设编译必然更快；先把编译时间、缓存和回退路径纳入工程考量。",
              ],
            },
          ],
          formula: {
            label: "编译关注点",
            expression: "Runtime = Execution + Graph Capture + Guard / Recompile + Launch Overhead",
            note: "编译收益要扣除预热、重编译和缓存失效的成本。",
          },
          takeaway:
            "编译是另一种系统权衡：用捕获和分析换执行效率，但必须控制系统形状与回退复杂度。",
          practice:
            "对同一个固定 shape 的 decode 循环分别比较 eager、Torch.compile 和 CUDA Graph 的 tokens/s，并记录预热时间。",
          quiz: {
            question: "CUDA Graph 最适合减轻哪类问题？",
            options: [
              "重复小 kernel 的 CPU 启动与调度开销",
              "节点之间网络带宽不足",
              "HBM 物理容量不足",
            ],
            answer: 0,
            explain: "Graph 通过预捕获和重放降低主机端 launch 开销。",
          },
        },
      ],
    },
    {
      id: "training",
      number: "04",
      title: "大规模模型训练",
      english: "SCALE TRAINING",
      phase: "跑得更快",
      weeks: "第 5–6 周",
      color: "#d94b44",
      description:
        "把训练 step 拆成计算、显存与通信，理解混合精度、重计算、DDP、ZeRO / FSDP 与并行策略。",
      lessons: [
        {
          id: "training-step",
          question: "一次参数更新为何还要等待数据和通信？",
          title: "解剖一次完整的 Training Step",
          time: 26,
          summary:
            "按时间顺序拆解数据读取、前向、反向、梯度同步、优化器更新与 checkpoint，定位主要资源。",
          objectives: [
            "画出训练 step 的完整数据流",
            "识别计算与通信的重叠点",
            "解释为什么会“GPU 很忙但吞吐不高”",
          ],
          sections: [
            {
              heading: "从样本到参数",
              body: [
                "一个训练 step 先从 dataloader 形成 micro-batch，经过 tokenizer 或视觉编码后进入模型。前向保存反向需要的激活，反向计算梯度，随后同步多卡梯度并执行 optimizer step。",
                "规模训练通常用 gradient accumulation 把多个 micro-batch 合为一个 global batch。checkpoint 与日志虽然不在每个 step 都发生，仍会进入长周期吞吐统计。",
              ],
            },
            {
              heading: "同步点在哪里",
              body: [
                "DDP 的梯度 all-reduce、ZeRO 的参数 gather、TP 的多层 collective 都会形成同步点。若通信没有和计算 overlap，GPU 可能在等待网络时空转。",
                "训练吞吐要区分 samples/s、tokens/s 与 model FLOPs utilization。不同序列长度和 mask 比例会让 tokens/s 不同，报告时必须带上完整 context。",
              ],
            },
          ],
          formula: {
            label: "Step 时间",
            expression: "Tstep ≈ Tdata + Tforward + Tbackward + Tcomm + Toptimizer",
            note: "通信、数据加载和 checkpoint 都可能被隐藏；没有被隐藏的部分才进入关键路径。",
          },
          takeaway:
            "Step 是 distributed training 的原子单位：先拆时间，再决定把哪一段并行化或 overlap。",
          practice:
            "在单卡训练脚本中加入 `torch.profiler`，把 10 个 step 划分为前向、反向、optimizer 和其他，记录耗时占比。",
          quiz: {
            question: "Gradient accumulation 直接改变了什么？",
            options: [
              "把一个 global batch 拆成多个 micro-batch 执行",
              "自动减少模型参数量",
              "让多机网络延迟变为零",
            ],
            answer: 0,
            explain: "它在多次小规模前向 / 反向中累积梯度，模拟更大的有效 batch。",
          },
        },
        {
          id: "mixed-precision",
          question: "显存紧张时，可以拿多少计算时间换空间？",
          title: "混合精度、梯度累积与激活重计算",
          time: 32,
          summary:
            "在并行策略之外继续压榨单卡：用低精度减少显存与带宽，用累积模拟大 batch，用重计算换取激活空间。",
          objectives: [
            "区分 FP16、BF16、FP8 的数值范围和适用约束",
            "把梯度累积正确映射到 global batch",
            "估算 activation checkpointing 的显存收益与计算代价",
          ],
          sections: [
            {
              heading: "低精度的收益与风险",
              body: [
                "混合精度通常让矩阵乘输入以 FP16 / BF16 执行，同时保留 FP32 master weights、优化器状态或特定 reduction。低精度减少显存和带宽，并可能启用更高吞吐的 Tensor Core；代价是舍入误差、溢出风险和额外的类型转换。",
                "BF16 的范围更接近 FP32，训练中通常比 FP16 更稳；FP8 进一步压缩，但需要细致的 scaling 与量化元数据。任何低精度方案都必须看数值稳定性、算子支持和端到端吞吐，而不只是位宽。",
              ],
            },
            {
              heading: "用计算换显存",
              body: [
                "梯度累积把一个 global batch 拆成多个 micro-batch，分别执行前向和反向，只在最后更新一次参数。它会拉长单个 optimizer step，但降低瞬时激活显存。",
                "Activation checkpointing 不保存所有中间激活，而在反向需要时重新计算。最朴素的按层保存策略可把激活存储从 O(L) 降到约 O(√L)，但会增加额外前向计算；重算粒度、通信和 checkpoint 频率都需要实测。",
              ],
            },
          ],
          formula: {
            label: "等效 batch",
            expression: "Global Batch = micro_batch × grad_accum × data_parallel",
            note: "调试收敛时，调整任一因子都会改变有效 batch；同时要同步调整学习率策略。",
          },
          takeaway:
            "混合精度、累积和重计算与并行正交：它们改变每张卡的瞬时资源账本，却不自动减少模型状态或通信。",
          practice:
            "对同一训练脚本比较 FP32、BF16 与开启 checkpointing 的峰值显存和 step 时间，固定 global batch 后解释差异。",
          quiz: {
            question: "Activation checkpointing 的核心取舍是什么？",
            options: [
              "少存激活以节省显存，在反向时重新计算",
              "减少模型参数数量",
              "把 GPU 计算全部改到 CPU",
            ],
            answer: 0,
            explain:
              "它用额外计算换激活显存，是在显存受限时常用的正交优化。",
          },
        },
        {
          id: "ddp",
          question: "多张卡如何得到一致的梯度？",
          title: "Data Parallel 与 PyTorch DDP",
          time: 30,
          summary:
            "理解 all-reduce、bucket、通信与反向计算重叠，知道数据并行的收益和边界。",
          objectives: [
            "解释 DDP 每一步如何同步梯度",
            "说明 bucket 为什么能改善重叠",
            "处理常见的大 batch 收敛问题",
          ],
          sections: [
            {
              heading: "每个 worker 都有完整模型",
              body: [
                "DDP 把不同 micro-batch 放到不同 GPU，每个 GPU 持有完整参数副本并独立前向、反向。反向过程中，梯度按 bucket 合并后发起 all-reduce，让所有 worker 得到相同梯度。",
                "bucket 把多个小梯度合成较大的通信消息，减少启动次数，并允许某一部分梯度算完就立刻通信。通信与反向计算重叠后，DDP 的关键路径可显著缩短。",
              ],
            },
            {
              heading: "放大的不只是 batch",
              body: [
                "增加数据并行会改变有效 batch 与学习率策略，也增加网络压力。模型越大、节点间带宽越弱，梯度同步占比越高。",
                "数据并行不会减少每个 GPU 的模型参数、梯度和优化器状态，因此不能解决单卡显存不足，需要 ZeRO / FSDP 或其他并行方式。",
              ],
            },
          ],
          formula: {
            label: "All-reduce 数据量",
            expression: "Bytes per step ≈ gradient bytes × ring factor",
            note: "Ring all-reduce 常用 2(N−1)/N 倍梯度字节的等价传输量做粗略估算。",
          },
          takeaway:
            "DDP 用副本换吞吐；它降低每卡样本量，却不会降低每卡模型状态。",
          practice:
            "估算 1B 参数、BF16 梯度在 8 卡 DDP 下的单步 all-reduce 数据量，再比较 Ring 与常见集合通信实现。",
          quiz: {
            question: "DDP 不能解决哪个问题？",
            options: [
              "单卡放不下完整模型与优化器状态",
              "增加全局 batch",
              "同步各卡梯度",
            ],
            answer: 0,
            explain: "DDP 每张卡仍持有完整模型状态，显存不足需要分片或模型并行。",
          },
        },
        {
          id: "zero-fsdp",
          question: "切分参数、梯度和优化器状态各能节省多少显存？",
          title: "DeepSpeed ZeRO 与 PyTorch FSDP",
          time: 34,
          summary:
            "以参数、梯度和优化器状态为主线，理解三阶段分片、all-gather 和重新分片的通信代价。",
          objectives: [
            "估算训练显存中的四类主要占用",
            "区分 ZeRO-1/2/3 与 FSDP",
            "理解组参数与通信的 trade-off",
          ],
          sections: [
            {
              heading: "训练显存去了哪里",
              body: [
                "除了参数，训练还要存梯度、优化器状态（Adam 常见 master params、momentum、variance）和激活。混合精度下，参数本身可能只占很小一部分，优化器状态与激活才是大头。",
                "ZeRO-1 分片优化器状态，ZeRO-2 再分片梯度，ZeRO-3 连参数也分片。计算前需要 gather 对应参数，算完再释放或重新分片。",
              ],
            },
            {
              heading: "FSDP 的代价",
              body: [
                "FSDP 把参数按 group 分片，reducer 在前向后 / 反向前准备参数。group 越大，通信消息越大、集体操作越少，但临时占用越多；group 越小，显存更紧，通信启动更频繁。",
                "分片让单卡能训练更大模型，却会增加 all-gather、reduce-scatter 与同步。高拥塞网络下，分片策略不能只看省了多少显存。",
              ],
            },
          ],
          formula: {
            label: "Adam 混合精度粗估",
            expression: "~16 bytes / parameter + activations",
            note: "常见粗估：BF16 参数 2 + 梯度 2 + FP32 master 4 + Adam m/v 各 4 = 16 字节；实现会有差异。",
          },
          takeaway:
            "FSDP 用通信和实现复杂度换单卡容量；容量优化要同时检查激活、优化器状态和临时 buffer。",
          practice:
            "为 7B 模型估算混合精度 Adam 的参数 / 梯度 / 优化器状态字节，并分别计算 8 卡 FSDP 的理论分片占用。",
          quiz: {
            question: "ZeRO-3 相比 ZeRO-2 额外分片了哪一项？",
            options: ["模型参数本身", "数据集", "CUDA 驱动"],
            answer: 0,
            explain: "ZeRO-3 将参数也分片，在计算前动态 gather。",
          },
        },
        {
          id: "tensor-pipeline",
          question: "模型跨卡切分后，哪些地方需要同步？",
          title: "张量并行、流水线并行与混合并行",
          time: 36,
          summary:
            "当单层已经放不下或计算需跨卡拆分时，如何选择 TP、PP、EP，并理解每一种并行的通信模式。",
          objectives: [
            "区分 TP、PP 和 EP 的切分维度",
            "识别 TP 频繁 collective 与 PP bubble",
            "知道 MoE 中的 all-to-all 瓶颈",
          ],
          sections: [
            {
              heading: "TP：把一层拆开",
              body: [
                "张量并行把矩阵维度切到多张卡，每层前向和反向都伴随 collective。它降低单卡权重与计算压力，但通信频繁，通常优先放在 NVLink 域内。",
                "Megatron 风格的列并行 / 行并行会把切分安排在合适位置，使大部分中间张量无需反复 gather。实现难度来自布局、norm、残差和 Attention head 的切分一致性。",
              ],
            },
            {
              heading: "PP 与 EP",
              body: [
                "流水并行把不同层放到不同 stage，micro-batch 依次流水执行。它能降低权重大小和跨节点通信频率，但 batch 首尾会产生 pipeline bubble，需要足够多的 micro-batch 填充。",
                "MoE 的 experts 可分布到不同设备，token 通过 all-to-all 路由到 expert。容量与负载不均衡会让某些设备成为热点，专家并行常与 TP / EP / DP 组合使用。",
              ],
            },
          ],
          formula: {
            label: "流水气泡粗估",
            expression: "Bubble ≈ (p−1) / (m+p−1)",
            note: "p 为 stage 数，m 为 micro-batch 数；同步调度下 m 不足会显著降低利用率。",
          },
          takeaway:
            "并行策略不是“越多越好”，而是把最频繁的通信放在最快链路，把低频通信放到节点间。",
          practice:
            "给定 64 卡、每节点 8 卡、NVLink 快于跨节点网络，设计一个 8B 模型的 3D 并行方案并解释切分顺序。",
          quiz: {
            question: "哪种并行最容易产生 pipeline bubble？",
            options: ["流水并行 PP", "数据并行 DDP", "仅 ZeRO-1"],
            answer: 0,
            explain: "PP 需要 micro-batch 填满流水线，首尾阶段利用率下降。",
          },
        },
      ],
    },
    {
      id: "distributed",
      number: "05",
      title: "分布式通信",
      english: "DISTRIBUTED",
      phase: "扩到多机",
      weeks: "第 6–7 周",
      color: "#2771cb",
      description:
        "理解集合通信、网络拓扑、序列 / 上下文并行、MoE 与故障恢复，让训练任务扩到集群。",
      lessons: [
        {
          id: "collectives",
          question: "如何根据每张卡的输入和输出选择集合通信？",
          title: "AllReduce、AllGather、ReduceScatter 与 AllToAll",
          time: 30,
          summary:
            "用 ring 和 tree 的直觉理解 all-reduce、all-gather、reduce-scatter 与 all-to-all，会估算消息大小。",
          objectives: [
            "区分四种常用集合通信",
            "知道 ring 与 tree 的适用差异",
            "用消息大小建立通信下限",
          ],
          sections: [
            {
              heading: "四个原语",
              body: [
                "Broadcast 让所有 rank 获得同一份数据；All-reduce 对所有 rank 的输入求和 / 规约并让每个 rank 都得到结果；All-gather 收集各 rank 的分片；Reduce-scatter 先规约再把不同分片散布到各 rank。",
                "Ring 算法让数据沿环分块传递，带宽利用高但 step 数随 rank 数增长；Tree 算法可降低深度，但可能受根节点与拓扑影响。框架会根据 size、拓扑与 message size 选择实现。",
              ],
            },
            {
              heading: "从字节到时间",
              body: [
                "通信时间不仅来自传输，还包含固定启动延迟。小消息多时，增加 batch、合并消息或减少 collective 次数，往往比单纯升级带宽更有效。",
                "All-to-all 是 MoE 与某些张量并行的关键，它没有简单的 ring 等价，容易受拥塞和负载不均影响。",
              ],
            },
          ],
          formula: {
            label: "简化通信成本",
            expression: "Tcomm ≈ α + β · message_bytes",
            note: "α 是消息启动 / 延迟项，β 是单位字节传输时间；小消息常由 α 主导。",
          },
          takeaway:
            "分布式优化既在减少字节，也在减少 collective 次数、同步点和最慢 rank 的等待。",
          practice:
            "用 NCCL tests 测试 1MB 和 128MB 的 all-reduce 带宽，比较 2 卡与 8 卡时的 scaling。",
          quiz: {
            question: "All-gather 的结果是什么？",
            options: [
              "每个 rank 得到所有 rank 分片拼接后的完整数据",
              "只保留 rank 0 的数据",
              "把所有数据写到 HBM 之外",
            ],
            answer: 0,
            explain: "All-gather 将各 rank 的分片收集给所有参与者。",
          },
        },
        {
          id: "topology",
          question: "为什么跨节点和节点内的传输速度差别很大？",
          title: "PCIe、NVLink、InfiniBand、RDMA 与 NCCL",
          time: 30,
          summary:
            "把逻辑 rank 映射到真实物理链路：PCIe、NVLink、InfiniBand / RoCE，以及为什么拓扑感知能省下大量时间。",
          objectives: [
            "识别节点内与节点间链路",
            "理解 rank placement 对带宽的影响",
            "知道常见 NCCL 调优旋钮的作用",
          ],
          sections: [
            {
              heading: "逻辑拓扑不等于物理拓扑",
              body: [
                "NCCL 会根据 GPU 亲和性、PCIe / NVLink 和网卡拓扑建立通信路径。错误的 rank 排列可能让本应使用 NVLink 的 collective 跨 NUMA 或走 PCIe，甚至把跨节点流量挤进少数网卡。",
                "交换机拓扑常见的 fat-tree、rail-optimized 会影响 all-to-all 和梯度同步。高带宽硬件只有在路径与并发匹配时才有效。",
              ],
            },
            {
              heading: "观察与调优",
              body: [
                "先设置 NCCL 调试环境变量、记录算法 / 协议 / 通道和实际 bus bandwidth，再判断是否启用特定 socket、IB 或 P2P 设置。盲目复制环境变量可能造成严重性能回退。",
                "多 node 的微基准要分别测 intra-node、inter-node 和小 / 大消息，不能只报一个聚合带宽。",
              ],
            },
          ],
          formula: {
            label: "逻辑切分原则",
            expression: "TP → NVLink; PP / DP → 节点间网络",
            note: "经验规则，实际要看模型、规模、带宽和软件实现。",
          },
          takeaway:
            "分布式性能问题经常是 placement 问题。先看消息走到了哪条路，再谈算法是否先进。",
          practice:
            "画出一个 8 卡节点的 NVLink / PCIe / IB 路径图，并列出你用来验证 NCCL 实际带宽的三个指标。",
          quiz: {
            question: "为什么某些并行维度更适合放在 NVLink 域内？",
            options: [
              "对应 collective 频率高，需要低延迟高带宽",
              "NVLink 能增加 HBM 容量",
              "节点间网络不能传输梯度",
            ],
            answer: 0,
            explain: "高频通信放在更快链路可减少关键路径代价，典型如 TP。",
          },
        },
        {
          id: "overlap",
          question: "反向传播还没结束，可以先同步哪些梯度？",
          title: "通信与计算重叠",
          time: 26,
          summary:
            "通过 bucket、micro-batch、异步集合通信和调度，把通信藏进计算里；同时识别哪些等待无法隐藏。",
          objectives: [
            "找到可重叠的通信窗口",
            "理解 pipeline 调度与依赖",
            "判断 overlap 是否真的发生在 profiler 中",
          ],
          sections: [
            {
              heading: "把通信塞进计算间隙",
              body: [
                "DDP 梯度 bucket 可在较早层反向完成时启动通信；流水并行不同 stage 可同时计算不同 micro-batch；某些 TP collective 可与局部算子重叠。",
                "但 overlap 需要额外 buffer、流和依赖管理，也会增加瞬时显存与调度复杂度。异步通信在梯度被使用前必须完成，不能为了“异步”破坏数值正确性。",
              ],
            },
            {
              heading: "在时间线里验证",
              body: [
                "不要只看代码里写了 async。用 profiler 确认 collective 与 kernel 的时间区间确实相交，并检查 overlap 是否引入了资源竞争或更长 tail。",
                "理想重叠让关键路径 max(compute, communication) 接近两者较大值；非理想情况下仍接近求和。",
              ],
            },
          ],
          formula: {
            label: "重叠上界",
            expression: "Tstep ≥ max(Tcompute, Tcomm)（理想重叠）",
            note: "依赖、同步和资源竞争决定真实能隐藏多少。",
          },
          takeaway:
            "Overlap 的目标是缩短关键路径，不是让 profiler 上看起来有很多同时运行的彩色条。",
          practice:
            "在时间线中截取一个 overlap 与一个非 overlap 版本，分别计算 GPU kernel 时间和 collective 时间的交集比例。",
          quiz: {
            question: "验证通信是否真正重叠，最可靠的证据是什么？",
            options: [
              "profiler 中通信与计算时间线确实相交且关键路径缩短",
              "代码里调用了 async API",
              "GPU 温度上升",
            ],
            answer: 0,
            explain: "API 异步不代表资源层真正重叠；要看时间线与端到端吞吐。",
          },
        },
        {
          id: "sequence-context-parallel",
          question: "长序列如何跨卡计算注意力？",
          title: "序列并行与上下文并行",
          time: 34,
          summary:
            "区分切非 Attention 激活的 SP 与切 Attention 本身的 CP，理解 Ring Attention、Ulysses 与长序列瓶颈。",
          objectives: [
            "说清 TP、SP 与 CP 切分的对象",
            "解释 Ring Attention 如何让 K/V 在设备间循环",
            "为长上下文选择按 head 或按序列切分的方案",
          ],
          sections: [
            {
              heading: "两个容易混淆的“序列并行”",
              body: [
                "张量并行通常只切 Linear 与 Attention 的矩阵维度，LayerNorm、Dropout 等非 TP 区域仍可能保留完整激活。序列并行 SP 沿 token 维度切开这些区域，通过 ReduceScatter / AllGather 保持与 TP 的等价，从而降低冗余激活。",
                "上下文并行 CP 切的则是 Attention 计算本身。每个 rank 持有一段 Q，并在 Ring 或 All-to-All 中交换 K/V。长上下文时，Attention 的 O(S²) 工作量和激活占用才会真正分摊到多张卡。",
              ],
            },
            {
              heading: "Ring Attention 与 Ulysses",
              body: [
                "Ring Attention 让每个设备保存本段 Q，K/V 分块沿设备环旋转，每一轮计算当前 K/V 块与本地 Q 的局部 Attention，再用 online softmax 合并结果。通信与计算可以重叠，但长序列下消息轮数会增长。",
                "DeepSpeed-Ulysses 则按 Attention heads 切分，通过 all-to-all 把序列维布局转换成 head 维布局。通信量和并行策略取决于 head 数与序列长度，不能简单说哪一种永远更快。",
              ],
            },
          ],
          formula: {
            label: "长序列墙",
            expression: "Attention work ≈ O(S² · d) per sequence",
            note: "S 翻倍时原始 Attention 计算约变成四倍；FlashAttention 主要压缩中间显存，不会消除全部平方级工作量。",
          },
          takeaway:
            "SP 省非 Attention 激活，CP 分摊 Attention 计算；两者是不同切分维度，必须和 TP / DP 一起看通信拓扑。",
          practice:
            "比较 32K 序列在单卡、CP=4 与 TP=4 下的激活、通信和可用并行度，写出你优先选择 CP 或 TP 的理由。",
          quiz: {
            question: "上下文并行主要切分什么？",
            options: [
              "Attention 计算中的序列维度及其 K/V 交换",
              "只切优化器状态",
              "只切 tokenizer 词表",
            ],
            answer: 0,
            explain:
              "CP 沿序列或 head 重新分布 Attention 工作，专门应对长上下文。",
          },
        },
        {
          id: "moe-parallel",
          question: "怎样让不同专家分担相近的工作量？",
          title: "MoE、专家并行与负载均衡",
          time: 34,
          summary:
            "理解 Router、Top-K 稀疏激活、All-to-All Dispatch / Combine，以及专家负载不均为何会拖慢整个集群。",
          objectives: [
            "区分稠密 FFN 与稀疏 MoE 的计算和参数形态",
            "解释 EP 中 token 如何被路由到专家",
            "识别 All-to-All、容量因子和热点专家的风险",
          ],
          sections: [
            {
              heading: "参数更多，计算不一定更多",
              body: [
                "MoE 用多个专家 FFN 替换一个稠密 FFN，Router 为每个 token 选择 Top-K 专家。模型总参数可以很大，但每个 token 只经过少数专家，因此单 token 计算量不必随专家数线性增长。",
                "专家可以分布在不同 GPU，形成专家并行 EP。Dispatch 阶段把 token 发往目标专家，专家计算后 Combine 再将结果送回。通信量取决于 token 数、Top-K、专家放置和负载均衡。",
              ],
            },
            {
              heading: "一个热点专家会拖慢所有 rank",
              body: [
                "如果 Router 把过多 token 分给少数专家，其他 GPU 很快完成工作却只能等待热点专家，这叫 expert imbalance。容量因子、辅助负载均衡损失、动态重排和专家复制都是常见手段。",
                "EP 通常与 DP、TP、PP 组合。推理时还要关注路由的确定性、all-to-all 与计算重叠，以及专家权重是否能够按需驻留显存。",
              ],
            },
          ],
          formula: {
            label: "稀疏激活",
            expression: "Active parameters per token ≈ dense shared + K selected experts",
            note: "总参数与单 token 激活参数分离，是 MoE 的核心经济性，也是容量和通信复杂度的来源。",
          },
          takeaway:
            "MoE 不是免费的“参数量魔法”：省下的是逐 token 计算，新增的是路由、All-to-All、负载均衡和专家容量问题。",
          practice:
            "记录一次小 MoE 推理中每个专家的 token 数，绘制负载分布，并比较调整容量因子或路由温度前后的最慢 rank 时间。",
          quiz: {
            question: "MoE 中 All-to-All 主要发生在哪里？",
            options: [
              "token 被派发到专家以及结果被回收的阶段",
              "模型保存 checkpoint 时",
              "tokenizer 构建词表时",
            ],
            answer: 0,
            explain:
              "专家分布在不同设备时，token 需要跨设备 dispatch 和 combine。",
          },
        },
        {
          id: "fault-tolerance",
          question: "训练中断后需要恢复哪些状态？",
          title: "Checkpoint、故障恢复与弹性训练",
          time: 32,
          summary:
            "大训练不是一次不间断执行，而是会被硬件、软件和数据问题打断的长任务。学会设计可恢复状态。",
          objectives: [
            "区分 failure、preemption 与数据错误",
            "设计分片 checkpoint 和原子提交",
            "估算恢复时间与 checkpoint 开销",
          ],
          sections: [
            {
              heading: "保存什么才够",
              body: [
                "模型参数只是状态的一部分。完整恢复还需要优化器状态、学习率调度、step、随机数状态、数据迭代位置和并行拓扑元数据。少存一项就可能导致训练轨迹偏移或无法续跑。",
                "大型任务通常使用分片 checkpoint 并行读写。写入过程要避免半成品被误认成有效版本：先写临时目录，完成校验后再以原子 rename / metadata 提交。",
              ],
            },
            {
              heading: "故障不是罕见事件",
              body: [
                "卡数越多、任务越长，故障间隔越短。监控应覆盖节点健康、ECC、NCCL hang、数据慢节点和存储吞吐。快速替换与弹性重配置能减少停机。",
                "checkpoint 越频繁，丢失的工作越少，但写盘与 barrier 成本越高。根据 MTBF、checkpoint 时长和存储带宽选择间隔。",
              ],
            },
          ],
          formula: {
            label: "有效吞吐含故障",
            expression: "Goodput ≈ Useful Time / (Useful Time + Checkpoint + Recovery)",
            note: "频繁 checkpoint 不一定提高有效吞吐，需平衡丢失量与写入开销。",
          },
          takeaway:
            "大规模训练的可靠性来自可恢复状态、健康检查和明确的失败处理流程，而不是祈祷硬件不坏。",
          practice:
            "为一个预计运行 7 天、每小时有 1% 中断概率的任务设计 checkpoint 周期，并计算两种周期下的预期损失差异。",
          quiz: {
            question: "完整训练 checkpoint 至少还需要保存什么？",
            options: [
              "优化器状态、step、调度器和数据迭代位置",
              "只保存最终 loss 数字",
              "只保存模型参数，其他都可以重算",
            ],
            answer: 0,
            explain: "恢复应从同一点继续，需保存全部训练状态与数据位置。",
          },
        },
      ],
    },
    {
      id: "inference",
      number: "06",
      title: "大模型推理系统",
      english: "INFERENCE",
      phase: "扩到多机",
      weeks: "第 7–8 周",
      color: "#8253c5",
      description:
        "从 prefill / decode、PagedAttention、连续批处理到量化、PD 解耦与端侧推理，建立完整推理主线。",
      lessons: [
        {
          id: "prefill-decode",
          question: "首个 Token 和后续 Token 的耗时为什么不同？",
          title: "Prefill 与 Decode 的计算特征",
          time: 30,
          summary:
            "理解 TTFT、TPOT 和 tokens/s 分别由什么决定，以及为什么同一服务里两阶段需要不同的并行与调度。",
          objectives: [
            "拆解首 token 与后续 token 的耗时",
            "解释 prefill 计算密集、decode 带宽密集",
            "把用户指标映射到系统指标",
          ],
          sections: [
            {
              heading: "首 token 和持续输出",
              body: [
                "Prefill 一次处理整段输入 prompt，可以并行计算并填满大矩阵运算，常受算力限制。Decode 每次只生成一个 token，却要读取模型权重与不断增长的 KV cache，计算密度低，更容易受带宽限制。",
                "TTFT 主要包含排队与 prefill；TPOT 是后续 token 间的时间。用户说“慢”，可能是一开始慢、逐字慢、长尾抖动或中断重试，必须拆开测量。",
              ],
            },
            {
              heading: "两阶段如何影响调度",
              body: [
                "大量长 prompt 同时到达会让 prefill 抢占 GPU，导致 decode 用户卡顿；如果只优先 decode，首 token 又可能排队过久。chunked prefill、优先级队列与 PD 分离就是为此类冲突设计的。",
                "吞吐指标也要带 context：tokens/s 包含输入和输出吗？batch 多大？cache hit 多少？请求分布是什么？",
              ],
            },
          ],
          formula: {
            label: "用户延迟",
            expression: "E2E ≈ TTFT + (output_tokens − 1) × TPOT",
            note: "未计客户端、网络与后处理；实际性能要用分位数观察。",
          },
          takeaway:
            "推理系统管理两个不同 workload：prefill 像一次大并行计算，decode 像持续读取状态的低密度循环。",
          practice:
            "定义一组 prompt / output 长度分布，分别记录 TTFT、TPOT、p95 和 tokens/s，并判断瓶颈更可能在哪个阶段。",
          quiz: {
            question: "Decode 阶段通常更接近哪类瓶颈？",
            options: ["内存带宽", "海量矩阵的纯峰值算力", "磁盘 IO"],
            answer: 0,
            explain: "逐 token 输出计算量小但权重和 KV cache 读取多，常受带宽限制。",
          },
        },
        {
          id: "kv-cache",
          question: "上下文翻倍后，还能同时容纳多少请求？",
          title: "KV Cache 原理、显存计算与优化",
          time: 32,
          summary:
            "用公式算清 KV cache，理解 GQA / MQA、paged attention 与 beam search 如何放大或压缩显存。",
          objectives: [
            "手算不同模型和序列长度下的 KV cache",
            "理解 GQA 为什么减少缓存",
            "解释内存碎片与分页管理",
          ],
          sections: [
            {
              heading: "缓存的是历史 K/V",
              body: [
                "自回归生成中，历史 token 的 Key / Value 可复用，避免每个 decode step 重新计算整个前缀。代价是每个并发请求都要持续占用显存。",
                "KV cache 近似为 2 × layers × kv_heads × head_dim × sequence × batch × dtype_bytes。Multi-Query / Grouped-Query Attention 通过减少 KV heads 降低缓存。",
              ],
            },
            {
              heading: "碎片会吃掉吞吐",
              body: [
                "按最大长度预留连续块会浪费显存。PagedAttention 将 KV cache 分成固定大小 page，用间接索引拼出逻辑序列，可提高请求共享前缀和显存回收效率。",
                "请求长度越长、并发越高，KV cache 越可能先于计算能力成为瓶颈。它决定系统真实可接纳的 in-flight requests。",
              ],
            },
          ],
          formula: {
            label: "KV cache 大小",
            expression: "2 · L · Hkv · Dh · S · B · bytes",
            note: "L 为层数，Hkv 为 KV heads，Dh 为 head dimension，S 为序列长度，B 为活跃请求数。",
          },
          takeaway:
            "推理容量不只问“权重能否放下”，还要问“并发请求的 KV cache 能放下多少”。",
          practice:
            "用实验台计算：32 层、8 个 KV heads、head_dim=128、BF16、8K 上下文、32 并发时需要多少 GiB？",
          quiz: {
            question: "GQA 能降低 KV cache 的主要原因是什么？",
            options: [
              "减少了需要保存的 KV heads 数",
              "减少了 Transformer 层数",
              "让 tokenizer 不再生成 token",
            ],
            answer: 0,
            explain: "多个 query heads 共享较少的 KV heads，直接从结构上减少缓存。",
          },
        },
        {
          id: "paged-attention",
          question: "如何用不连续的显存块保存连续的上下文？",
          title: "PagedAttention 与显存管理",
          time: 36,
          summary:
            "把操作系统分页思想搬到 KV cache：逻辑块连续、物理块分散，用 Block Table、引用计数和抢占支撑高并发。",
          objectives: [
            "解释连续 KV 分配为什么产生内部与外部碎片",
            "画出逻辑块、Block Table 与物理块池的映射",
            "理解前缀共享、Copy-on-Write 与 preemption",
          ],
          sections: [
            {
              heading: "预留最大长度是一种浪费",
              body: [
                "如果每个请求按可能的最大输出长度预留一整块连续 KV cache，短请求会留下大量内部碎片，不同大小请求反复进出也会制造外部碎片。GPU 看起来显存已满，但并不代表其中的槽位都存着有效 token。",
                "PagedAttention 把每个序列拆成固定大小的逻辑 KV block，再把这些逻辑块映射到任意空闲物理 block。请求逻辑上仍然连续，Kernel 则通过 Block Table 把逻辑 token 位置翻译成物理地址。",
              ],
            },
            {
              heading: "分页带来的系统能力",
              body: [
                "固定大小 block 可以按需分配、即时回收，显存利用率提高后就能容纳更多在途请求。相同前缀的请求还可以指向共享物理块，只有写入产生分歧时再 Copy-on-Write。",
                "当空闲 block 不足时，调度器可以抢占请求、释放它的 KV，并在恢复时重算。频繁 preemption 说明并发或 KV 预算过紧，是系统在硬扛，而不是正常状态。",
              ],
            },
          ],
          formula: {
            label: "逻辑到物理",
            expression: "physical_block = block_table[floor(token_pos / block_size)]",
            note: "Block 是推理引擎的 KV 管理单位，不是 CUDA thread block；现代引擎常通过 FlashAttention / FlashInfer 等后端读取分页布局。",
          },
          takeaway:
            "PagedAttention 不是单纯的 Attention 数学技巧，而是显存分配、Attention Kernel 和请求调度三者的协同设计。",
          practice:
            "模拟 5 条长度不同的序列进入固定大小 block 池，手写 Block Table，并计算不做分页与分页后的显存占用。",
          quiz: {
            question: "PagedAttention 最直接的系统收益是什么？",
            options: [
              "降低 KV cache 碎片并提高可接纳并发",
              "完全消除 Attention 的平方计算",
              "让模型权重变成只读",
            ],
            answer: 0,
            explain:
              "分页把逻辑连续和物理连续解耦，减少浪费并为共享、回收与抢占提供基础。",
          },
        },
        {
          id: "batching-scheduler",
          question: "一个请求生成结束后，下一位用户何时能加入？",
          title: "Continuous Batching 与请求调度",
          time: 34,
          summary:
            "从静态 batch 到 continuous batching、chunked prefill 和公平队列，理解服务吞吐如何由调度器塑造。",
          objectives: [
            "区分请求级和 iteration 级批处理",
            "解释 chunked prefill 的取舍",
            "用排队与公平性视角评价调度策略",
          ],
          sections: [
            {
              heading: "不同长度的请求",
              body: [
                "静态 batch 必须等待同批所有序列结束，短请求会被长请求拖住。Continuous batching 在每个 decode iteration 重新组批，完成的请求立即释放，新请求及时插入。",
                "大 batch 提高 GPU 利用率，但也会增加每步时间、KV cache 压力与 p95 延迟。调度器需要在 throughput 与 latency 之间持续选择。",
              ],
            },
            {
              heading: "Prefill 插队问题",
              body: [
                "新 prompt 的 prefill 很重，直接插进 decode 循环会让正在输出的用户出现明显 inter-token 抖动。Chunked prefill 把长 prompt 拆成小块，与其他 decode 交错执行，让延迟更平滑。",
                "多租户场景还要考虑公平性：某条超长请求不应无限占住队列。优先级、配额、最大 batch token 数与抢占策略需要与产品 SLO 对齐。",
                "Prefix Cache 复用相同 prompt 前缀已经算过的 KV，vLLM 常用块哈希，SGLang 常用 Radix Tree。统一 token budget 则把 Prefill 与 Decode 放进同一个每步预算，让调度器可以按剩余 token 与 KV block 共同决策。",
              ],
            },
          ],
          formula: {
            label: "调度目标",
            expression: "max Throughput subject to P95(TTFT), P95(TPOT) ≤ SLO",
            note: "没有硬约束的吞吐优化很容易牺牲用户体验。",
          },
          takeaway:
            "推理调度器本质是一个在显存、算力、队列和公平性之间做动态分配的实时系统。",
          practice:
            "固定输出长度相同，混合 10% 超长 prompt，比较开启 / 关闭 chunked prefill 的 TTFT 与 TPOT 分位数。",
          quiz: {
            question: "Continuous batching 的关键特点是什么？",
            options: [
              "每次 iteration 都能加入新请求并释放已完成请求",
              "所有请求必须等最长请求结束",
              "只允许 batch size 为 1",
            ],
            answer: 0,
            explain: "它按迭代动态组批，减少等待并提高设备利用率。",
          },
        },
        {
          id: "pd-disaggregation",
          question: "何时复用公共前缀，何时拆开 Prefill 与 Decode？",
          title: "Prefix Cache、RadixAttention 与 PD 分离",
          time: 34,
          summary:
            "当长 prompt 的 Prefill 干扰持续 Decode，把两个阶段拆到独立资源池，并重新计算 KV 传输、调度与成本。",
          objectives: [
            "用 TTFT 与 TPOT 量化两阶段互相干扰",
            "解释 PD 分离如何让两个阶段选择不同并行策略",
            "估算 KV cache 传输成本与 GPU 池配比",
          ],
          sections: [
            {
              heading: "前缀复用与 RadixAttention",
              body: [
                "假设两次请求共享 2000 个系统提示词 Token，后面各有 100 个不同的 Token。若匹配的 KV 仍在缓存中且模型、适配器和位置等条件一致，第二次请求就能跳过已缓存前缀的计算。新位置仍需关注前缀，后续生成也仍要读这些 KV。",
                "SGLang 的 RadixAttention 用基数树组织 Token 前缀。请求沿树寻找最长可复用前缀，再计算分叉后的新部分。缓存未命中时，长输入仍可能干扰其他请求的生成，这时才需要进一步考虑分块预填充或资源池拆分。",
              ],
            },
            {
              heading: "混合批处理的两难",
              body: [
                "长 prompt 同时到达会触发较重的 Prefill，挤占正在 Decode 的请求，使 TPOT 和尾延迟出现尖刺；如果过度优先 Decode，长 prompt 的首 token 又可能排队过久。两类 workload 混在同一资源池，限制了各自的最优 batch 与并行方式。",
                "Prefill / Decode 解耦把两个阶段放到不同实例。Prefill 池更偏计算与大 batch，Decode 池更关注内存带宽、KV 容量和稳定 TPOT。代价是两套权重、跨网络传输 KV、复杂路由和负载不均。",
              ],
            },
            {
              heading: "优化目标变成 Goodput",
              body: [
                "解耦不是为了提高裸 tokens/s，而是在给定 TTFT / TPOT SLO 下让更多请求按时完成。调度器需要根据队列、KV 可用量与网络带宽动态决定路由和资源配比。",
                "DistServe、Splitwise 等研究给出不同放置思路：一个强调阶段分别搜索并行与放置，另一个强调把机器池按阶段划分。真实系统还要考虑请求分布、突发流量、KV connector 与故障隔离。",
              ],
            },
          ],
          formula: {
            label: "KV 迁移下限",
            expression: "Ttransfer ≥ KV bytes / effective network bandwidth",
            note: "KV 还要计入序列化、连接器、拥塞与目标端显存排队，因此有效时间常高于纯带宽下界。",
          },
          takeaway:
            "PD 解耦用额外权重、网络传输与调度复杂度，换取阶段隔离和更好的 Goodput；只有混合负载确实互相干扰时才值得。",
          practice:
            "设计一个 10% 长 prompt、90% 短输出的流量场景，分别计算混合与 PD 分离的 TTFT / TPOT SLO 达成率。",
          quiz: {
            question: "PD 解耦最直接增加了什么成本？",
            options: [
              "额外模型实例与 KV cache 跨节点传输",
              "tokenizer 的字典大小",
              "模型训练数据量",
            ],
            answer: 0,
            explain:
              "两个池都要部署模型，且请求状态要从 Prefill 迁移到 Decode。",
          },
        },
        {
          id: "inference-optimizations",
          question: "怎样减少权重读取，或一次验证多个候选 Token？",
          title: "模型量化与推测解码",
          time: 36,
          summary:
            "建立推理优化工具箱：改精度、改采样方式、改并行结构，以及每种方法的收益、风险和验证方式。",
          objectives: [
            "解释权重量化、KV 量化与激活量化的差异",
            "理解 speculative decoding 的接受率条件",
            "判断 PD 分离适合的流量形态",
          ],
          sections: [
            {
              heading: "量化优化什么",
              body: [
                "量化用更低比特表示权重 / 激活 / KV，减少显存和带宽，部分硬件还能提升低精度矩阵吞吐。代价是精度下降、校准成本、反量化开销和算子兼容性。",
                "推理瓶颈在带宽时，权重量化收益明显；如果 decode 被调度或网络卡住，量化可能不会改善端到端指标。必须测目标模型与真实数据。",
                "常见路线包括 W8A8、Weight-only INT4、FP8 与块级 FP4。先判断权重还是 KV 省显存，再决定 PTQ / QAT、量化粒度与 Kernel；不能只比较平均困惑度，还要覆盖业务输入与长上下文。",
              ],
            },
            {
              heading: "更大胆的结构优化",
              body: [
                "Speculative decoding 先用小模型或额外 heads 草拟多个 token，再由大模型一次验证；接受率高、验证并行充分时才加速。",
                "PD 分离把 prefill 与 decode 放到不同资源池，避免长 prompt 干扰持续输出，也让两阶段分别扩缩容。代价是 KV cache 传输、复杂调度和更多部署单元。",
              ],
            },
          ],
          formula: {
            label: "推测解码期望",
            expression: "Speedup depends on accepted tokens per verification step",
            note: "草稿模型太慢、接受率太低或验证 batch 太小，都会吞掉收益。",
          },
          takeaway:
            "每种推理优化都在改一类约束：带宽、计算、缓存或资源隔离。先定位瓶颈，再选工具。",
          practice:
            "为同一 7B 模型比较 FP16 与 4-bit 权重量化的显存、tokens/s、输出质量，并分开报告 prefill 与 decode。",
          quiz: {
            question: "Speculative decoding 加速成立的重要条件是什么？",
            options: [
              "草稿 token 有足够高的接受率",
              "输出必须完全随机",
              "GPU 显存必须更大",
            ],
            answer: 0,
            explain: "接受率低会导致验证浪费，无法形成稳定加速。",
          },
        },
        {
          id: "edge-inference",
          question: "内存和带宽有限的设备能运行多大的模型？",
          title: "llama.cpp、端侧推理与异构计算",
          time: 30,
          summary:
            "从数据中心转向手机、PC 与嵌入式设备：显存、功耗、硬件碎片化和运行时兼容会改变整个优化目标。",
          objectives: [
            "列出端侧推理的容量、功耗、碎片化与生命周期约束",
            "比较 CPU、GPU、NPU 与 DSP 的执行特点",
            "用固定设备协议做可复现的端侧 benchmark",
          ],
          sections: [
            {
              heading: "端侧没有“一张大卡”",
              body: [
                "端侧设备通常缺少独立 HBM，权重、KV cache 与运行时共享系统内存，还要承担功耗、散热和其他应用的竞争。模型必须从训练框架导出为受支持的图格式，并经过量化、算子替换与内存规划。",
                "CPU 兼容性最好，GPU 并行度高但数据搬运昂贵，NPU 能效高却对算子边界和量化格式更敏感。一个模型能在桌面 CUDA 上运行，不代表它可以直接部署到手机或车载 SoC。",
              ],
            },
            {
              heading: "端侧 benchmark 要固定在设备上",
              body: [
                "性能必须报告设备型号、OS、运行时、模型格式、线程数、功耗模式、冷启动与热启动。只看一次桌面模拟结果没有意义。",
                "第一阶段测量模型加载、首 token 与稳定解码；第二阶段观察温度升高和长时间运行后的降频。若 NPU 比 CPU 还慢，先检查不支持的算子是否被频繁回退。",
              ],
            },
          ],
          formula: {
            label: "权重下限",
            expression: "Weight bytes ≈ parameters × bits_per_parameter / 8",
            note: "运行时 workspace、KV cache、激活和设备内存碎片还要另算。",
          },
          takeaway:
            "云端推理优化追求吞吐与 SLO，端侧推理先受容量、功耗与兼容性约束；最终选择是硬件、格式、运行时和模型共同决定的。",
          practice:
            "选一个能导出的小模型，记录桌面 PyTorch、ExecuTorch/XNNPACK 或 llama.cpp 的输出一致性、首 token 时间、峰值内存与稳定 tokens/s。",
          quiz: {
            question: "端侧 benchmark 最不能省略的上下文是什么？",
            options: [
              "设备、OS、运行时、模型格式和功耗模式",
              "GPU 机架编号",
              "训练数据集的 GitHub stars",
            ],
            answer: 0,
            explain:
              "端侧性能高度依赖设备、格式、线程、温度与运行时版本。",
          },
        },
      ],
    },
    {
      id: "production",
      number: "07",
      title: "生产级 AI 系统",
      english: "SERVE & OPERATE",
      phase: "送到生产",
      weeks: "第 8–10 周",
      color: "#347b4d",
      description:
        "把模型 engine 变成可靠服务：运行时、网关、自动扩缩、可观测性、成本、网络和存储。",
      lessons: [
        {
          id: "runtime-serving",
          question: "推理引擎、网关和模型服务各负责什么？",
          title: "从推理引擎到模型服务",
          time: 28,
          summary:
            "理解模型 runtime 与业务服务的职责分界：一个管执行，一个管身份、路由、限流与协议。",
          objectives: [
            "区分 engine 与 gateway 的职责",
            "列出服务上线的最小接口",
            "理解流式协议与取消请求",
          ],
          sections: [
            {
              heading: "Engine 不等于产品服务",
              body: [
                "推理引擎负责模型加载、内存管理、batch、scheduler 与 kernel 执行，例如 vLLM、TensorRT-LLM、SGLang 等。产品服务还要处理鉴权、租户配额、内容安全、请求编排、日志与 SLA。",
                "把二者解耦，才能独立升级模型、切换硬件和做 A/B。网关应尽量轻量，不重复 engine 的调度。",
              ],
            },
            {
              heading: "流式输出的系统细节",
              body: [
                "流式响应要求保持长连接、正确处理背压、客户端断开与请求取消。用户离开后若不取消生成，会浪费 GPU 与 KV cache。",
                "接口至少需要 request id、模型版本、token 数、finish reason、错误码和可用性状态，以便追踪和计费。",
              ],
            },
          ],
          formula: {
            label: "职责分离",
            expression: "Gateway: auth / routing / quota → Engine: schedule / compute / cache",
            note: "清晰边界让扩展、观测和故障隔离更容易。",
          },
          takeaway:
            "部署一个模型只是开始；生产服务要负责从请求进入到 token 返回的完整生命周期。",
          practice:
            "写出一份最小推理 API 契约，包含输入、流式输出、取消、错误、token 计数与模型版本。",
          quiz: {
            question: "哪项最应该由业务网关而非 GPU engine 负责？",
            options: ["鉴权、租户配额与路由", "kernel 调度", "KV cache 分页"],
            answer: 0,
            explain: "网关处理产品与访问控制，engine 专注模型执行。",
          },
        },
        {
          id: "autoscaling",
          question: "突发流量到达时怎样减少排队和冷启动？",
          title: "请求路由、负载均衡与弹性扩缩容",
          time: 30,
          summary:
            "GPU 扩缩容不像普通 Web 服务：模型加载慢、实例重、缓存状态有粘性。设计稳定的弹性策略。",
          objectives: [
            "识别 GPU 服务的扩容信号",
            "理解冷启动与模型加载成本",
            "设计前缀缓存感知的路由",
          ],
          sections: [
            {
              heading: "Queue 是比 CPU 更直接的信号",
              body: [
                "GPU 服务应关注 pending requests、KV cache 使用率、prefill / decode 排队时间和 batch 饱和程度。仅按 CPU 或 GPU utilization 扩容可能太晚，因为高利用率并不总等于有剩余 goodput。",
                "模型权重加载、编译和 warmup 让新 GPU 实例需要较长时间才能接流量。扩容必须提前于饱和，或使用保持最小热池。",
              ],
            },
            {
              heading: "有状态缓存的路由",
              body: [
                "前缀缓存可让相似 prompt 复用计算，但缓存存在某实例内存中。按前缀哈希做 sticky routing 能提升命中率，同时要防止热点与故障粘性。",
                "缩容时，应优先选择低利用率和低缓存价值实例，并能安全迁移或丢弃 KV cache。扩缩容策略要与 SLO 和成本目标联动。",
              ],
            },
          ],
          formula: {
            label: "扩容提前量",
            expression: "Lead Time > model load + warmup + readiness + routing propagation",
            note: "扩容信号必须比最终饱和更早触发。",
          },
          takeaway:
            "GPU 自动扩缩的难点是重实例、慢启动和有状态缓存，而非简单增减副本。",
          practice:
            "记录一次新实例从创建到可处理首个请求的完整耗时，并拆成下载、加载、编译、warmup 与注册。",
          quiz: {
            question: "为什么 GPU 服务不能只按平均利用率扩容？",
            options: [
              "排队、KV cache 与慢启动可能让扩容错过 SLO",
              "GPU 没有利用率指标",
              "扩缩容只能手动完成",
            ],
            answer: 0,
            explain: "GPU 利用率高可能是健康吞吐，也可能是排队；扩容又慢，需要更直接的队列与缓存信号。",
          },
        },
        {
          id: "observability",
          question: "如何区分排队、计算和网络造成的长尾延迟？",
          title: "可观测性、性能监控与故障诊断",
          time: 30,
          summary:
            "从 metrics、logs、traces 到 profiler，建立能定位请求慢点与 GPU 瓶颈的证据体系。",
          objectives: [
            "定义 RED / USE 风格的推理指标",
            "关联请求链路与 GPU workload",
            "设计可执行的告警和 runbook",
          ],
          sections: [
            {
              heading: "三层观测",
              body: [
                "Metrics 适合看趋势与告警：RPS、错误率、TTFT、TPOT、队列、KV cache、batch、GPU 利用率、功耗和温度。Logs 记录结构化事件；Traces 串起网关、排队、prefill、decode 与后处理阶段。",
                "Profiler 用于短期深挖具体 kernel 与通信，不应常驻采集全部请求。把 request id 作为关联键，才能从慢请求跳到对应的 execution trace。",
              ],
            },
            {
              heading: "告警必须对应行动",
              body: [
                "只有“GPU 利用率 90%”并不适合直接告警，可能是健康状态。更有效的是 p95 TTFT 超过 SLO、队列持续增长、NCCL 超时增加、KV cache 接近上限导致驱逐等。",
                "每个关键告警都应有 runbook：先检查什么、如何判断租户热点、何时扩容、何时降级或回滚模型版本。",
              ],
            },
          ],
          formula: {
            label: "窗口化指标",
            expression: "SLO compliance = requests meeting target / total valid requests",
            note: "按时间窗口、模型版本与租户维度观察，避免全局平均掩盖局部故障。",
          },
          takeaway:
            "可观测性的目标不是堆仪表盘，而是让值班者在五分钟内知道“哪里坏了、影响谁、下一步做什么”。",
          practice:
            "为推理服务画一个故障排查树：TTFT 高时，依次检查网关 / 队列 / prefill / 网络 / GPU 哪些证据。",
          quiz: {
            question: "最适合串起一次慢请求经过各阶段的观测信号是？",
            options: ["带 request id 的分布式 trace", "仅 GPU 温度", "单个模型的参数数量"],
            answer: 0,
            explain: "Trace 能把网关、排队、推理阶段串联起来，定位端到端瓶颈。",
          },
        },
        {
          id: "cost-capacity",
          question: "如何在满足延迟目标的前提下估算服务成本？",
          title: "GPU 成本、容量规划与每百万 Token 成本",
          time: 30,
          summary:
            "把 GPU 小时、tokens、SLO 和利用率放进同一张经济账，做能解释给产品和财务的容量规划。",
          objectives: [
            "计算每百万 token 的基础设施成本",
            "区分利用率与有效利用率",
            "用 scenario planning 做容量边界",
          ],
          sections: [
            {
              heading: "从卡数到成本",
              body: [
                "GPU 成本要包含采购或租赁、网络、存储、电力、闲置与运维，再分摊到有效 token 或请求。只看“每 GPU 每小时多少钱”会忽略利用率和 SLO。",
                "提高 batch 可提高吞吐和降低单位 token 成本，但可能增加延迟、缓存压力与失败重试。单位经济学必须与质量目标一起看。",
              ],
            },
            {
              heading: "做三种容量场景",
              body: [
                "至少准备 baseline、peak 和 stress 三种流量场景：平均并发、业务峰值、突发 + 实例故障。为每种场景计算所需 GPU、排队风险、成本和降级方案。",
                "容量不是固定数字，而是时间函数。模型升级、prompt 变长、上下文窗口扩大、用户增长都会改变 KV cache 与 prefill 占比。",
              ],
            },
          ],
          formula: {
            label: "单位成本",
            expression: "Cost per 1M tokens = total GPU-hour cost / accepted output tokens × 1M",
            note: "同时报告输入 token、输出 token、利用率、失败率和 SLO。",
          },
          takeaway:
            "AI Infra 的最终优化目标不是最高 tokens/s，而是在业务 SLO 下获得最低的可靠单位成本。",
          practice:
            "基于你的压测结果计算每百万输出 token 成本，并模拟流量翻倍、上下文翻倍、10% 卡故障三种变化。",
          quiz: {
            question: "哪个指标最能反映基础设施的经济效率？",
            options: [
              "满足 SLO 的有效 token 单位成本",
              "单卡理论 TFLOPS",
              "GPU 风扇转速",
            ],
            answer: 0,
            explain: "成本应与有效交付及服务质量绑定，不能只看硬件峰值。",
          },
        },
      ],
    },
    {
      id: "capstone",
      number: "08",
      title: "集群与工程实践",
      english: "CAPSTONE",
      phase: "送到生产",
      weeks: "第 9–10 周",
      color: "#68790b",
      description:
        "把存储、网络、安全和基准测试串起来，最终完成一个可量化、可复现、可写进作品集的 AI Infra 项目。",
      lessons: [
        {
          id: "cluster-storage",
          question: "怎样避免昂贵的 GPU 空等训练数据？",
          title: "GPU 集群、分布式存储与数据加载",
          time: 30,
          summary:
            "快速 GPU 也可能被慢数据拖死。理解共享存储、数据管线、样本分片和节点本地缓存。",
          objectives: [
            "定位 dataloader 导致的 GPU 空转",
            "理解对象存储与并行文件系统差异",
            "设计可扩展的数据分片与缓存",
          ],
          sections: [
            {
              heading: "别让 GPU 等数据",
              body: [
                "大规模训练经常读取海量小文件，元数据操作和随机 IO 会放大开销。样本打包、顺序读、本地 SSD 缓存和预取能减少 GPU 等待。",
                "dataloader 的 worker 数不是越多越好；CPU、内存、IO 和预处理复杂度都需要匹配。用每条样本耗时分位数和等待时长定位慢点。",
              ],
            },
            {
              heading: "样本如何分给 worker",
              body: [
                "分布式 sampler 要保证 epoch 不重复不遗漏，同时支持 checkpoint 从中间恢复。数据分片应与节点放置、存储路径和 rank 数量变化兼容。",
                "对象存储适合持久化原始数据，并行文件系统适合高吞吐随机访问，本地 NVMe 适合缓存。数据生命周期需要综合考虑成本、一致性、缓存失效。",
              ],
            },
          ],
          formula: {
            label: "喂数下限",
            expression: "Required Data BW = samples/s × average sample bytes",
            note: "预处理与解压可能让所需原始字节远高于最终 tensor 字节。",
          },
          takeaway:
            "训练集群是一个完整的供给系统，计算之前的数据链路经常决定真实吞吐。",
          practice:
            "记录一个真实 dataloader 的 batch 等待时间、worker CPU 和存储吞吐，画出数据从存储到 GPU 的路径。",
          quiz: {
            question: "GPU 利用率周期性下降且 dataloader 等待很高，优先解决什么？",
            options: ["数据预取、样本格式与存储吞吐", "Tensor Core 的 MMA tile", "增加模型层数"],
            answer: 0,
            explain: "GPU 周期性等批通常是数据供给问题。",
          },
        },
        {
          id: "cluster-network-security",
          question: "多任务共享集群时如何分配 GPU 和网络资源？",
          title: "Kubernetes、Ray、Slurm 与资源调度",
          time: 30,
          summary:
            "理解集群调度器、RDMA / InfiniBand、多租户与模型供应链风险，知道“越快”之外还要“安全可控”。",
          objectives: [
            "理解 GPU 调度与 gang scheduling",
            "区分控制面与数据面安全",
            "列出模型服务的主要攻击面",
          ],
          sections: [
            {
              heading: "调度器如何分配 GPU",
              body: [
                "Slurm 常用于批量训练，作业提交时声明节点、GPU 数量与时限。Kubernetes 将声明 GPU 资源的 Pod 分配到合适节点。Ray 则在已有集群中按任务或 Actor 的逻辑资源需求分配工作，可以运行在 Kubernetes 上。部署时要区分哪一层取得物理资源，哪一层在已分配资源内安排计算。",
                "训练任务需要多个 GPU、较高网络亲和性和同时启动，因此常使用 gang scheduling 避免部分资源到位后长时间等待。拓扑感知调度能减少跨交换机通信。",
                "多租户需要配额、优先级、隔离和抢占。公平使用 GPU 不只是分配显存，还包括网络、存储与队列容量。",
              ],
            },
            {
              heading: "安全与数据面",
              body: [
                "控制面包含账号、镜像、密钥、模型注册和审计；数据面包含推理请求、KV cache、激活、权重文件与网络传输。模型权重和 prompt 都可能包含敏感信息。",
                "上线时考虑最小权限、镜像与依赖扫描、模型来源验证、请求注入、日志脱敏、租户隔离和网络策略。性能优化不能绕过安全边界。",
              ],
            },
          ],
          formula: {
            label: "集群资源",
            expression: "Job = GPU request + topology + storage + network + priority",
            note: "只调度 GPU 数而不考虑拓扑与同伴状态，会产生大量等待。",
          },
          takeaway:
            "生产集群要在性能、公平、隔离、安全和可运营性之间找平衡。",
          practice:
            "为一个多租户推理平台列出 6 项安全控制，并标注每项位于控制面还是数据面。",
          quiz: {
            question: "Gang scheduling 主要避免什么？",
            options: [
              "部分任务资源已分配但无法一起启动，造成长期占用",
              "所有任务同时完成",
              "GPU 网络带宽无限增加",
            ],
            answer: 0,
            explain: "训练作业需要全部关键资源同时到位，否则已到资源会空等。",
          },
        },
        {
          id: "benchmark-method",
          question: "怎样让两组吞吐和延迟数据可以公平比较？",
          title: "如何设计可信的 Benchmark",
          time: 34,
          summary:
            "设计不被数字欺骗的 benchmark：固定 workload、做 warmup、报告分位数、保存配置并做消融。",
          objectives: [
            "设计公平的 A/B 性能实验",
            "正确选择 warmup、样本量与 percentile",
            "把 benchmark 结果写成可复现报告",
          ],
          sections: [
            {
              heading: "固定变量",
              body: [
                "任何 benchmark 都要记录模型、tokenizer、精度、batch、输入输出长度分布、并发、GPU 型号、驱动、软件版本、clock 与开关。否则两个漂亮数字之间不可比较。",
                "测量前做 warmup，以排除加载、JIT 与缓存预热。多次重复，报告中位数、p95、p99 与方差；对容量测试还要包括错误率和超时。",
              ],
            },
            {
              heading: "从数字到结论",
              body: [
                "做消融时一次只改一个变量，例如只开 continuous batching、只改 chunk size、只换量化版本。若多个变量一起动，收益无法归因。",
                "最终报告应该包含“配置 / workload / 结果 / 解释 / 局限”。让任何人都能按脚本重现，才是真正的工程结论。",
                "把关键指标写成回归门禁：例如 TPOT p95 退化超过 5% 阻止合并，峰值显存上涨超过 10% 必须附分析。Benchmark 只有进入持续集成，才不会在后续提交中悄悄退化。",
              ],
            },
          ],
          formula: {
            label: "Benchmark 记录",
            expression: "Version + Workload + Warmup + Repeated Runs + Percentiles + Cost",
            note: "没有上下文的 tokens/s 没有工程意义。",
          },
          takeaway:
            "可靠 benchmark 的核心是控制变量、重复测量和解释差异，而不是追求一个更大但不可解释的数字。",
          practice:
            "为你的推理实验写一张 benchmark card：固定配置、请求分布、3 个核心指标、2 个对照版本、已知限制。",
          quiz: {
            question: "公平比较两个推理配置时，最不应该发生什么？",
            options: [
              "同时改变量化、batch 和请求分布却不记录",
              "固定模型与输入分布",
              "重复测量并报告分位数",
            ],
            answer: 0,
            explain: "多个变量同时变化会让收益与问题无法归因。",
          },
        },
        {
          id: "graduation",
          question: "如何从部署、压测和成本分析得到上线建议？",
          title: "毕业项目：从零搭建大模型推理服务",
          time: 120,
          summary:
            "把课程知识收束为一个端到端项目：容量估算、部署、压测、性能剖析、成本分析与技术复盘。",
          objectives: [
            "独立完成一个可运行推理服务",
            "产出有证据的性能与成本报告",
            "形成可复用的 AI Infra 工程方法论",
          ],
          sections: [
            {
              heading: "推荐题目",
              body: [
                "选择一个可访问的 7B–8B 开源模型，在单卡或多卡上部署 vLLM / SGLang / TensorRT-LLM。设计聊天、摘要或代码补全三类 workload 之一，先做容量估算，再实际压测。",
                "至少保留两个对照版本，例如 continuous batching 开 / 关、不同 max batch tokens、不同量化精度或 chunked prefill 开 / 关。记录端到端 TTFT、TPOT、tokens/s、显存和单位成本。",
              ],
            },
            {
              heading: "最终交付",
              body: [
                "提交一个 Git 仓库：环境与启动脚本、请求生成器、压测脚本、指标导出、2–3 张关键图表和分析文档。文档要解释为什么出现瓶颈，以及下一步还能怎样验证。",
                "不要只放 dashboard 截图。把观测、假设、改动、对照结果和局限写成一条完整证据链，这会比“跑通模型”更接近真实 AI Infra 工作。",
              ],
            },
          ],
          formula: {
            label: "毕业标准",
            expression: "Reproducible + Measured + Explained + Cost-aware",
            note: "可复现、可测量、能解释、有成本意识，是项目进入作品集的最低门槛。",
          },
          takeaway:
            "你已经拥有从 workload 估算到生产压测的完整工具箱。真正拉开差距的，是持续用证据修正系统直觉。",
          practice:
            "按“问题—假设—配置—结果—解释—局限”写一份 1500 字复盘，并让不熟悉该项目的人能按仓库复现实验。",
          quiz: {
            question: "一个优秀的 AI Infra 毕业项目最需要证明什么？",
            options: [
              "能复现并用测量证据解释性能与成本取舍",
              "只展示最高 GPU 利用率截图",
              "使用了最多的框架",
            ],
            answer: 0,
            explain: "工程价值来自可复现的系统实验和清晰的因果解释。",
          },
        },
      ],
    },
  ],

  projects: [
    {
      id: "roofline-report",
      index: "P01",
      title: "GPU 性能剖析报告",
      level: "基础 · 4–6 小时",
      description:
        "从时间线到 kernel，解释一个小模型为什么快或慢，形成第一份可展示的性能证据。",
      deliverable: "一份含 profiler 截图、Roofline 判断和优化前后对照的报告。",
      tasks: [
        "跑通一个固定形状的 Transformer block",
        "用 Nsight Systems 截取稳定 step",
        "列出 top 5 kernel 与 GPU gap",
        "计算主要 kernel 的算术强度",
        "做一个单变量优化并重测",
        "写 800 字结果与局限",
      ],
    },
    {
      id: "scale-training",
      index: "P02",
      title: "多卡训练容量方案",
      level: "进阶 · 1–2 天",
      description:
        "不一定要真的训练大模型，但必须能把显存、通信和并行的账算清楚并做小规模验证。",
      deliverable: "一份 1B / 7B 模型的并行策略、显存预算与 NCCL 微基准报告。",
      tasks: [
        "写出参数量与训练 state 预算",
        "计算 8 卡 DDP 与 FSDP 方案差异",
        "估算 TP / PP 的通信模式和气泡",
        "跑 NCCL all-reduce 微基准",
        "用小模型验证 sharding 可启动",
        "给出 64 卡扩展方案与风险",
      ],
    },
    {
      id: "serve-7b",
      index: "P03",
      title: "7B 模型推理服务",
      level: "作品集 · 3–5 天",
      description:
        "部署、压测、观测和算钱，把“会推理”推进成“能服务”。",
      deliverable: "可复现仓库、benchmark card、三张图表和 1500 字技术复盘。",
      tasks: [
        "选择一个 7B 级开源模型",
        "设计三类请求的长度分布",
        "部署 vLLM / SGLang / TRT-LLM",
        "压测并记录 TTFT / TPOT / 吞吐",
        "比较两个关键配置的收益",
        "计算每百万 token 成本",
        "补全监控与取消请求",
        "形成可复现 README",
      ],
    },
  ],

  githubSnapshotDate: "2026-11-28",

  githubProjects: [
    {
      id: "pytorch",
      repo: "pytorch/pytorch",
      title: "PyTorch",
      category: "基础框架",
      stars: 105707,
      starsLabel: "105.7k",
      language: "Python / C++",
      license: "NOASSERTION",
      level: "起点",
      why: "从 Tensor、autograd 一直看到 CUDA 后端实现，是理解训练框架与分布式 API 的主干参考。",
      readNext: "先看 `benchmarks/` 和 `torch/distributed/`，再顺着一次前向理解 dispatcher 与后端算子。",
      tags: ["Tensor", "DDP", "CUDA"],
      lessons: [
        "foundations/systems-map",
        "foundations/pytorch-stack",
        "foundations/workload-math",
        "gpu/cuda-execution",
        "gpu/profile-first",
        "performance/gemm",
        "performance/operator-fusion",
        "performance/compilation",
        "training/training-step",
        "training/mixed-precision",
        "training/ddp",
        "training/zero-fsdp",
      ],
    },
    {
      id: "transformers",
      repo: "huggingface/transformers",
      title: "Transformers",
      category: "模型系统",
      stars: 169327,
      starsLabel: "169.3k",
      language: "Python",
      license: "Apache-2.0",
      level: "对照阅读",
      why: "最常用的 Transformer 模型定义与 generation / cache 接口实现，适合把数学结构和工程代码对应起来。",
      readNext: "从 `src/transformers/generation/` 和一个熟悉模型的 `modeling_*.py` 开始，不尝试通读全仓。",
      tags: ["Attention", "Generation", "Cache"],
      lessons: [
        "foundations/systems-map",
        "foundations/pytorch-stack",
        "inference/prefill-decode",
        "inference/kv-cache",
      ],
    },
    {
      id: "deepspeed",
      repo: "deepspeedai/DeepSpeed",
      title: "DeepSpeed",
      category: "分布式训练",
      stars: 43371,
      starsLabel: "43.4k",
      language: "Python / C++",
      license: "Apache-2.0",
      level: "进阶",
      why: "ZeRO-1/2/3、offload 与训练优化的成熟实现，是理解“状态分片换显存”的主力项目。",
      readNext: "对照 `examples/zero` 与 ZeRO runtime 源码，先算清参数、梯度和优化器状态各自何时通信。",
      tags: ["ZeRO", "Sharding", "Offload"],
      lessons: [
        "training/training-step",
        "training/mixed-precision",
        "training/ddp",
        "training/zero-fsdp",
        "training/tensor-pipeline",
        "distributed/sequence-context-parallel",
        "distributed/moe-parallel",
        "distributed/overlap",
        "distributed/fault-tolerance",
      ],
    },
    {
      id: "megatron",
      repo: "NVIDIA/Megatron-LM",
      title: "Megatron-LM",
      category: "分布式训练",
      stars: 18575,
      starsLabel: "18.6k",
      language: "Python / CUDA",
      license: "NOASSERTION",
      level: "进阶",
      why: "大规模 Transformer 训练、TP / PP / EP 与高性能 Transformer block 的经典实现。",
      readNext: "从 `megatron/core/parallel_state` 和模型并行配置入口看起，配合 examples 跑一个小配置。",
      tags: ["TP", "PP", "MoE"],
      lessons: [
        "training/tensor-pipeline",
        "training/mixed-precision",
        "training/zero-fsdp",
        "distributed/sequence-context-parallel",
        "distributed/moe-parallel",
        "distributed/overlap",
      ],
    },
    {
      id: "nccl",
      repo: "NVIDIA/nccl",
      title: "NCCL",
      category: "通信",
      stars: 5266,
      starsLabel: "5.3k",
      language: "C++ / CUDA",
      license: "NOASSERTION",
      level: "源码进阶",
      why: "GPU 集合通信的事实标准实现。项目不大，但能把 all-reduce、拓扑和 bus bandwidth 变成可读代码。",
      readNext: "先用 `nccl-tests` 做基准，再读 device collective 与 transport 目录，不必从编译宏开始。",
      tags: ["AllReduce", "NVLink", "Topology"],
      lessons: [
        "foundations/hardware-landscape",
        "distributed/collectives",
        "distributed/topology",
        "distributed/overlap",
        "capstone/cluster-network-security",
      ],
    },
    {
      id: "flash-attention",
      repo: "Dao-AILab/flash-attention",
      title: "FlashAttention",
      category: "Kernel",
      stars: 25357,
      starsLabel: "25.4k",
      language: "Python / CUDA",
      license: "BSD-3-Clause",
      level: "源码进阶",
      why: "IO-aware Attention 的代表实现，能直接看到 tiling、online softmax 与 backward 如何落地。",
      readNext: "先读 README 的 benchmark 与接口，再看 `csrc/flash_attn`，最后阅读论文中的 IO 复杂度。",
      tags: ["FlashAttention", "Online Softmax", "HBM"],
      lessons: [
        "gpu/memory-hierarchy",
        "gpu/reduction-softmax",
        "gpu/roofline",
        "performance/flash-attention",
      ],
    },
    {
      id: "triton",
      repo: "triton-lang/triton",
      title: "Triton",
      category: "Kernel",
      stars: 20658,
      starsLabel: "20.7k",
      language: "MLIR / Python",
      license: "MIT",
      level: "动手项目",
      why: "以 Python 表达 GPU kernel 并进入现代编译栈，适合从 fused softmax、matmul tutorial 上手。",
      readNext: "先完成 `python/tutorials` 的 matmul 与 fused attention，再观察编译后的 PTX / TTGIR。",
      tags: ["Compiler", "Triton Kernel", "TorchInductor"],
      lessons: [
        "gpu/cuda-execution",
        "gpu/memory-hierarchy",
        "gpu/roofline",
        "performance/gemm",
        "performance/operator-fusion",
        "performance/compilation",
        "gpu/reduction-softmax",
      ],
    },
    {
      id: "transformer-engine",
      repo: "NVIDIA/TransformerEngine",
      title: "Transformer Engine",
      category: "Kernel",
      stars: 3621,
      starsLabel: "3.6k",
      language: "Python / CUDA",
      license: "Apache-2.0",
      level: "精度进阶",
      why: "面向 NVIDIA 新架构的 FP8 / FP4 Transformer 加速库，适合研究低精度训练和推理。",
      readNext: "从 FP8 autocast 和 Linear / LayerNorm 接口开始，先记录精度、显存与吞吐，再阅读底层 kernel。",
      tags: ["FP8", "FP4", "Mixed Precision"],
      lessons: [
        "foundations/hardware-landscape",
        "training/mixed-precision",
        "performance/gemm",
        "performance/operator-fusion",
        "inference/inference-optimizations",
      ],
    },
    {
      id: "ray",
      repo: "ray-project/ray",
      title: "Ray",
      category: "集群与服务",
      stars: 44397,
      starsLabel: "44.4k",
      language: "Python / C++",
      license: "Apache-2.0",
      level: "进阶",
      why: "分布式任务运行时与 Ray Serve，把资源调度、Actor、服务部署和自动扩缩放进同一套系统。",
      readNext: "从 `python/ray/serve/examples` 部署一个小模型，再观察 replica、queue 和 autoscaling 指标。",
      tags: ["Scheduler", "Ray Serve", "Autoscaling"],
      lessons: [
        "distributed/collectives",
        "distributed/moe-parallel",
        "distributed/fault-tolerance",
        "production/autoscaling",
        "production/observability",
        "capstone/cluster-storage",
        "capstone/cluster-network-security",
      ],
    },
    {
      id: "skypilot",
      repo: "skypilot-org/skypilot",
      title: "SkyPilot",
      category: "集群与服务",
      stars: 10899,
      starsLabel: "10.9k",
      language: "Python",
      license: "Apache-2.0",
      level: "动手项目",
      why: "用统一接口调度多云 GPU 与集群任务，适合理解容量、配额、启动和集群生命周期。",
      readNext: "先跑一个单机 YAML，再把任务扩到多节点；重点看 provision、retry 和 spot recovery 日志。",
      tags: ["Provisioning", "Multi-cloud", "Spot"],
      lessons: [
        "production/autoscaling",
        "production/cost-capacity",
        "capstone/cluster-storage",
        "capstone/cluster-network-security",
      ],
    },
    {
      id: "vllm",
      repo: "vllm-project/vllm",
      title: "vLLM",
      category: "推理与服务",
      stars: 97742,
      starsLabel: "97.7k",
      language: "Python / CUDA",
      license: "Apache-2.0",
      level: "作品集首选",
      why: "PagedAttention、continuous batching、KV cache 管理和高吞吐 serving 都在同一套可运行实现里。",
      readNext: "先跑 offline inference，再看 scheduler、KV cache manager 与 metrics；不要一开始钻 Attention backend。",
      tags: ["PagedAttention", "Scheduler", "Serving"],
      lessons: [
        "foundations/latency-throughput",
        "inference/prefill-decode",
        "inference/kv-cache",
        "inference/paged-attention",
        "inference/batching-scheduler",
        "inference/pd-disaggregation",
        "production/runtime-serving",
        "production/observability",
        "production/cost-capacity",
        "capstone/benchmark-method",
        "capstone/graduation",
      ],
    },
    {
      id: "sglang",
      repo: "sgl-project/sglang",
      title: "SGLang",
      category: "推理与服务",
      stars: 39151,
      starsLabel: "39.2k",
      language: "Python / CUDA",
      license: "Apache-2.0",
      level: "作品集首选",
      why: "面向高性能 LLM / 多模态服务的运行时，RadixAttention、前缀缓存和结构化生成值得对照学习。",
      readNext: "先看 benchmark 脚本和 `python/sglang/srt`，再比较前缀缓存与调度策略对 TTFT / TPOT 的影响。",
      tags: ["RadixAttention", "Prefix Cache", "Runtime"],
      lessons: [
        "foundations/latency-throughput",
        "inference/prefill-decode",
        "inference/kv-cache",
        "inference/paged-attention",
        "inference/batching-scheduler",
        "inference/pd-disaggregation",
        "distributed/moe-parallel",
        "production/runtime-serving",
        "production/autoscaling",
        "production/cost-capacity",
        "capstone/benchmark-method",
        "capstone/graduation",
      ],
    },
    {
      id: "tensorrt-llm",
      repo: "NVIDIA/TensorRT-LLM",
      title: "TensorRT-LLM",
      category: "推理与服务",
      stars: 15150,
      starsLabel: "15.2k",
      language: "Python / C++ / CUDA",
      license: "NOASSERTION",
      level: "NVIDIA 专精",
      why: "把图优化、量化、kernel 生成与高性能 runtime 串成完整 NVIDIA 推理栈，适合深入低层执行。",
      readNext: "先从支持的模型与 quick start 跑通，再对照 engine build、in-flight batching 和 benchmark recipe。",
      tags: ["Engine", "Quantization", "In-flight Batch"],
      lessons: [
        "performance/gemm",
        "performance/compilation",
        "inference/inference-optimizations",
        "inference/pd-disaggregation",
        "production/runtime-serving",
        "capstone/benchmark-method",
        "capstone/graduation",
      ],
    },
    {
      id: "ktransformers",
      repo: "kvcache-ai/ktransformers",
      title: "KTransformers",
      category: "推理与服务",
      stars: 19710,
      starsLabel: "19.7k",
      language: "Python / C++ / CUDA",
      license: "Apache-2.0",
      level: "异构进阶",
      why: "探索 CPU / GPU 异构推理、MoE 与 KV cache 优化，适合研究有限显存下的部署策略。",
      readNext: "先对照普通 GPU 推理记录显存与 TPOT，再查看 CPU offload、MoE 和量化相关实现。",
      tags: ["MoE", "Heterogeneous", "KV Cache"],
      lessons: [
        "inference/kv-cache",
        "inference/paged-attention",
        "inference/inference-optimizations",
        "inference/edge-inference",
        "production/runtime-serving",
      ],
    },
    {
      id: "verl",
      repo: "verl-project/verl",
      title: "verl",
      category: "后训练",
      stars: 24382,
      starsLabel: "24.4k",
      language: "Python",
      license: "Apache-2.0",
      level: "继续深入",
      why: "RL post-training 的分布式训练与 rollout / inference 混合系统，是训练与推理资源的交汇点。",
      readNext: "先跑 PPO / GRPO 示例，再观察 actor、rollout、reference model 如何共享与抢占 GPU 资源。",
      tags: ["RLHF", "Rollout", "Post-training"],
      lessons: [
        "training/training-step",
        "inference/batching-scheduler",
        "capstone/graduation",
      ],
    },
    {
      id: "executorch",
      repo: "pytorch/executorch",
      title: "ExecuTorch",
      category: "端侧推理",
      stars: 5198,
      starsLabel: "5.2k",
      language: "Python / C++",
      license: "NOASSERTION",
      level: "端侧进阶",
      why: "PyTorch 官方的移动端与嵌入式导出、运行时和硬件委托路径，适合观察云端模型如何变成端侧可执行程序。",
      readNext: "先导出一个小模型，再记录模型文件大小、首 token、稳定解码与 CPU / XNNPACK / NPU 后端差异。",
      tags: ["ExecuTorch", "XNNPACK", "Edge"],
      lessons: [
        "inference/edge-inference",
        "production/runtime-serving",
      ],
    },
    {
      id: "llama-cpp",
      repo: "ggml-org/llama.cpp",
      title: "llama.cpp",
      category: "端侧推理",
      stars: 136466,
      starsLabel: "136.5k",
      language: "C / C++",
      license: "MIT",
      level: "低资源入门",
      why: "用 C/C++ 和 GGML 在 CPU、Apple Silicon 与多种消费设备上运行 LLM，是端侧量化和运行时工程的直接样本。",
      readNext: "先从量化模型加载和 llama-cli 开始，再观察 tokenizer、KV cache、线程数与量化格式对性能的影响。",
      tags: ["GGUF", "CPU Inference", "Edge"],
      lessons: [
        "inference/edge-inference",
        "production/runtime-serving",
      ],
    },
    {
      id: "unsloth",
      repo: "unslothai/unsloth",
      title: "Unsloth",
      category: "后训练",
      stars: 80407,
      starsLabel: "80.4k",
      language: "Python",
      license: "Apache-2.0",
      level: "低资源入门",
      why: "面向消费级 GPU 的高效微调与推理，适合观察融合 kernel、LoRA 和显存优化如何组合。",
      readNext: "选一个能在本地 GPU 运行的小模型，记录微调显存和吞吐，再检查哪些算子被替换或融合。",
      tags: ["LoRA", "Finetuning", "Memory"],
      lessons: [
        "performance/operator-fusion",
        "training/zero-fsdp",
        "capstone/graduation",
      ],
    },
  ],

  referenceGuides: [
    {
      id: "aiinfraguide",
      title: "AIInfraGuide",
      provider: "草帽路飞 · 开源知识库",
      url: "https://caomaolufei.github.io/AIInfraGuide/",
      category: "中文实战主线",
      language: "中文",
      level: "入门 → 进阶",
      fit: "最接近本手册的直接参考",
      focus:
        "按前置知识、CUDA 与算子优化、分布式训练、推理优化组织内容，强调每层知识点的可验证标准。",
      useIt: "用它补 CUDA Reduce / Online Softmax、序列并行、PD 解耦与推理优化决策树。",
      corresponding: "全部章节，尤其第 02–06 章",
    },
    {
      id: "cs336",
      title: "CS336: Language Modeling from Scratch",
      provider: "Stanford University",
      url: "https://cs336.stanford.edu/",
      category: "LLM 全栈系统",
      language: "English",
      level: "进阶",
      fit: "训练与推理主线",
      focus:
        "从 tokenizer、Transformer、GPU kernel、训练循环到 scaling、数据与对齐，强调从零构建语言模型。",
      useIt: "适合在完成 GPU 与 PyTorch 基础后，补全一次完整训练栈的工程视角。",
      corresponding: "第 01、04、05、08 章",
    },
    {
      id: "dlsys",
      title: "10-414/714: Deep Learning Systems",
      provider: "Carnegie Mellon University",
      url: "https://dlsyscourse.org/",
      category: "框架与编译器",
      language: "English",
      level: "进阶",
      fit: "理解框架内部",
      focus:
        "从张量与自动微分讲到 CPU/GPU 后端、图执行、内存规划与编译器优化。",
      useIt: "读懂 PyTorch / Triton / Torch.compile 为什么这样设计。",
      corresponding: "第 02、03 章",
    },
    {
      id: "mit-65940",
      title: "6.5940: TinyML and Efficient Deep Learning",
      provider: "MIT · Han Lab",
      url: "https://hanlab.mit.edu/courses/2024-fall-65940",
      category: "高效模型与推理",
      language: "English",
      level: "进阶",
      fit: "模型效率工具箱",
      focus:
        "剪枝、量化、知识蒸馏、NAS、高效 Attention 与 LLM 推理加速。",
      useIt: "补齐推理章节中的量化、稀疏和模型级效率方法。",
      corresponding: "第 03、06、07 章",
    },
    {
      id: "cs149",
      title: "CS149: Parallel Computing",
      provider: "Stanford University",
      url: "https://gfxcourses.stanford.edu/cs149/fall25",
      category: "并行计算基础",
      language: "English",
      level: "入门 → 进阶",
      fit: "GPU 执行模型",
      focus:
        "SIMD、多核、GPU、访存层级、同步、并行性能与任务调度。",
      useIt: "在学 CUDA 前建立 warp、内存墙、occupancy 和并行效率直觉。",
      corresponding: "第 02、03 章",
    },
    {
      id: "cmu-15418",
      title: "15-418/618: Parallel Computer Architecture",
      provider: "Carnegie Mellon University",
      url: "https://www.cs.cmu.edu/~15418/",
      category: "并行体系结构",
      language: "English",
      level: "进阶",
      fit: "软硬件协同设计",
      focus:
        "并行硬件与软件协同、缓存、一致性、多核、GPU 和可扩展性能。",
      useIt: "帮助回答“为什么这个 kernel 在该硬件上快或慢”。",
      corresponding: "第 02、03、05 章",
    },
    {
      id: "mit-6172",
      title: "6.172: Performance Engineering",
      provider: "MIT OpenCourseWare",
      url: "https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/",
      category: "性能工程",
      language: "English",
      level: "进阶",
      fit: "测量与优化方法",
      focus:
        "缓存、指令级优化、Profiling、性能建模与迭代优化方法。",
      useIt: "把“优化”从经验判断变成可复现的测量闭环。",
      corresponding: "第 03、06、08 章",
    },
    {
      id: "mlsysbook",
      title: "Machine Learning Systems",
      provider: "Harvard / MIT Press",
      url: "https://mlsysbook.ai/",
      category: "ML Systems 教材",
      language: "English",
      level: "入门 → 进阶",
      fit: "全书结构参考",
      focus:
        "从数据工程、模型训练到部署、维护和系统设计的完整 ML Systems 教材。",
      useIt: "作为系统设计蓝本，补充生产生命周期与跨层决策。",
      corresponding: "第 01、07、08 章",
    },
    {
      id: "fsdl",
      title: "Full Stack Deep Learning",
      provider: "FSDL",
      url: "https://fullstackdeeplearning.com/course/2022/",
      category: "生产化工程",
      language: "English",
      level: "入门 → 进阶",
      fit: "产品与运维",
      focus:
        "模型部署、数据管理、评估、监控、产品化和团队工作流。",
      useIt: "补足纯性能知识之外的可靠性、观测和产品约束。",
      corresponding: "第 07、08 章",
    },
    {
      id: "sglang-course",
      title: "Efficient Inference with SGLang",
      provider: "DeepLearning.AI",
      url: "https://www.deeplearning.ai/courses/efficient-inference-with-sglang-text-and-image-generation",
      category: "推理实践",
      language: "English",
      level: "进阶",
      fit: "动手推理服务",
      focus:
        "围绕 SGLang 理解高效推理、RadixAttention、缓存、调度与多模态生成。",
      useIt: "适合作为第 06 章后的短课和端到端推理项目。",
      corresponding: "第 06、07、08 章",
    },
  ],

  glossary: [
    ["HBM", "GPU 的主显存，容量决定模型状态能否放下，带宽决定数据搬运速度。"],
    ["SM", "GPU 的流式多处理器，线程 block 与 warp 的执行和资源调度单元。"],
    ["MFU", "Model FLOPs Utilization，实际模型计算吞吐相对硬件峰值的比例。"],
    ["Roofline", "用算术强度判断 kernel 更受峰值算力还是内存带宽限制的模型。"],
    ["DDP", "数据并行，每卡持完整模型，反向时同步梯度。"],
    ["FSDP", "将参数、梯度和优化器状态分片到多卡的训练方式。"],
    ["TP / PP", "张量并行拆单层计算；流水并行把不同层分配到不同 stage。"],
    ["NCCL", "NVIDIA GPU 集合通信库，负责多卡 / 多机之间的高效数据同步。"],
    ["Prefill", "一次处理完整输入 prompt 的阶段，通常计算更密集。"],
    ["Decode", "逐 token 自回归生成阶段，通常更受内存带宽限制。"],
    ["KV Cache", "保存历史 token 的 Key / Value，换取更快的自回归生成。"],
    ["TTFT", "Time To First Token，从请求发出到首 token 返回的时间。"],
    ["TPOT", "Time Per Output Token，解码阶段每个输出 token 的时间。"],
    ["Continuous Batching", "在每个 decode iteration 动态加入新请求、移除完成请求的调度。"],
    ["PagedAttention", "把 KV cache 按页管理，以减少碎片并支持灵活共享。"],
    ["Goodput", "单位时间内满足 SLO 的有效完成工作量。"],
  ],
};
