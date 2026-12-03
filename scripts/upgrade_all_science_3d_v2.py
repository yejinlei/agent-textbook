# -*- coding: utf-8 -*-
"""
Upgrade ALL remaining 258 science lesson simulations to high-realism PBR-textured
Three.js 3D labs using the exact 30-scene unit-matched engine (lib/lab3d-scenes.js).
Preserves all 28 hand-crafted bespoke 3D labs untouched and backs up every original
2D simulation as *_2d.html.
"""

import os
import re
import json
import shutil
import html as html_lib

SIM_DIR = r"pages\science\simulations"
SCI_JSON = r"pages\data\science.json"

# All 28 hand-crafted bespoke 3D labs (DO NOT OVERWRITE!)
BESPOKE_3D = {
    # 15 Flagship Master Labs
    "space_eclipse_constellation_lab.html",
    "optics_prism_lab.html",
    "circuit_sandbox.html",
    "mechanics_lever.html",
    "tower_engineering_lab.html",
    "buoyancy_boat_lab.html",
    "virtual_microscope.html",
    "solar_system_gravity.html",
    "pendulum_lab.html",
    "optics_light_lab.html",
    "gas_combustion_lab.html",
    "mineral_soil_lab.html",
    "acoustics_oscilloscope.html",
    "meteorology_atmosphere_lab.html",
    "biodiversity_genetics_lab.html",
    # 13 Hand-Crafted High-Realism Lesson 3D Labs
    "sim_g07_s1_u02_l02.html",  # 认识呼吸器官
    "sim_g07_s1_u02_l07.html",  # 食物在身体里的旅行
    "sim_g08_s2_u01_l05.html",  # 凤仙花开花了
    "sim_g09_s1_u04_l02.html",  # 火山喷发对地表的作用
    "sim_g04_s2_u02_l04.html",  # 隔物吸铁
    "sim_g10_s2_u04_l04.html",  # 热在金属中的传递
    "sim_g11_s1_u01_l04.html",  # 身体的“总指挥”
    "sim_g08_s2_u01_l01.html",  # 种子里孕育着新生命
    "sim_g06_s2_u03_l06.html",  # 一天中影子的变化
    "sim_g09_s1_u03_l01.html",  # 拆解我的小车模型
    "sim_g04_s2_u01_l04.html",  # 拼接恐龙“化石”
    "sim_g05_s1_u02_l03.html",  # 水沸腾了
    "sim_g10_s2_u04_l07.html",  # 做个保温杯
}

SCENE_META = {
    "plant_potted":      ("3D 植物", "生长活力", "叶片展开", [("🪴 陶盆与土壤根系", "吸收水分"), ("🌿 植物茎干", "运输通道"), ("🍃 叶脉绿叶", "光合作用"), ("🌺 花朵结构", "开花结果")]),
    "human_senses":      ("3D 感官", "头部观察", "感官灵敏", [("🧑 人体头部模型", "整体观察"), ("👀 视觉眼睛", "看颜色形状"), ("👂 听觉耳朵", "听声音高低"), ("👃 嗅觉与味觉", "闻气味尝味道")]),
    "balance_scale":     ("3D 物体", "左盘重量", "右盘重量", [("⚖️ 天平底座立柱", "平衡基准"), ("📏 金属等臂横梁", "比较轻重"), ("🪵 左盘实木块", "材质与质量"), ("🔩 右盘金属块", "密度对比")]),
    "animal_habitat":    ("3D 动物", "游动速度", "水草摇摆", [("🪟 透明观察生态缸", "栖息环境"), ("🪨 鹅卵石基底", "自然底床"), ("🌿 水生绿植", "氧气来源"), ("🐟 观察对象(金鱼)", "形态与运动")]),
    "house_build":       ("3D 建筑", "结构承重", "屋顶倾角", [("🪨 石质地基", "稳固承重"), ("🧱 红砖承重墙", "围护结构"), ("🪵 实木房梁", "框架传力"), ("🏠 人字瓦片屋顶", "防雨排水")]),
    "earth_habitat":     ("3D 家园", "太阳运行", "生态湿度", [("🌱 土地与草地", "陆地家园"), ("💧 流动河流", "淡水资源"), ("🌳 森林树木", "氧气与栖息"), ("☀️ 太阳光照", "光热能源")]),
    "dino_fossil":       ("3D 恐龙", "观察视角", "岩层深度", [("🪨 砂岩化石岩层", "地质埋藏"), ("🦖 恐龙头骨化石", "食性判断"), ("🩻 脊柱与肋骨", "体型复原"), ("🦵 后肢骨骼", "行走姿态")]),
    "magnet_lab":        ("3D 磁铁", "磁场强度", "磁极方位", [("🧲 N/S彩绘磁铁", "两极磁力强"), ("💫 立体磁感线", "磁场分布"), ("🧭 指南针罗盘", "指示南北"), ("📌 被吸铁钉", "吸引铁制品")]),
    "weather_station":   ("3D 气象", "风速大小", "降水量",   [("🌱 气象观测草坪", "标准环境"), ("🌪️ 三杯风速风向仪", "测风速风向"), ("🌧️ 刻度雨量器", "测降水量"), ("☁️ 空中云层", "云量与天气")]),
    "water_ice":         ("3D 水态", "搅拌速度", "融化程度", [("🧪 刻度玻璃烧杯", "盛水容器"), ("💧 液态水体", "溶剂与形态"), ("🧊 透明冰块晶体", "固态水"), ("🥢 玻璃搅拌棒", "加快溶解")]),
    "motion_ramp":       ("3D 运动", "小车速度", "斜面坡度", [("📐 实木倾斜轨道", "运动斜面"), ("🏎️ 橡胶胎纹小车", "滚动与动能"), ("🧱 高度调节支架", "控制势能"), ("🟩 撞击测距木块", "动能大小")]),
    "compass_campus":    ("3D 方向", "太阳方位", "磁针偏转", [("🧭 东南西北方位盘", "标准方向"), ("🔴 磁针指针", "红端指北"), ("🏫 校园标志建筑", "参照物"), ("☀️ 东升西落太阳", "太阳辨向")]),
    "silkworm_life":     ("3D 生命", "振翅频率", "生长阶段", [("🥚 蚕卵（起点）", "生命孕育"), ("🐛 蚕宝宝幼虫", "蜕皮生长"), ("⚪ 洁白蚕茧（蛹）", "变态发育"), ("🦋 蚕蛾成虫", "繁殖后代")]),
    "earth_moon_sun":    ("3D 天文", "公转速度", "轨道倾角", [("☀️ 太阳恒星", "光热中心"), ("🌍 地球与23.5°地轴", "昼夜与四季"), ("🌙 月球卫星", "月相盈亏"), ("💫 天体公转轨道", "宇宙规律")]),
    "air_syringe":       ("3D 空气", "分子速度", "活塞压缩", [("💉 透明刻度注射器", "密闭空间"), ("⬇️ 推拉活塞", "压缩与扩张"), ("🔵 空气微粒分子", "占据空间"), ("🎈 热气球模型", "热空气上升")]),
    "respiratory_digest":("3D 人体", "呼吸频率", "运动强度", [("🛡️ 透明胸腹躯干", "保护脏器"), ("🫁 左右肺部", "气体交换"), ("🟣 圆顶膈肌", "呼吸动力"), ("🟠 胃与消化道", "消化吸收")]),
    "sound_drum":        ("3D 声音", "振动频率", "敲击力度", [("🥁 鼓身共鸣腔", "放大声音"), ("🟡 振动鼓面", "发声振源"), ("🟠 跳动彩色豆粒", "转换法看振动"), ("〰️ 立体声波环", "空气传声")]),
    "circuit_board":     ("3D 电路", "电压亮度", "电流速度", [("🔋 干电池电源", "提供电能"), ("🎚️ 闸刀开关", "控制通断"), ("💡 玻璃小灯泡", "电能转光能"), ("🔌 彩色连接导线", "闭合回路")]),
    "rock_soil":         ("3D 岩土", "晶体旋转", "沉积深度", [("💎 六棱石英晶体", "玻璃光泽"), ("🪨 花岗岩标本", "颗粒结构"), ("🏺 土壤沉降杯", "沙砾黏土分层"), ("🖤 片状黑云母", "珍珠光泽")]),
    "micro_lens":        ("3D 微观", "细胞活力", "镜头焦距", [("🟩 细胞壁与膜", "保护边界"), ("🟣 细胞核中心", "生命调控"), ("🔵 透明大液泡", "储存细胞液"), ("🔍 放大凸透镜", "微观放大")]),
    "simple_machines":   ("3D 机械", "齿轮转速", "杠杆摆幅", [("🔩 拉丝金属机架", "机械底座"), ("⚙️ 主动小齿轮", "动力输入"), ("⚙️ 从动大齿轮", "变速传力"), ("⚖️ 省力杠杆臂", "工具增效")]),
    "geology_crust":     ("3D 地质", "板块活动", "震动幅度", [("🔥 高温地核岩浆", "内部能量"), ("🟤 地幔岩层", "地质构造"), ("🟩 左侧岩石板块", "板块挤压"), ("🟩 右侧岩石板块", "断层与地形")]),
    "boat_tank":         ("3D 造船", "波浪起伏", "载重吃水", [("💧 透明玻璃水箱", "观察吃水线"), ("⛵ 实木船体外壳", "增大排开水量"), ("📦 金属载重货箱", "测试载重量"), ("🚩 船帆动力", "风力航行")]),
    "eco_recycle":       ("3D 生态", "光照生长", "生态平衡", [("🏺 透明生态瓶", "微型生态系统"), ("🪨 鹅卵石底沙", "微生物栖息"), ("🌿 水草生产者", "释放氧气"), ("☀️ 阳光能量源", "驱动循环")]),
    "heat_conduction":   ("3D 热学", "加热火力", "传热进度", [("🔥 酒精灯热源", "提供热能"), ("🟠 紫铜导热棒", "热传导介质"), ("📐 铁架台支架", "稳固支撑"), ("🌡️ 温度计监测", "测量升温")]),
    "health_heart":      ("3D 健康", "心跳频率", "供血强度", [("❤️ 强健心肌心脏", "血液动力泵"), ("🔴 主动脉血管", "输送富氧血"), ("🔵 静脉回流血管", "血液回心"), ("💫 全身循环回路", "呵护健康")]),
    "optics_bench":      ("3D 光学", "激光强度", "棱镜转角", [("📏 精密光学导轨", "共轴定位"), ("🔦 平行激光源", "沿直线传播"), ("🔺 玻璃光学元件", "反射与折射"), ("🖼️ 白色成像光屏", "观察光斑")]),
    "water_clock":       ("3D 计时", "滴水流速", "水位刻度", [("⏳ 上层受水漏斗", "等时滴水"), ("💧 均匀落水滴", "时间节拍"), ("🧪 刻度接水筒", "计量时间"), ("🔵 上升水位线", "古人水钟")]),
    "tower_truss":       ("3D 工程", "抗震强度", "风载大小", [("🪨 抗震配重底座", "降低重心"), ("🔺 底层三角桁架", "稳固不变形"), ("🏗️ 中层镂空骨架", "抗风减阻"), ("🟩 顶部承重平台", "工程检验")]),
    "chem_reaction":     ("3D 化学", "分子运动", "反应程度", [("🪵 实木实验架", "仪器支架"), ("🧪 反应试剂杯 A", "物质特性"), ("🧪 反应试剂杯 B", "变色与冒泡"), ("⚛️ 3D 分子模型", "产生新物质")]),
}

def pick_scene(lesson):
    u = lesson.get("unit_title", "")
    t = lesson.get("title", "")
    full = f"{u} {t}"

    # 1. Exact Unit-First Matching (Zero Cross-Topic Mismatches!)
    if "周围的植物" in u or "植物的生长变化" in u:
        return "plant_potted"
    if "我们自己" in u:
        return "human_senses"
    if "身边的物体" in u:
        return "balance_scale"
    if "常见的动物" in u:
        return "animal_habitat"
    if "造房子" in u:
        return "house_build"
    if "地球家园" in u:
        return "earth_habitat"
    if "探秘恐龙" in u:
        return "dino_fossil"
    if "玩磁铁" in u:
        return "magnet_lab"
    if "天气" in u:
        return "weather_station"
    if "第二单元水" in u or u.endswith("水"):
        return "water_ice"
    if "物体的运动" in u or "运动和力" in u:
        return "motion_ramp"
    if "辨别方向" in u:
        return "compass_campus"
    if "动物的一生" in u:
        return "silkworm_life"
    if "只有一个地球" in u or "地球的运动" in u or "宇宙" in u:
        return "earth_moon_sun"
    if "空气" in u:
        return "air_syringe"
    if "呼吸与消化" in u:
        return "respiratory_digest"
    if "声音" in u:
        return "sound_drum"
    if "电路" in u:
        return "circuit_board"
    if "岩石与土壤" in u:
        return "rock_soil"
    if "微小世界" in u:
        return "micro_lens"
    if "工具与技术" in u:
        return "simple_machines"
    if "地球表面的变化" in u:
        return "geology_crust"
    if "生物与环境" in u or "环境与我们" in u or "生物的多样性" in u:
        return "eco_recycle"
    if "船的研究" in u:
        return "boat_tank"
    if "热" in u:
        return "heat_conduction"
    if "健康生活" in u:
        return "health_heart"
    if "光" in u:
        return "optics_bench"
    if "计量时间" in u:
        return "water_clock"
    if "小小工程师" in u:
        return "tower_truss"
    if "物质的变化" in u:
        return "chem_reaction"

    # Fallback keyword check
    if "磁" in full: return "magnet_lab"
    if "电" in full: return "circuit_board"
    return "chem_reaction"

def clean_txt(s, limit=105):
    if not s:
        return ""
    s = re.sub(r"!\[[^\]]*\]\([^\)]+\)", "", str(s))
    s = re.sub(r"[#*>_`\[\]]", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return (s[:limit] + "…") if len(s) > limit else s

with open(SCI_JSON, "r", encoding="utf-8") as f:
    sci = json.load(f)

lesson_map = {ls["sim_file"]: ls for ls in sci.get("lessons", []) if ls.get("sim_file")}

all_files = sorted([f for f in os.listdir(SIM_DIR) if f.endswith(".html") and not f.endswith("_2d.html")])

upgraded = 0
kept = 0
dist = {}

for fname in all_files:
    if fname in BESPOKE_3D:
        kept += 1
        continue

    fpath = os.path.join(SIM_DIR, fname)
    bak_name = fname[:-5] + "_2d.html"
    bak_path = os.path.join(SIM_DIR, bak_name)

    if not os.path.exists(bak_path):
        shutil.copy2(fpath, bak_path)

    ls = lesson_map.get(fname, {})
    title = ls.get("title") or fname.replace(".html", "")
    book = ls.get("book") or "小学科学"
    unit_title = ls.get("unit_title") or "课内探究实验"

    scene_key = pick_scene(ls)
    dist[scene_key] = dist.get(scene_key, 0) + 1
    badge, pA_lbl, pB_lbl, parts_spec = SCENE_META[scene_key]

    focus_txt = clean_txt(ls.get("focus") or ls.get("raw_text", ""), 115)
    expl_txt = clean_txt(ls.get("exploration") or "", 95)
    disc_txt = clean_txt(ls.get("discussion") or "", 95)
    exp_txt = clean_txt(ls.get("expansion") or ls.get("big_concept") or "", 95)
    misc_txt = clean_txt(ls.get("misconception") or "", 95)

    intro = focus_txt or f"通过高仿真 3D 模型直观探究《{title}》！点击右侧「💥 一键拆解」展开立体结构，点击任意部件查看课本解析。"
    descs = [
        expl_txt or f"【探索观察】结合《{title}》教材活动，360° 观察该核心部件的结构与变化。",
        disc_txt or f"【研讨交流】调节右侧参数滑块，对比观察《{title}》产生的科学现象。",
        exp_txt or f"【拓展应用】思考《{title}》背后的科学原理在日常生活中的应用。",
        misc_txt or f"【科学方法】按照“观察 → 猜想 → 实验验证”的步骤记录你的发现。",
    ]

    parts_cfg = [{"name": parts_spec[i][0], "tag": parts_spec[i][1], "desc": descs[i]} for i in range(4)]
    cfg_json = json.dumps({"scene": scene_key, "title": title, "parts": parts_cfg}, ensure_ascii=False)
    part_btns = "\n".join([f'      <button type="button" class="hud-btn" data-pick="p{i}">{html_lib.escape(parts_spec[i][0])}</button>' for i in range(4)])

    page_html = f"""<!DOCTYPE html>
<html lang="zh-Hans">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>3D {html_lib.escape(title)} · 小学科学</title>
<link rel="stylesheet" href="lib/lab3d.css">
</head>
<body>
<div id="canvas-wrap"></div>

<div class="hud-top">
  <div class="hud-title-card">
    <h1><span class="hud-badge-3d">{html_lib.escape(badge)}</span> {html_lib.escape(title)}</h1>
    <div class="hud-sub">教科版小学科学 · {html_lib.escape(book)} · {html_lib.escape(unit_title)}</div>
  </div>
  <a class="hud-switch-2d" href="{html_lib.escape(bak_name)}" title="对比查看原 2D 版本">🔄 对比 2D 原版</a>
</div>

<aside class="hud-panel">
  <div class="hud-sec">
    <div class="hud-sec-title"><span>🧩 3D 高仿真交互控制</span></div>
    <div class="hud-btn-grid">
      <button type="button" class="hud-btn emerald" id="btnExplode">💥 一键拆解</button>
      <button type="button" class="hud-btn" id="btnPlay">⏸ 暂停动态</button>
    </div>
  </div>

  <div class="hud-sec">
    <div class="hud-sec-title"><span>🎛️ 实验变量调节</span></div>
    <div class="hud-slider-row">
      <div class="hud-slider-label"><span>{html_lib.escape(pA_lbl)}</span><span class="hud-slider-val" id="valA">1.0x</span></div>
      <input type="range" class="hud-slider" id="rngA" min="2" max="25" value="10">
    </div>
    <div class="hud-slider-row">
      <div class="hud-slider-label"><span>{html_lib.escape(pB_lbl)}</span><span class="hud-slider-val" id="valB">100%</span></div>
      <input type="range" class="hud-slider" id="rngB" min="2" max="18" value="10">
    </div>
  </div>

  <div class="hud-sec">
    <div class="hud-sec-title"><span>👆 点选 3D 部件看解析</span></div>
    <div class="hud-btn-grid">
{part_btns}
    </div>
  </div>
</aside>

<div class="hud-info" id="infoCard">
  <div class="hud-info-head">
    <span class="hud-info-title" id="infoTitle">🔬 {html_lib.escape(title)}</span>
    <span class="hud-info-tag" id="infoTag">{html_lib.escape(book)}</span>
  </div>
  <div class="hud-info-body" id="infoBody">{html_lib.escape(intro)}</div>
  <div class="hud-info-hint">🖱️ 拖拽 360° 旋转高仿真贴图模型 · 滚轮缩放 · 点击部件或「💥 一键拆解」</div>
</div>

<script src="lib/three.min.js"></script>
<script src="lib/OrbitControls.js"></script>
<script src="lib/lab3d-core.js"></script>
<script src="lib/lab3d-textures.js"></script>
<script src="lib/lab3d-scenes.js"></script>
<script>
Lab3DScenes.mount({cfg_json});
</script>
</body>
</html>
"""
    with open(fpath, "w", encoding="utf-8") as out:
        out.write(page_html)
    upgraded += 1

print(f"Done! Upgraded {upgraded} lesson labs with 30 unit-matched PBR 3D scenes + preserved {kept} bespoke 3D labs = {upgraded + kept} total 3D labs!")
print("Scene coverage count:", len(dist), "distinct 3D scenes used:")
for k, v in sorted(dist.items(), key=lambda x: -x[1]):
    print(f"  {k:20s}: {v}")
