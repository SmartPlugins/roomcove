Set-Location 'D:\Code\SmartPlugins\repos\ai-orchestrator\web'
$env:ROOM_PHOTO = 'D:\Code\SmartPlugins\repos\ai-orchestrator\web\public\brand\roomcove-logo-animated.gif'
$env:ONLY_BEATS = 'problem,promise,who,does,features,checks'
$env:OUT_DIR = 'D:\Code\SmartPlugins\repos\ai-orchestrator\hackathon\deck\loom-intro'
node --env-file-if-exists=.env.local scripts/loom-walkthrough.mjs
