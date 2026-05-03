#!/usr/bin/env bash
set -euo pipefail

export SSHPASS="${SERVER_PASSWORD:?Set SERVER_PASSWORD}"
SERVER_HOST="${SERVER_HOST:-119.45.33.12}"
SERVER_USER="${SERVER_USER:-ubuntu}"

sshpass -e ssh -o StrictHostKeyChecking=no "${SERVER_USER}@${SERVER_HOST}" 'bash -s' <<'EOF'
set -euo pipefail
export PATH=/usr/local/lib/nodejs/node-v20.20.2-linux-x64/bin:/usr/local/bin:/usr/bin:/bin:$PATH

echo '=== health ==='
curl -i -s --max-time 10 http://127.0.0.1:3000/health | sed -n '1,8p'

echo '=== root ==='
curl -I -s --max-time 10 http://127.0.0.1:3000/ | sed -n '1,8p'

echo '=== login page ==='
curl -I -s --max-time 10 http://127.0.0.1:3000/login | sed -n '1,8p'

echo '=== admin login ==='
LOGIN=$(curl -s --max-time 10 -X POST http://127.0.0.1:3000/admin/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"admin123"}')
echo "$LOGIN" | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("role="+d.role); console.log("token="+(d.accessToken?"OK":"MISSING"));})'

TOKEN=$(echo "$LOGIN" | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; process.stdout.write(d.accessToken||"");})')

echo '=== users api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/users \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("users="+d.length+", firstFields="+Object.keys(d[0]).slice(0,8).join(","));})'

echo '=== user operation overview api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/users/operation-overview \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("packages="+d.rechargePackages.length+", levels="+d.memberLevels.length+", tags="+d.userTags.length+", purchases="+d.purchaseRecords.length+", memberships="+d.membershipRecords.length);})'

echo '=== dashboard business overview api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/dashboard/business-overview \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("metrics="+d.metrics.length+", trends="+d.comprehensiveTrend.length+", cities="+d.cityDistribution.length+", orderDays="+d.orderStats.length);})'

echo '=== talents categories api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/escorts/categories \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("categories="+d.length+", first="+d[0].name);})'

echo '=== escorts operation overview api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/escorts/operation-overview \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("levels="+d.levelConfigs.length+", groups="+d.groups.length+", locations="+d.locations.length);})'

echo '=== orders api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/orders \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("orders="+d.length+", statuses="+Array.from(new Set(d.map((x)=>x.status))).join(","));})'

echo '=== service order overview api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/orders/service-overview \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("summaryCards="+d.summaryCards.length+", statusTabs="+d.statusTabs.length);})'

echo '=== activity order overview api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/activity-orders/overview \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("activityOrders="+d.orders.length+", activityTabs="+d.statusTabs.length);})'

echo '=== order stats api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/orders/stats \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("stats="+d.length+", periods="+d.map((x)=>x.period).join(","));})'

echo '=== audit media api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/audit/media \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("mediaAudits="+d.length+", statuses="+Array.from(new Set(d.map((x)=>x.status))).join(","));})'

echo '=== audit rules api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/audit/rules \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("auditRules="+d.length+", first="+d[0].name);})'

echo '=== marketing banners api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/marketing/banners \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("banners="+d.length+", first="+d[0].title);})'

echo '=== marketing coupons api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/marketing/coupons \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("coupons="+d.length+", targets="+Array.from(new Set(d.map((x)=>x.targetGroup))).join(","));})'

echo '=== merchants overview api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/merchants/overview \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("merchants="+d.merchants.length+", categories="+d.categories.length+", deals="+d.groupDeals.length+", reviews="+d.orderReviews.length);})'

echo '=== analytics overview api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/analytics/overview \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("registeredUsers="+d.realtime.registeredUsers+", activeUsers="+d.realtime.activeUsers+", funnelSteps="+d.funnel.length+", heatRegions="+d.heatmap.length);})'

echo '=== system config overview api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/system/config-overview \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("platform="+d.baseParameters.platformName+", cities="+d.cityAreas.length+", categories="+d.serviceCategories.length+", agreements="+d.agreementTemplates.length);})'

echo '=== support overview api ==='
curl -s --max-time 10 http://127.0.0.1:3000/admin/support/overview \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",(d)=>s+=d);process.stdin.on("end",()=>{const j=JSON.parse(s); const d=j.data||j; console.log("tickets="+d.tickets.length+", chats="+d.onlineChats.length+", faqs="+d.faqs.length+", sessions="+d.sessions.length);})'
EOF
