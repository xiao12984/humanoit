// Localize only text copied for humans/assistants. The transport and its
// configuration, port, profile, tool identifiers and pairing code are unchanged.
export function isChineseUi(){
  return typeof document!=='undefined' && /^zh(?:-|$)/i.test(document.documentElement.lang)
}

export function pairingLaunchZh(configuration,origin,args){
  if(configuration)return '请用以下原样配置，为此编辑器启动 Humanoit MCP stdio 服务：'+JSON.stringify(configuration)
  return '在我信任的 Humanoit 本地源码目录中运行 MCP 服务：node mcp/server.mjs '+
    [origin,...args].join(' ')+' 。请将脚本路径解析为绝对路径'
}

export function reconnectCopyZh(launch,profile){
  return launch+'。只启动一个使用这份原样配置的服务'+(profile?'，包含 --profile':'，并保留原客户端名称')+
    '。调用 humanoit_inspect 并允许自动重连。如果服务提示这份配置没有已保存的配对，请让我在 AI 助手设置中点击一次「更新配对并复制」。只有拿到新配对指令后才调用 humanoit_pair。保留当前向导，不要重放已经执行过的命令。'
}

export function firstPairCopyZh(launch,code,port){
  return launch+'。阅读 humanoit://guide，调用 humanoit_pair，code 为 '+code+
    (port===undefined?'':'，port 为 '+port)+
    '，然后调用 humanoit_inspect。若我已给出工作任务，请直接继续，包括角色向导任务。如果我只要求连接，就确认已连接，不要修改内容。不要保存配对码。'
}
