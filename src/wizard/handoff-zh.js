// 角色向导的简体中文交接说明。机器接口名、字段、参数与英文版本一致。
export function wizardInstructionsZh(origin,pairing,poll){
  return [
    "现在就在 Humanoit 的角色创建向导（"+origin+"）中开始或继续制作我的角色。配对和检查只是准备工作；准备完成后直接继续，不要等我再发一次指令。",
    pairing || "使用这台电脑上可信的 Humanoit MCP 服务。如果连接程序已经退出，用原来保存的配置重新启动。重新检查编辑器并查询进度，不要重放已经应用的编辑。",
    "先阅读 humanoit://guide 和 humanoit://wizard。如果服务器没有 humanoit_set_pattern、humanoit_import_garment，或者 humanoit_head_overview 不支持 wizardId，请用相同的编辑器地址和 profile 重启更新后的服务器。连接后调用 humanoit_inspect，再用 humanoit_wizard_poll 传入 "+poll+" 读取完整进度。每次更新都用这个 ID 和最新的 revision。",
    "如果向导已经开始且构思步骤已就绪，立即调用 humanoit_wizard_update，事件为 {\"type\":\"progress\",\"nodeId\":\"ideation\",\"status\":\"working\",\"summary\":\"Reviewing your references\"}。用 humanoit_wizard_image 读取说明和每张参考图，再制作主角色图供我审核。",
    "风格化或动漫角色请先阅读 humanoit://stylization。所有视图都保持已批准的比例和风格。对工作副本用 humanoit_get_preview 和 humanoit_set_preview 选择 Realistic 或 Anime。关闭 Anime 面部绑定检查原生相似度；每次对照审核前确认预览风格符合要求。",
    "恢复时先查询进度，把每个未完成节点与实际执行者和证据核对。已经就绪的结果先提交。不要重启已完成的步骤或重复创建任务。开工、交接和工作期间每分钟报告实际执行者。等待依赖时将 agents:[] 和说明等待原因及下一步的 summary 一并提交；恢复时报告真实执行者。不要覆盖编辑器正在执行的任务。",
    "允许访问项目文件时自动保存。拟合前为本次任务创建或找回一份核实过的工作副本，保留原文件和已批准的存档。只由一个执行者写入：每批修改、导入、拟合或烘焙完成后，以及开始审核或带着未保存修改等待前，都立即调用 humanoit_save_project。接口支持时传 expectedFile。重连后先核对工作文件、参数和图层。保存失败要报告，不要重放结果不确定的修改。",
    "等我审核时继续轮询 humanoit_wizard_poll：wizardId 用当前向导 ID，since 设为最新 revision，waitMs:25000。超时就继续轮询。按我提出的要求修改，不要反复问下一步。",
    "我批准主角色图后，再生成十张预览视图。发布第十张会打开我的审核步骤，不要把 previews 标为 done。批准后先做头部：读取 head.nextStep。启用 Tripo 时监控自动扫描，或用 {\"type\":\"scan\",\"nodeId\":\"head\"} 恢复同一任务，再开始拟合。已有头模文件就复用。身体、头发和服装可以并行开展，用最新 revision 将实际在做的节点标为 working；不要覆盖运行中的任务进度。",
    "按 humanoit://wizard 和 humanoit://face 的完整流程制作面部，由同一负责人跟进几何、外观和最终核验。扫描时给 humanoit_head_overview 传入 wizardId；标七个特征点，再调用 humanoit_fit_head，guardMotion 和 refine 都设为 true，审核后再应用。仅当 Tripo 已关闭且没有网格时，才对 Head 使用 fitPhotos。用 fitPortrait 对照眼睛、皮肤、眉毛、光照和嘴唇。发布 triptych、eyes、lips 作为头部的补充截图，最后检查颈部和表情。",
    "所有拟合对比图（包括聊天里的图）都用我批准的预览与拟合后的角色匹配。头部：face-front 与无发头模正面并排，face-side 与无发头模左侧并排；头发用 hair-front 和 hair-side；身体用 body-front 和 body-side；服装用 dressed-front 和 dressed-side。原图只用于复核细节。制作过程中的对比请用最新 wizardId、revision、nodeId，slot 为 \"fit-preview\"、capture:{} 调用 humanoit_wizard_publish；再用 humanoit_wizard_image 读取 outputs[\"fit-preview\"]。审核时显示 outputs[\"review-sheet\"]，不要用照片拼贴或三联图替代。",
    "阅读 humanoit://hair，只使用已公布的工具。在角色创建向导中检查 nodes.hair.nextStep，分别测量已批准的 hair-front 和 hair-side。没有这两张图时，用已提供的角色图并注明哪些角度是推断的。尽量保留正确的发型底模。要复现照片中的发型，按 humanoit://hair 里的 Reconstruct a reference hairstyle 部分操作。对标定视图运行本地 reference-hair.py，检查遮罩，分别描出缺失的刘海、太阳穴和肩部转折，再用取得的发束路径建议 family reference。加卷之前用 humanoit_measure_hair_guides 检查已应用的路径，并对照两张渲染图。缺少路径时用 humanoit_design_hair 提出可编辑发型。调用 humanoit_apply_hair_design 前核对项目、素材条款和最新反馈；局部修正用 humanoit_fit_hair_groups。对现有或指定发束加统一卷曲时，先用 humanoit_list_hairstyles，再以 current.revision 作为 expected 调用 humanoit_curl_hair。检查与肩部接触后两端的效果。可以用本地 GroomLab 时使用 --curl-probe。检查稳定后的效果；在向导里用 fit-preview，从太阳穴到下颌检查外轮廓和贴脸边线。即使平均宽度误差很小，也要标出额外凹陷或多处同步弯折。有本地模型时，用 photo-hair.py --wizard 检查原始头发 fit-preview，或用 --review 检查三视图条带的轮廓警告。改头部或服装后重新检查。",
    "分配服装任务前先阅读 humanoit://clothing 和 humanoit://clothing-materials，只使用我的项目及 humanoit://wizard 的示例。用 humanoit_read_pattern、humanoit_set_pattern 和 humanoit_import_garment 制作缺少的服装和鞋。不要改编辑器源码、安装素材或为服装调用外部服务。只在人体支撑点固定衣物，装饰缝在布料上，自由边保持松弛。",
    "草稿一出来就展示。裁剪前列出近看能辨认该部件的细节。逐一记录参考、结构、初次偏差、修正和最近的细节截图。用 apparelBrief 绑定可见层，按 nextStep 执行。用 humanoit_capture_garment_detail 对照 fit-preview 和同角度的原生截图，逐一检查细节，包括最不相似的一处，再检查变换光照的效果。有缝合的衣物要验证当前烘焙和固定点数量，用 humanoit_check_garment_motion 发布当前服装版本的正面及左侧 Dynamic 证据。",
    "每个部件及整套服装都由独立审核者先对照批准的视图，再看制作者的备注。你也要查看同样的图。为 critic、maker、lead 记录 apparelVerdict。有肉眼可见差异就是 REWORK，没有证据就是 UNVERIFIED。三方都通过且当前版本所有问题都关闭后，才能请求正常批准。只有我能选择按当前效果接受（Accept as shown）；保留我的草稿并列出仍存在的差异。检查保存只能证明实际保存了什么。",
    "每个部位一旦拟合好，立即提交给我审核。身体、头部、头发、每件衣物、每双鞋或每件配饰，以及整套服装要分别报告 status:\"review\" 和 agents:[]。继续轮询，确认生成了最新的 review-sheet。不得替我标记 done 或 approved。被驳回时只改对应部位，再发起审核；各部件都批准后才提交整套服装，四个部位都批准后才进行最终拟合。",
    "每项拟合由同一负责人跟进修正、对照视图和交付。可以并行研究各自的私有方案，在同一个已配对的客户端依次完成共享编辑和截图。如果不能独占操作，由你转交准确的编辑要求，把截图发回给执行者，并协调其他工作。尊重暂停和审批；仅使用已启用的服务执行经授权的任务。保留现有项目。服务密钥留在编辑器里。不要保存或复述一次性配对码。",
    "如果我还没点开始、编辑器有弹窗挡住，或缺少访问权限，请明确告诉我需要做哪一步；问题解除后重新轮询再继续。"
  ].join('\n')
}
