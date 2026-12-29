'use strict';

const storage = (() => {
  try {
    const probe = '__mtrbr_storage_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return localStorage;
  } catch (_) {
    return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  }
})();

const LANGUAGE_NAMES = { en: 'English', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文', ja: '日本語' };
const I18N = {
  en: {
    'SKIP TO MAP': 'SKIP TO MAP', 'DISMISS': 'DISMISS', 'SIGNAL DESK': 'SIGNAL DESK', 'NIGHT MODE': 'NIGHT MODE', 'DAY MODE': 'DAY MODE', 'RAILROUTE MODE': 'RAILROUTE MODE', 'DRAWER WIDTH': 'DRAWER WIDTH', 'RIGHT DRAWER WIDTH': 'RIGHT DRAWER WIDTH', 'DIMENSION': 'DIMENSION', 'REVISION': 'REVISION',
    'OVERVIEW': 'OVERVIEW', 'SECTIONS': 'SECTIONS', 'SIGNAL FACES': 'SIGNAL FACES', 'VEHICLES': 'VEHICLES',
    'FIT': 'FIT', 'RESET': 'RESET', 'DRAG HINT': 'DRAG TO PAN · SCROLL TO ZOOM', 'SENSORS': 'SENSORS',
    'Search sensors': 'Search sensors', 'PLAYERS': 'PLAYERS', 'SETTINGS': 'SETTINGS', 'UI SCALE': 'UI SCALE',
    'REQUESTS': 'REQUESTS', 'REQUEST QUEUE': 'REQUEST QUEUE', 'LINE': 'LINE', 'REFRESH': 'REFRESH',
    'TOPOLOGY': 'TOPOLOGY', 'DEPOT PATH': 'DEPOT PATH', 'SIGNAL NAME': 'SIGNAL NAME',
    'REDSTONE SENSOR': 'REDSTONE SENSOR', 'CLOSE': 'CLOSE', 'Name': 'Name', 'Detection': 'Detection',
    'NATIVE DETECTION': 'NATIVE DETECTION', 'BR AUTHORITY': 'BR AUTHORITY', 'Output': 'Output',
    'CONTINUOUS': 'CONTINUOUS', 'PULSE': 'PULSE', 'Pulse length (ticks)': 'Pulse length (ticks)',
    'APPROACH SECTIONS': 'APPROACH SECTIONS', 'TARGETED SECTIONS': 'TARGETED SECTIONS',
    'BIND': 'BIND', 'CONFIRM': 'CONFIRM', 'UNBIND': 'UNBIND', 'CLEAR ALL': 'CLEAR ALL',
    'CANCEL': 'CANCEL', 'SAVE': 'SAVE', 'QUARANTINE': 'QUARANTINE', 'RELEASE': 'RELEASE', 'PATH EDIT': 'PATH EDIT', 'CHANGE': 'CHANGE', 'ADD': 'ADD',
    'ABANDON': 'ABANDON', 'DELETE': 'DELETE', 'INDICATIONS': 'INDICATIONS', 'TRACK': 'TRACK',
    'SIGNAL': 'SIGNAL', 'PLATFORM': 'PLATFORM', 'OCCUPIED': 'OCCUPIED', 'LOCKED': 'LOCKED',
    'RESERVED': 'RESERVED', 'STATUS': 'STATUS', 'SELECTED': 'SELECTED', 'APPROVE': 'APPROVE',
    'REVOKE': 'REVOKE', 'OVERRIDE': 'OVERRIDE', 'SHORTCUTS': 'SHORTCUTS',
    'SHORTCUT HINT': 'F FIT · R RESET · / SEARCH · ESC CLOSE', 'TOPOLOGY SNAPSHOT': 'TOPOLOGY SNAPSHOT',
    'CONNECTING': 'CONNECTING', 'LIVE SNAPSHOT': 'LIVE SNAPSHOT', 'WAITING FOR SERVER': 'WAITING FOR SERVER',
    'READ ONLY': 'READ ONLY', 'DISPATCH ENABLED': 'DISPATCH ENABLED',
    'LINE SNAPSHOT UNAVAILABLE': 'LINE SNAPSHOT UNAVAILABLE', 'UNNAMED DEPOT': 'UNNAMED DEPOT',
    'SEG': 'SEG', 'LOADED': 'LOADED', 'UNLOADED': 'UNLOADED', 'ON': 'ON', 'OFF': 'OFF',
    'SENSOR': 'SENSOR', 'NONE': 'NONE', 'SAVED': 'SAVED', 'UNSAVED': 'UNSAVED',
    'COMMAND FAILED // SERVER UNAVAILABLE': 'COMMAND FAILED // SERVER UNAVAILABLE',
    'CHECKING NODE CANDIDATE': 'CHECKING NODE CANDIDATE', 'NO GRAPH NODE SELECTED': 'NO GRAPH NODE SELECTED',
    'LINE PATH SAVED': 'LINE PATH SAVED', 'SELECT REPLACEMENT NODE': 'SELECT REPLACEMENT NODE',
    'SELECT NODE TO INSERT': 'SELECT NODE TO INSERT',
    'NODE CHANGE CONFIRMED // UNSAVED': 'NODE CHANGE CONFIRMED // UNSAVED',
    'NODE CHANGE ABANDONED': 'NODE CHANGE ABANDONED', 'NODE DELETED // UNSAVED': 'NODE DELETED // UNSAVED',
    'NODE CHANGES CANCELED': 'NODE CHANGES CANCELED',
    'NODE CANDIDATE REJECTED // PREVIEW UNAVAILABLE': 'NODE CANDIDATE REJECTED // PREVIEW UNAVAILABLE',
    'UNBIND TARGET FIRST': 'UNBIND TARGET FIRST', 'BINDING CONFIRMED / UNSAVED': 'BINDING CONFIRMED / UNSAVED',
    'SELECTING APPROACH': 'SELECTING APPROACH', 'SELECTING TARGETS': 'SELECTING TARGETS',
    'TARGETS MUST BE A SUBSET OF APPROACH': 'TARGETS MUST BE A SUBSET OF APPROACH',
    'TARGET MUST BELONG TO APPROACH': 'TARGET MUST BELONG TO APPROACH',
    'CLEAR TARGETS FIRST': 'CLEAR TARGETS FIRST',
    'PULSE LENGTH MUST BE 1-1200 TICKS': 'PULSE LENGTH MUST BE 1-1200 TICKS',
    'QUARANTINED VEHICLE REMOVED': 'QUARANTINED VEHICLE REMOVED',
    'CONFIRM REJECTED // DELETE NOT PENDING': 'CONFIRM REJECTED // DELETE NOT PENDING',
    'CONFIRM REJECTED // VEHICLE NOT FOUND': 'CONFIRM REJECTED // VEHICLE NOT FOUND',
    'LINE SNAPSHOT': 'LINE SNAPSHOT', 'SAVE FAILED': 'SAVE FAILED'
  },
  'zh-Hans': {
    'SKIP TO MAP': '跳到地图', 'DISMISS': '关闭', 'SIGNAL DESK': '信号调度台', 'NIGHT MODE': '切换夜间', 'DAY MODE': '切换白天', 'RAILROUTE MODE': '切换 Rail Route', 'DRAWER WIDTH': '侧栏宽度', 'RIGHT DRAWER WIDTH': '右栏宽度', 'DIMENSION': '维度', 'REVISION': '修订',
    'OVERVIEW': '总览', 'SECTIONS': '区段', 'SIGNAL FACES': '信号面', 'VEHICLES': '列车',
    'FIT': '适应', 'RESET': '重置', 'DRAG HINT': '拖拽平移 · 滚轮缩放', 'SENSORS': '传感器',
    'Search sensors': '搜索传感器', 'PLAYERS': '玩家', 'SETTINGS': '设置', 'UI SCALE': '界面缩放',
    'REQUESTS': '请求', 'REQUEST QUEUE': '请求队列', 'LINE': '线路', 'REFRESH': '刷新',
    'TOPOLOGY': '拓扑', 'DEPOT PATH': '车库路径', 'SIGNAL NAME': '信号名称',
    'REDSTONE SENSOR': '红石传感器', 'CLOSE': '关闭', 'Name': '名称', 'Detection': '检测方式',
    'NATIVE DETECTION': '原生检测', 'BR AUTHORITY': 'BR 授权', 'Output': '输出',
    'CONTINUOUS': '持续', 'PULSE': '脉冲', 'Pulse length (ticks)': '脉冲长度（tick）',
    'APPROACH SECTIONS': '接近区段', 'TARGETED SECTIONS': '目标区段',
    'BIND': '绑定', 'CONFIRM': '确认', 'UNBIND': '解绑', 'CLEAR ALL': '全部清除',
    'CANCEL': '取消', 'SAVE': '保存', 'QUARANTINE': '隔离', 'RELEASE': '释放隔离', 'PATH EDIT': '路径编辑', 'CHANGE': '更换', 'ADD': '添加',
    'ABANDON': '放弃', 'DELETE': '删除', 'INDICATIONS': '图例', 'TRACK': '轨道',
    'SIGNAL': '信号', 'PLATFORM': '站台', 'OCCUPIED': '占用', 'LOCKED': '锁闭',
    'RESERVED': '预留', 'STATUS': '状态', 'SELECTED': '已选', 'APPROVE': '批准',
    'REVOKE': '撤销', 'OVERRIDE': '越红灯', 'SHORTCUTS': '快捷键',
    'SHORTCUT HINT': 'F 适应 · R 重置 · / 搜索 · ESC 关闭', 'TOPOLOGY SNAPSHOT': '拓扑快照',
    'CONNECTING': '连接中', 'LIVE SNAPSHOT': '实时快照', 'WAITING FOR SERVER': '等待服务器',
    'READ ONLY': '只读', 'DISPATCH ENABLED': '调度已启用',
    'LINE SNAPSHOT UNAVAILABLE': '线路快照不可用', 'UNNAMED DEPOT': '未命名车库',
    'SEG': '段', 'LOADED': '已加载', 'UNLOADED': '未加载', 'ON': '开启', 'OFF': '关闭',
    'SENSOR': '传感器', 'NONE': '无', 'SAVED': '已保存', 'UNSAVED': '未保存',
    'COMMAND FAILED // SERVER UNAVAILABLE': '命令失败 // 服务器不可用',
    'CHECKING NODE CANDIDATE': '检查节点候选', 'NO GRAPH NODE SELECTED': '未选择轨道节点',
    'LINE PATH SAVED': '线路路径已保存', 'SELECT REPLACEMENT NODE': '选择替换节点',
    'SELECT NODE TO INSERT': '选择要插入的节点',
    'NODE CHANGE CONFIRMED // UNSAVED': '节点更换已确认 // 未保存',
    'NODE CHANGE ABANDONED': '已放弃节点更换', 'NODE DELETED // UNSAVED': '节点已删除 // 未保存',
    'NODE CHANGES CANCELED': '节点修改已取消',
    'NODE CANDIDATE REJECTED // PREVIEW UNAVAILABLE': '节点候选拒绝 // 预览不可用',
    'UNBIND TARGET FIRST': '请先解绑目标区段', 'BINDING CONFIRMED / UNSAVED': '绑定已确认 / 未保存',
    'SELECTING APPROACH': '正在选择接近区段', 'SELECTING TARGETS': '正在选择目标区段',
    'TARGETS MUST BE A SUBSET OF APPROACH': '目标区段必须属于接近区段',
    'TARGET MUST BELONG TO APPROACH': '目标必须属于接近区段',
    'CLEAR TARGETS FIRST': '请先清除目标区段',
    'PULSE LENGTH MUST BE 1-1200 TICKS': '脉冲长度必须为 1-1200 tick',
    'QUARANTINED VEHICLE REMOVED': '已移除隔离列车',
    'CONFIRM REJECTED // DELETE NOT PENDING': '确认拒绝 // 未处于待删除状态',
    'CONFIRM REJECTED // VEHICLE NOT FOUND': '确认拒绝 // 未找到列车',
    'LINE SNAPSHOT': '线路快照', 'SAVE FAILED': '保存失败'
  },
  'zh-Hant': {
    'SKIP TO MAP': '跳至地圖', 'DISMISS': '關閉', 'SIGNAL DESK': '信號調度台', 'NIGHT MODE': '切換夜間', 'DAY MODE': '切換白天', 'RAILROUTE MODE': '切換 Rail Route', 'DRAWER WIDTH': '側欄寬度', 'RIGHT DRAWER WIDTH': '右欄寬度', 'DIMENSION': '維度', 'REVISION': '修訂',
    'OVERVIEW': '總覽', 'SECTIONS': '區段', 'SIGNAL FACES': '信號面', 'VEHICLES': '列車',
    'FIT': '適應', 'RESET': '重設', 'DRAG HINT': '拖曳平移 · 滾輪縮放', 'SENSORS': '感應器',
    'Search sensors': '搜尋感應器', 'PLAYERS': '玩家', 'SETTINGS': '設定', 'UI SCALE': '介面縮放',
    'REQUESTS': '請求', 'REQUEST QUEUE': '請求佇列', 'LINE': '路線', 'REFRESH': '重新整理',
    'TOPOLOGY': '拓撲', 'DEPOT PATH': '車庫路徑', 'SIGNAL NAME': '信號名稱',
    'REDSTONE SENSOR': '紅石感應器', 'CLOSE': '關閉', 'Name': '名稱', 'Detection': '偵測方式',
    'NATIVE DETECTION': '原生偵測', 'BR AUTHORITY': 'BR 授權', 'Output': '輸出',
    'CONTINUOUS': '持續', 'PULSE': '脈衝', 'Pulse length (ticks)': '脈衝長度（tick）',
    'APPROACH SECTIONS': '接近區段', 'TARGETED SECTIONS': '目標區段',
    'BIND': '綁定', 'CONFIRM': '確認', 'UNBIND': '解除綁定', 'CLEAR ALL': '全部清除',
    'CANCEL': '取消', 'SAVE': '儲存', 'QUARANTINE': '隔離', 'RELEASE': '解除隔離', 'PATH EDIT': '路徑編輯', 'CHANGE': '更換', 'ADD': '新增',
    'ABANDON': '放棄', 'DELETE': '刪除', 'INDICATIONS': '圖例', 'TRACK': '軌道',
    'SIGNAL': '信號', 'PLATFORM': '月台', 'OCCUPIED': '佔用', 'LOCKED': '鎖閉',
    'RESERVED': '預留', 'STATUS': '狀態', 'SELECTED': '已選', 'APPROVE': '批准',
    'REVOKE': '撤銷', 'OVERRIDE': '越紅燈', 'SHORTCUTS': '快速鍵',
    'SHORTCUT HINT': 'F 適應 · R 重設 · / 搜尋 · ESC 關閉', 'TOPOLOGY SNAPSHOT': '拓撲快照',
    'CONNECTING': '連線中', 'LIVE SNAPSHOT': '即時快照', 'WAITING FOR SERVER': '等待伺服器',
    'READ ONLY': '唯讀', 'DISPATCH ENABLED': '調度已啟用',
    'LINE SNAPSHOT UNAVAILABLE': '路線快照不可用', 'UNNAMED DEPOT': '未命名車庫',
    'SEG': '段', 'LOADED': '已載入', 'UNLOADED': '未載入', 'ON': '開啟', 'OFF': '關閉',
    'SENSOR': '感應器', 'NONE': '無', 'SAVED': '已儲存', 'UNSAVED': '未儲存',
    'COMMAND FAILED // SERVER UNAVAILABLE': '命令失敗 // 伺服器不可用',
    'CHECKING NODE CANDIDATE': '檢查節點候選', 'NO GRAPH NODE SELECTED': '未選取軌道節點',
    'LINE PATH SAVED': '路線已儲存', 'SELECT REPLACEMENT NODE': '選取替換節點',
    'SELECT NODE TO INSERT': '選取要插入的節點',
    'NODE CHANGE CONFIRMED // UNSAVED': '節點更換已確認 // 未儲存',
    'NODE CHANGE ABANDONED': '已放棄節點更換', 'NODE DELETED // UNSAVED': '節點已刪除 // 未儲存',
    'NODE CHANGES CANCELED': '節點修改已取消',
    'NODE CANDIDATE REJECTED // PREVIEW UNAVAILABLE': '節點候選拒絕 // 預覽不可用',
    'UNBIND TARGET FIRST': '請先解除目標區段', 'BINDING CONFIRMED / UNSAVED': '綁定已確認 / 未儲存',
    'SELECTING APPROACH': '正在選取接近區段', 'SELECTING TARGETS': '正在選取目標區段',
    'TARGETS MUST BE A SUBSET OF APPROACH': '目標區段必須屬於接近區段',
    'TARGET MUST BELONG TO APPROACH': '目標必須屬於接近區段',
    'CLEAR TARGETS FIRST': '請先清除目標區段',
    'PULSE LENGTH MUST BE 1-1200 TICKS': '脈衝長度必須為 1-1200 tick',
    'QUARANTINED VEHICLE REMOVED': '已移除隔離列車',
    'CONFIRM REJECTED // DELETE NOT PENDING': '確認拒絕 // 未處於待刪除狀態',
    'CONFIRM REJECTED // VEHICLE NOT FOUND': '確認拒絕 // 找不到列車',
    'LINE SNAPSHOT': '路線快照', 'SAVE FAILED': '儲存失敗'
  },
  ja: {
    'SKIP TO MAP': 'マップへ移動', 'DISMISS': '閉じる', 'SIGNAL DESK': '信号指令卓', 'NIGHT MODE': '夜間へ切替', 'DAY MODE': '昼間へ切替', 'RAILROUTE MODE': 'Rail Route へ切替', 'DRAWER WIDTH': '左幅', 'RIGHT DRAWER WIDTH': '右幅', 'DIMENSION': 'ディメンション', 'REVISION': 'リビジョン',
    'OVERVIEW': '概要', 'SECTIONS': '区間', 'SIGNAL FACES': '信号面', 'VEHICLES': '車両',
    'FIT': '全体表示', 'RESET': 'リセット', 'DRAG HINT': 'ドラッグで移動 · スクロールでズーム', 'SENSORS': 'センサー',
    'Search sensors': 'センサーを検索', 'PLAYERS': 'プレイヤー', 'SETTINGS': '設定', 'UI SCALE': 'UI スケール',
    'REQUESTS': 'リクエスト', 'REQUEST QUEUE': 'リクエストキュー', 'LINE': '路線', 'REFRESH': '更新',
    'TOPOLOGY': 'トポロジー', 'DEPOT PATH': '車庫経路', 'SIGNAL NAME': '信号名',
    'REDSTONE SENSOR': 'レッドストーンセンサー', 'CLOSE': '閉じる', 'Name': '名前', 'Detection': '検知方式',
    'NATIVE DETECTION': '標準検知', 'BR AUTHORITY': 'BR 権限', 'Output': '出力',
    'CONTINUOUS': '連続', 'PULSE': 'パルス', 'Pulse length (ticks)': 'パルス長（tick）',
    'APPROACH SECTIONS': '接近区間', 'TARGETED SECTIONS': '対象区間',
    'BIND': '割り当て', 'CONFIRM': '確認', 'UNBIND': '解除', 'CLEAR ALL': 'すべて解除',
    'CANCEL': 'キャンセル', 'SAVE': '保存', 'QUARANTINE': '隔離', 'RELEASE': '隔離解除', 'PATH EDIT': '経路編集', 'CHANGE': '変更', 'ADD': '追加',
    'ABANDON': '破棄', 'DELETE': '削除', 'INDICATIONS': '凡例', 'TRACK': '線路',
    'SIGNAL': '信号', 'PLATFORM': 'ホーム', 'OCCUPIED': '占有', 'LOCKED': 'ロック',
    'RESERVED': '予約', 'STATUS': '状態', 'SELECTED': '選択中', 'APPROVE': '承認',
    'REVOKE': '取消', 'OVERRIDE': '信号無視', 'SHORTCUTS': 'ショートカット',
    'SHORTCUT HINT': 'F 全体表示 · R リセット · / 検索 · ESC 閉じる', 'TOPOLOGY SNAPSHOT': 'トポロジースナップショット',
    'CONNECTING': '接続中', 'LIVE SNAPSHOT': 'ライブスナップショット', 'WAITING FOR SERVER': 'サーバーを待機中',
    'READ ONLY': '読み取り専用', 'DISPATCH ENABLED': '運行管理有効',
    'LINE SNAPSHOT UNAVAILABLE': '路線スナップショットを取得できません', 'UNNAMED DEPOT': '名称なし車庫',
    'SEG': '区間', 'LOADED': '読み込み済み', 'UNLOADED': '未読み込み', 'ON': 'オン', 'OFF': 'オフ',
    'SENSOR': 'センサー', 'NONE': 'なし', 'SAVED': '保存しました', 'UNSAVED': '未保存',
    'COMMAND FAILED // SERVER UNAVAILABLE': 'コマンド失敗 // サーバー利用不可',
    'CHECKING NODE CANDIDATE': 'ノード候補を確認中', 'NO GRAPH NODE SELECTED': '線路ノード未選択',
    'LINE PATH SAVED': '路線を保存しました', 'SELECT REPLACEMENT NODE': '置換ノードを選択',
    'SELECT NODE TO INSERT': '挿入するノードを選択',
    'NODE CHANGE CONFIRMED // UNSAVED': 'ノード変更を確認 // 未保存',
    'NODE CHANGE ABANDONED': 'ノード変更を破棄', 'NODE DELETED // UNSAVED': 'ノードを削除 // 未保存',
    'NODE CHANGES CANCELED': 'ノード変更をキャンセル',
    'NODE CANDIDATE REJECTED // PREVIEW UNAVAILABLE': 'ノード候補拒否 // プレビュー不可',
    'UNBIND TARGET FIRST': '先に対象区間を解除してください', 'BINDING CONFIRMED / UNSAVED': '割り当て確認済み / 未保存',
    'SELECTING APPROACH': '接近区間を選択中', 'SELECTING TARGETS': '対象区間を選択中',
    'TARGETS MUST BE A SUBSET OF APPROACH': '対象区間は接近区間に含めてください',
    'TARGET MUST BELONG TO APPROACH': '対象は接近区間に含めてください',
    'CLEAR TARGETS FIRST': '対象区間を先に解除してください',
    'PULSE LENGTH MUST BE 1-1200 TICKS': 'パルス長は1-1200 tickです',
    'QUARANTINED VEHICLE REMOVED': '隔離車両を削除しました',
    'CONFIRM REJECTED // DELETE NOT PENDING': '確認拒否 // 削除待ちではありません',
    'CONFIRM REJECTED // VEHICLE NOT FOUND': '確認拒否 // 車両が見つかりません',
    'LINE SNAPSHOT': '路線スナップショット', 'SAVE FAILED': '保存失敗'
  }
};

Object.assign(I18N['zh-Hans'], {
  'SELECTED VEHICLE':'选中列车','Search requests':'搜索请求','SERVICE ROUTES':'服务线路','CLEAR ROUTE FILTER':'清除线路筛选','ALL STATES':'全部状态',
  'REMOVAL / MAINTENANCE':'移除 / 维护','REMOVAL DOES NOT STOP THE VEHICLE':'标记移除不会使列车停车','SELECT A VEHICLE FROM MAP OR REQUEST QUEUE':'从地图或请求队列选择列车',
  'SAVE OR CANCEL PATH EDIT FIRST':'请先保存或取消路径编辑'
});
Object.assign(I18N['zh-Hant'], {
  'SELECTED VEHICLE':'已選列車','Search requests':'搜尋請求','SERVICE ROUTES':'服務路線','CLEAR ROUTE FILTER':'清除路線篩選','ALL STATES':'全部狀態',
  'REMOVAL / MAINTENANCE':'移除 / 維護','REMOVAL DOES NOT STOP THE VEHICLE':'標記移除不會使列車停車','SELECT A VEHICLE FROM MAP OR REQUEST QUEUE':'從地圖或請求佇列選擇列車',
  'SAVE OR CANCEL PATH EDIT FIRST':'請先儲存或取消路徑編輯'
});
Object.assign(I18N.ja, {
  'SELECTED VEHICLE':'選択車両','Search requests':'要求を検索','SERVICE ROUTES':'運行系統','CLEAR ROUTE FILTER':'系統の絞り込みを解除','ALL STATES':'全状態',
  'REMOVAL / MAINTENANCE':'撤去 / 保守','REMOVAL DOES NOT STOP THE VEHICLE':'撤去マークは列車を停止させません','SELECT A VEHICLE FROM MAP OR REQUEST QUEUE':'地図または要求一覧から車両を選択',
  'SAVE OR CANCEL PATH EDIT FIRST':'経路編集を保存またはキャンセルしてください'
});

Object.assign(I18N['zh-Hans'], {
  'ROUTE':'线路','DESTINATION':'终点','REQUEST ID':'请求 ID','SPEED':'速度','NEXT STOP':'下一站','DISPATCH RESULT':'调度结果','NO COMMAND RESULT':'尚无调度操作结果',
  'REQUEST STATUS':'请求状态','REASON':'原因','AUTHORIZATION':'授权','ONE-SHOT OVERRIDE':'单次越红许可','GRANTED':'已授予','ACTIVE':'有效',
  'REQUEST DISTANCES':'请求距离','HEAD':'车头','ROUTE END':'进路终点','CONTROL DISTANCE':'控制距离','AUTHORIZATION END':'授权终点',
  'BLOCKS OCC / AUTH / LOCK':'区间 占用 / 授权 / 锁闭','SECTION EVIDENCE':'区段证据','PHYSICAL OCCUPANCY':'实体占用','AUTHORIZED SECTIONS':'已授权区段',
  'RESERVED (THIS REQUEST)':'预留（本请求）','LOCKED (THIS REQUEST)':'锁闭（本请求）','REQUEST SECTIONS':'请求相关区段','REQUESTED':'请求中','THIS VEHICLE':'本列车','THIS REQUEST':'本请求',
  'DISPATCH CONTROL':'调度控制','RECENT EVENTS':'最近事件','MAINTENANCE':'维护','REMOVAL PENDING':'等待移除','MARKED FOR REMOVAL':'已标记移除','NORMAL':'正常',
  'ALL':'全部','WAITING':'等待','AUTHORIZED':'已授权','STATE':'状态','NEXT':'下一站','TRAIN':'列车'
});
Object.assign(I18N['zh-Hant'], {
  'ROUTE':'路線','DESTINATION':'終點','REQUEST ID':'請求 ID','SPEED':'速度','NEXT STOP':'下一站','DISPATCH RESULT':'調度結果','NO COMMAND RESULT':'尚無調度操作結果',
  'REQUEST STATUS':'請求狀態','REASON':'原因','AUTHORIZATION':'授權','ONE-SHOT OVERRIDE':'單次越紅許可','GRANTED':'已授予','ACTIVE':'有效',
  'REQUEST DISTANCES':'請求距離','HEAD':'車頭','ROUTE END':'進路終點','CONTROL DISTANCE':'控制距離','AUTHORIZATION END':'授權終點',
  'BLOCKS OCC / AUTH / LOCK':'區間 佔用 / 授權 / 鎖閉','SECTION EVIDENCE':'區段證據','PHYSICAL OCCUPANCY':'實體佔用','AUTHORIZED SECTIONS':'已授權區段',
  'RESERVED (THIS REQUEST)':'預留（本請求）','LOCKED (THIS REQUEST)':'鎖閉（本請求）','REQUEST SECTIONS':'請求相關區段','REQUESTED':'請求中','THIS VEHICLE':'本列車','THIS REQUEST':'本請求',
  'DISPATCH CONTROL':'調度控制','RECENT EVENTS':'最近事件','MAINTENANCE':'維護','REMOVAL PENDING':'等待移除','MARKED FOR REMOVAL':'已標記移除','NORMAL':'正常',
  'ALL':'全部','WAITING':'等待','AUTHORIZED':'已授權','STATE':'狀態','NEXT':'下一站','TRAIN':'列車'
});
Object.assign(I18N.ja, {
  'ROUTE':'運行系統','DESTINATION':'行先','REQUEST ID':'要求 ID','SPEED':'速度','NEXT STOP':'次駅','DISPATCH RESULT':'指令結果','NO COMMAND RESULT':'指令結果なし',
  'REQUEST STATUS':'要求状態','REASON':'理由','AUTHORIZATION':'進路許可','ONE-SHOT OVERRIDE':'一回限りの停止信号通過許可','GRANTED':'許可済','ACTIVE':'有効',
  'REQUEST DISTANCES':'要求距離','HEAD':'列車先頭','ROUTE END':'進路終端','CONTROL DISTANCE':'制御距離','AUTHORIZATION END':'許可終端',
  'BLOCKS OCC / AUTH / LOCK':'閉塞 占有 / 許可 / 鎖錠','SECTION EVIDENCE':'区間情報','PHYSICAL OCCUPANCY':'物理占有','AUTHORIZED SECTIONS':'許可区間',
  'RESERVED (THIS REQUEST)':'予約（本要求）','LOCKED (THIS REQUEST)':'鎖錠（本要求）','REQUEST SECTIONS':'要求関連区間','REQUESTED':'要求中','THIS VEHICLE':'当該車両','THIS REQUEST':'本要求',
  'DISPATCH CONTROL':'指令操作','RECENT EVENTS':'最近の事象','MAINTENANCE':'保守','REMOVAL PENDING':'撤去待ち','MARKED FOR REMOVAL':'撤去マーク済','NORMAL':'通常',
  'ALL':'全て','WAITING':'待機','AUTHORIZED':'許可済','STATE':'状態','NEXT':'次駅','TRAIN':'列車'
});

const THEME_META = [
  { id: 'day', label: 'DAY · LIEFLAT', detail: 'Paper desk / quiet hierarchy' },
  { id: 'night', label: 'NIGHT · CONTROL ROOM', detail: 'Original operator console' },
  { id: 'railroute', label: 'RAILROUTE · SIGNAL BOARD', detail: 'Hard panels / geometric map' },
  { id: 'hmi', label: 'HMI · HIGH PERFORMANCE', detail: 'Muted normal state / sharp alarms' },
  { id: 'occ', label: 'OCC · TRAFFIC DESK', detail: 'Operations center / task lanes' },
  { id: 'schematic', label: 'SCHEMATIC · BECK GRID', detail: 'Transit diagram / clean geometry' },
  { id: 'metro', label: 'METRO · MINIMAL FLOW', detail: 'Bright map / reduced chrome' },
  { id: 'swiss', label: 'SWISS · PAPER GRID', detail: 'Editorial grid / precise type' },
  { id: 'brutalist', label: 'BRUTALIST · SIGNAL BLOCKS', detail: 'Thick ink / hard offset panels' },
  { id: 'glass', label: 'GLASS · NIGHT MAP', detail: 'Translucent layers / luminous map' },
  { id: 'bauhaus', label: 'BAUHAUS · PRIMARY GRID', detail: 'Red blue yellow / asymmetric blocks' },
  { id: 'bento', label: 'BENTO · DATA TILES', detail: 'Modular cards / compact workspace' }
];
let language = storage.getItem('mtrbr-language') || 'en';
let theme = storage.getItem('mtrbr-theme') || 'night';
if (!THEME_META.some(option => option.id === theme)) theme = 'night';
function tr(value) {
  const table = I18N[language] || I18N.en;
  if (table[value]) return table[value];
  const prefix = Object.keys(table).filter(key => key.length > 3 && value.startsWith(key + ' // ')).sort((a, b) => b.length - a.length)[0];
  return prefix ? table[prefix] + value.slice(prefix.length) : value;
}

/* ── interface scale ─────────────────────────────────────── */
const uiScale = document.querySelector('#ui-scale');
const uiScaleValue = document.querySelector('#ui-scale-value');
function applyUiScale(value) {
  const clamped = Math.max(50, Math.min(200, Number(value) || 100));
  document.documentElement.style.setProperty('--ui-scale', clamped / 100);
  uiScale.value = clamped;
  uiScaleValue.textContent = `${clamped}%`;
  storage.setItem('mtrbr-ui-scale', clamped);
}
uiScale.addEventListener('input', () => applyUiScale(uiScale.value));
applyUiScale(storage.getItem('mtrbr-ui-scale') || '100');
function applyRailWidth(value) {
  const clamped = Math.max(240, Math.min(420, Number(value) || 288));
  document.documentElement.style.setProperty('--rail-w', `${clamped}px`);
  storage.setItem('mtrbr-rail-width', clamped);
}
applyRailWidth(storage.getItem('mtrbr-rail-width') || '288');
function applyInspectorWidth(value) {
  const clamped = Math.max(210, Math.min(360, Number(value) || 246));
  document.documentElement.style.setProperty('--inspector-w', `${clamped}px`);
  storage.setItem('mtrbr-inspector-width', clamped);
}
applyInspectorWidth(storage.getItem('mtrbr-inspector-width') || '344');
function resizeDrawer(side, event) {
  if (document.body.classList.contains('resizing-drawer')) return;
  event.preventDefault();
  event.stopPropagation();
  const handle = event.currentTarget;
  const startX = event.clientX;
  const rootStyles = getComputedStyle(document.documentElement);
  const startWidth = Number.parseFloat(rootStyles.getPropertyValue(side === 'left' ? '--rail-w' : '--inspector-w')) || (side === 'left' ? 288 : 246);
  const move = moveEvent => {
    const delta = moveEvent.clientX - startX;
    if (side === 'left') applyRailWidth(startWidth + delta);
    else applyInspectorWidth(startWidth - delta);
  };
  let active = true;
  const stop = stopEvent => {
    if (!active) return;
    active = false;
    document.body.classList.remove('resizing-drawer');
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', stop);
    document.removeEventListener('pointercancel', stop);
    document.removeEventListener('mousemove', move);
    document.removeEventListener('mouseup', stop);
  };
  document.body.classList.add('resizing-drawer');
  if (handle.setPointerCapture && event.pointerId !== undefined) handle.setPointerCapture(event.pointerId);
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', stop);
  document.addEventListener('pointercancel', stop);
  document.addEventListener('mousemove', move);
  document.addEventListener('mouseup', stop);
}
document.querySelector('#rail-resizer').addEventListener('pointerdown', event => resizeDrawer('left', event));
document.querySelector('#inspector-resizer').addEventListener('pointerdown', event => resizeDrawer('right', event));
document.querySelector('#rail-resizer').addEventListener('mousedown', event => resizeDrawer('left', event));
document.querySelector('#inspector-resizer').addEventListener('mousedown', event => resizeDrawer('right', event));

/* ── language ────────────────────────────────────────────── */
function applyLanguage() {
  document.documentElement.lang = language;
  document.body.dataset.language = language;
  document.querySelectorAll('#language-switcher button').forEach(button => {
    button.textContent = LANGUAGE_NAMES[button.dataset.language];
    button.classList.toggle('active', button.dataset.language === language);
  });
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = tr(element.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(input => {
    const key = input.dataset.i18nPlaceholder;
    input.placeholder = tr(key);
    input.setAttribute('aria-label', tr(key));
  });
  const themeToggle = document.querySelector('#theme-toggle');
  themeToggle.textContent = THEME_META.find(option => option.id === theme)?.label || theme.toUpperCase();
  themeToggle.setAttribute('aria-pressed', 'false');
  renderThemeOptions();
  renderPanels();
  renderLines();
  if (typeof renderSensorList === 'function') renderSensorList();
  if (typeof renderSensorEditor === 'function') renderSensorEditor();
  draw();
}
document.querySelectorAll('#language-switcher button').forEach(button => button.addEventListener('click', () => {
  language = button.dataset.language;
  storage.setItem('mtrbr-language', language);
  location.reload();
}));
const themeMenu = document.querySelector('#theme-menu');
const themeOptions = document.querySelector('#theme-options');
if (themeMenu) document.body.append(themeMenu);
function renderThemeOptions() {
  if (!themeOptions) return;
  themeOptions.innerHTML = THEME_META.map(option => `<button type="button" class="theme-option${option.id === theme ? ' active' : ''}" data-theme-option="${option.id}" role="option" aria-selected="${option.id === theme}"><strong>${option.label}</strong><small>${option.detail}</small></button>`).join('');
  themeOptions.querySelectorAll('[data-theme-option]').forEach(button => button.addEventListener('click', () => {
    theme = button.dataset.themeOption;
    storage.setItem('mtrbr-theme', theme);
    applyTheme(theme);
    themeMenu.hidden = true;
  }));
}
document.querySelector('#theme-toggle').addEventListener('click', () => {
  themeMenu.hidden = !themeMenu.hidden;
  if (!themeMenu.hidden) renderThemeOptions();
});
document.querySelector('#theme-menu-close').addEventListener('click', () => { themeMenu.hidden = true; });
document.addEventListener('pointerdown', event => {
  if (!themeMenu.hidden && !themeMenu.contains(event.target) && event.target !== document.querySelector('#theme-toggle')) themeMenu.hidden = true;
});

/* ── state ───────────────────────────────────────────────── */
const canvas = document.querySelector('#diagram');
const ctx = canvas.getContext('2d');
const SANS = '"Plex Sans", "SarasaSC", "Microsoft YaHei", system-ui, sans-serif';
const MONO = '"Plex Mono", "SarasaSC", ui-monospace, monospace';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = { x: 0, y: 0, scale: 1, dragging: false, lastX: 0, lastY: 0, fitted: false };
let topology = null;
let state = null;
let lines = null;
const token = new URLSearchParams(window.location.search).get('token') || '';
const deviceStorageKey = 'mtrbr-web-device-id';
const deviceId = (() => {
  let value = storage.getItem(deviceStorageKey);
  if (!value) {
    value = window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    storage.setItem(deviceStorageKey, value);
  }
  return value;
})();
const requestOptions = token ? { headers: { 'X-MTRBR-Token': token, 'X-MTRBR-Device': deviceId } } : {};
let canDispatch = false;
let sessionCanDispatch = false;
let snapshotTimestamp = 0;
let snapshotReceivedAt = 0;
let connectionError = 'CONNECTING';
let dispatchBusy = false;
const SNAPSHOT_MAX_AGE = 6000;
const recentEvents = [];
let lastVehicleDetailMarkup = '', lastVehicleDetailId = null, lastVehicleOverviewMarkup = '';
const vehicleDispatchResults = new Map();
let lastHealthLabel = 'CONNECTING';
let invalidationReason = '';
let dismissedInvalidationReason = '';
let refreshInFlight = false;
let selectedVehicleId = null;
let requestStateFilter = 'ALL', requestRouteFilter = null, requestSearch = '';
let lastRequestMarkup = '', lastRouteMarkup = '';
let vehicleActionBusy = false, panStart = null, suppressCanvasClick = false;
let placedMapLabels = [];
let hoveredVehicleId = null;
let vehicleMarkers = [];
let deleteVehicleId = null;
let deleteArmed = false;
const vehicleQuarantineStates = new Map();
let hoveredSignalId = null;
let signalDrag = null;
let selectedLineId = null;
let selectedNodeIndex = null;
let nodeChangeMode = false;
let nodeAddMode = false;
let nodeCandidate = null;
let nodeDraft = null;
let nodePreview = null;
let draftPreview = null;
let lineSaveBusy = false;
let lineSaveUncertain = false;
let nodePreviewSerial = 0;
let lineNodePress = null;
const signalOffsets = JSON.parse(storage.getItem('mtrbr-signal-offsets') || '{}');

/* ── helpers ─────────────────────────────────────────────── */
async function api(path, options = {}) {
  const response = await fetch(path, {
    cache: 'no-store',
    ...requestOptions,
    ...options,
    headers: { ...(requestOptions.headers || {}), ...(options.headers || {}) }
  });
  if (response.status === 403) {
    sessionCanDispatch = false;
    updateSnapshotHealth();
  }
  return response;
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function setStatus(text, tone = '') {
  const element = document.querySelector('#status');
  element.textContent = tr(text);
  element.dataset.tone = tone;
  element.dataset.duplicate = 'false';
  element.dataset.empty = String(!text || text==='--');
  if (tone === 'error') rememberEvent(text, tone);
}
function rememberEvent(text, tone) {
  if (recentEvents[0]?.text === text && recentEvents[0]?.tone === tone) return;
  recentEvents.unshift({ time: new Date().toLocaleTimeString(), text: String(text), tone });
  recentEvents.splice(8);
  document.querySelector('#command-history').innerHTML = recentEvents.map(entry =>
    `<li data-tone="${escapeHtml(entry.tone)}"><time>${escapeHtml(entry.time)}</time> ${escapeHtml(tr(entry.text))}</li>`).join('');
}
function commandResult(text, tone) {
  setStatus(text, tone);
  rememberEvent(text, tone);
}
function snapshotAge() {
  return snapshotTimestamp ? Math.max(0, Date.now() - snapshotTimestamp, performance.now() - snapshotReceivedAt) : Infinity;
}
function updateSnapshotHealth(render = true) {
  const age = snapshotAge();
  const fresh = Number.isFinite(age) && age <= SNAPSHOT_MAX_AGE && !connectionError;
  const nextCanDispatch = fresh && sessionCanDispatch;
  const changed = canDispatch !== nextCanDispatch;
  canDispatch = nextCanDispatch;
  const label = connectionError || (fresh ? 'LIVE' : 'STALE SNAPSHOT');
  if (label === 'STALE SNAPSHOT' && lastHealthLabel !== label) rememberEvent(label, 'error');
  lastHealthLabel = label;
  const ageLabel = Number.isFinite(age) ? `${(age / 1000).toFixed(1)} s` : '-- s';
  document.querySelector('#snapshot-age').textContent = ageLabel;
  const health = document.querySelector('#snapshot-health');
  const healthText = `${label}${fresh ? '' : ' · READ ONLY'}`;
  if (health.textContent !== healthText) health.textContent = healthText;
  health.dataset.tone = fresh ? 'ok' : 'error';
  setConn(fresh ? 'live' : connectionError === 'CONNECTING' ? 'pending' : 'error', label);
  if (changed) {
    if (render) renderPanels();
    if (deleteVehicleId !== null) openVehicleDeleteControls(deleteVehicleId);
    const signalForm = document.querySelector('#signal-name-form');
    signalForm.querySelector('button').disabled = !canDispatch;
    document.querySelector('#signal-name').disabled = !canDispatch;
    if (typeof renderSensorEditor === 'function') renderSensorEditor();
  }
}
function setConn(stateName, text) {
  document.querySelector('#conn').dataset.state = stateName;
  document.querySelector('#conn-text').textContent = tr(text);
}
let toastTimer = null;
function flash(text, tone = '') {
  const element = document.querySelector('#toast');
  element.textContent = tr(text);
  element.dataset.tone = tone;
  element.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { element.hidden = true; }, 2600);
}
function setMapTitle(key) {
  const element = document.querySelector('#map-title-text');
  element.dataset.i18n = key;
  element.textContent = tr(key);
}
function shortCodeCompare(left, right) {
  const first = String(left || '').toUpperCase();
  const second = String(right || '').toUpperCase();
  const firstStartsDigit = /^[0-9]/.test(first);
  const secondStartsDigit = /^[0-9]/.test(second);
  if (firstStartsDigit !== secondStartsDigit) return firstStartsDigit ? -1 : 1;
  const length = Math.min(first.length, second.length);
  for (let index = 0; index < length; index++) {
    const difference = first.charCodeAt(index) - second.charCodeAt(index);
    if (difference) return difference;
  }
  return first.length - second.length;
}

function updateInvalidation(reason) {
  invalidationReason = reason || '';
  const modal = document.querySelector('#token-invalidation');
  const message = document.querySelector('#token-invalidation-message');
  if (!invalidationReason || dismissedInvalidationReason === invalidationReason) {
    modal.hidden = true;
    return;
  }
  message.textContent = invalidationReason === 'LEAKED'
    ? 'TOKEN INVALIDATION: HAS BEEN LEAKED'
    : invalidationReason === 'PLAYER_OFFLINE'
      ? 'TOKEN INVALIDATION: PLAYER OFFLINE'
      : `TOKEN INVALIDATION: ${invalidationReason}`;
  modal.hidden = false;
  document.querySelector('#token-invalidation-close').focus();
}

/* ── geometry ────────────────────────────────────────────── */
function resize() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width * devicePixelRatio));
  canvas.height = Math.max(1, Math.floor(rect.height * devicePixelRatio));
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  draw();
}
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left - view.x) / view.scale, z: (event.clientY - rect.top - view.y) / view.scale };
}
function selectedDimension() { return topology && topology.dimensions && topology.dimensions[0]; }
function selectedState() {
  const data = selectedDimension();
  return data && state && state.dimensions && state.dimensions.find(item => item.id === data.id);
}
function selectedLineDimension() {
  const data = selectedDimension();
  return data && lines && lines.dimensions && lines.dimensions.find(item => item.id === data.id);
}
function selectedLine() { return selectedLineDimension()?.depots?.find(line => line.id === selectedLineId) || null; }
function lineMode() { return selectedLine() !== null; }

function fit() {
  const data = selectedDimension();
  if (!data) return;
  const line = selectedLine();
  const points = line ? line.segments.flatMap(segment => segment.points) : data.rails.flatMap(rail => rail.points);
  if (!points.length) return;
  const xs = points.map(point => point[0]);
  const zs = points.map(point => point[1]);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minZ = Math.min(...zs), maxZ = Math.max(...zs);
  view.scale = Math.max(.05, Math.min(w / Math.max(1, maxX - minX) * .82, h / Math.max(1, maxZ - minZ) * .78));
  view.x = w / 2 - (minX + maxX) / 2 * view.scale;
  view.y = h / 2 - (minZ + maxZ) / 2 * view.scale;
  view.fitted = true;
  draw();
}

/* ── map palette ─────────────────────────────────────────── */
const COLOR = {
  track: '#5b6b75',
  trackDim: '#3d4a52',
  occupied: '#d24a4a',
  locked: '#e8eef1',
  reserved: '#e0a33c',
  platform: '#e0a33c',
  signalStem: '#6b7d88',
  signalRing: '#05080a',
  repeater: 'rgba(90, 169, 230, .5)',
  vehicle: '#5aa9e6',
  vehicleBg: '#06090b',
  line: '#5aa9e6',
  linePlatform: '#e0a33c',
  lineBroken: '#e05252',
  node: '#9bd0f5',
  nodeSelected: '#e0a33c',
  candidateOk: '#f4e07a',
  candidateBad: '#e05252',
  highlight: '#e0a33c',
  label: '#dfe7ec',
  halo: '#06090b'
};
const ASPECT_COLOR = { GREEN: '#3ecf8e', RED: '#e05252', YELLOW: '#e0a33c', DOUBLE_YELLOW: '#f2cd6b', UNKNOWN: '#5b6b75' };const THEME_CANVAS = {
  night: { track: '#5b6b75', trackDim: '#3d4a52', occupied: '#d24a4a', locked: '#e8eef1', reserved: '#e0a33c', platform: '#e0a33c', signalStem: '#6b7d88', signalRing: '#05080a', repeater: 'rgba(90, 169, 230, .5)', vehicle: '#5aa9e6', vehicleBg: '#06090b', line: '#5aa9e6', linePlatform: '#e0a33c', lineBroken: '#e05252', node: '#9bd0f5', nodeSelected: '#e0a33c', candidateOk: '#f4e07a', candidateBad: '#e05252', highlight: '#e0a33c', label: '#dfe7ec', halo: '#06090b' },
  day: { track: '#8f8e88', trackDim: '#c6c5bf', occupied: '#f5572f', locked: '#1c1c1a', reserved: '#d4a017', platform: '#d4a017', signalStem: '#8f8e88', signalRing: '#f0efeb', repeater: 'rgba(31, 30, 28, .36)', vehicle: '#1c1c1a', vehicleBg: '#f0efeb', line: '#1c1c1a', linePlatform: '#d4a017', lineBroken: '#f5572f', node: '#6a6963', nodeSelected: '#f5572f', candidateOk: '#d4a017', candidateBad: '#f5572f', highlight: '#f5572f', label: '#1c1c1a', halo: '#f0efeb' },
  railroute: { track: '#cfcfcf', trackDim: '#767676', occupied: '#ff2523', locked: '#ffffff', reserved: '#fd7800', platform: '#fddc00', signalStem: '#767676', signalRing: '#01050f', repeater: 'rgba(12, 140, 211, .7)', vehicle: '#fddc00', vehicleBg: '#111111', line: '#fddc00', linePlatform: '#fddc00', lineBroken: '#ff2523', node: '#cfcfcf', nodeSelected: '#fddc00', candidateOk: '#42d800', candidateBad: '#ff2523', highlight: '#fddc00', label: '#ffffff', halo: '#01050f' }
};
const THEME_ASPECT = {
  night: { GREEN: '#3ecf8e', RED: '#e05252', YELLOW: '#e0a33c', DOUBLE_YELLOW: '#f2cd6b', UNKNOWN: '#5b6b75' },
  day: { GREEN: '#43593b', RED: '#f5572f', YELLOW: '#d4a017', DOUBLE_YELLOW: '#acada0', UNKNOWN: '#8f8e88' },
  railroute: { GREEN: '#42d800', RED: '#ff2523', YELLOW: '#fddc00', DOUBLE_YELLOW: '#fd7800', UNKNOWN: '#767676' }
};
Object.assign(THEME_CANVAS, {
  hmi: { ...THEME_CANVAS.night, track: '#9aa8bd', trackDim: '#4e5a70', platform: '#8fd3ff', line: '#8fd3ff', linePlatform: '#ffbf69', vehicle: '#8fd3ff', label: '#f2f5fa' },
  occ: { ...THEME_CANVAS.night, track: '#86a7b5', trackDim: '#365667', platform: '#19d3e6', line: '#19d3e6', linePlatform: '#ffb84d', vehicle: '#19d3e6', label: '#e8f7fb' },
  schematic: { ...THEME_CANVAS.day, track: '#39424e', trackDim: '#a7afb2', occupied: '#c62828', locked: '#6d28d9', reserved: '#075985', platform: '#d52b2b', line: '#1f5aa6', linePlatform: '#16845b', vehicle: '#1c1c1a', vehicleBg: '#ffffff', label: '#1c1c1a', halo: '#fbfaf6' },
  metro: { ...THEME_CANVAS.day, track: '#766f64', trackDim: '#c9b98e', occupied: '#b91c1c', locked: '#4c1d95', reserved: '#b45309', platform: '#edb700', line: '#1d6fd1', linePlatform: '#e26f26', vehicle: '#28241f', vehicleBg: '#fffdf7', label: '#28241f', halo: '#fff9ea' },
  swiss: { ...THEME_CANVAS.day, track: '#252525', trackDim: '#aaa8a0', occupied: '#d81e05', locked: '#075985', reserved: '#c2410c', platform: '#e3342f', line: '#1c1c1a', linePlatform: '#16845b', vehicle: '#1c1c1a', vehicleBg: '#ffffff', label: '#1c1c1a', halo: '#f0efeb' },
  brutalist: { ...THEME_CANVAS.day, track: '#252525', trackDim: '#8b8b83', occupied: '#c1121f', locked: '#155eef', reserved: '#b45309', platform: '#f1c40f', line: '#1c1c1a', linePlatform: '#1f5aa6', vehicle: '#1c1c1a', vehicleBg: '#ffffff', label: '#1c1c1a', halo: '#f3f0e8' },
  glass: { ...THEME_CANVAS.night, track: '#b8d4ff', trackDim: '#50647f', occupied: '#ff3b6b', locked: '#fff06a', reserved: '#ff9f1c', platform: '#ffd166', line: '#7bdff2', linePlatform: '#ffd166', vehicle: '#e8f3ff', vehicleBg: '#17253c', label: '#f8fbff', halo: '#08111e' },
  bauhaus: { ...THEME_CANVAS.day, track: '#202020', trackDim: '#a5a095', occupied: '#d92d20', locked: '#1f4e9b', reserved: '#f0c808', platform: '#f0c808', line: '#1f4e9b', linePlatform: '#d92d20', vehicle: '#202020', vehicleBg: '#f6f0df', label: '#202020', halo: '#f6f0df' },
  bento: { ...THEME_CANVAS.day, track: '#637083', trackDim: '#b9c3cf', occupied: '#c62828', locked: '#7749d8', reserved: '#b45309', platform: '#eaad22', line: '#3f70d0', linePlatform: '#eaad22', vehicle: '#223047', vehicleBg: '#ffffff', label: '#223047', halo: '#eff3f8' }
});
Object.assign(THEME_ASPECT, {
  hmi: { GREEN: '#5dd39e', RED: '#ff6b6b', YELLOW: '#ffbf69', DOUBLE_YELLOW: '#8fd3ff', UNKNOWN: '#71809c' },
  occ: { GREEN: '#55d68a', RED: '#ff6675', YELLOW: '#ffb84d', DOUBLE_YELLOW: '#19d3e6', UNKNOWN: '#668b99' },
  schematic: { GREEN: '#16845b', RED: '#d52b2b', YELLOW: '#b67500', DOUBLE_YELLOW: '#1f5aa6', UNKNOWN: '#85837b' },
  metro: { GREEN: '#138a61', RED: '#c83d47', YELLOW: '#edb700', DOUBLE_YELLOW: '#e26f26', UNKNOWN: '#938671' },
  swiss: { GREEN: '#16845b', RED: '#e3342f', YELLOW: '#ad7000', DOUBLE_YELLOW: '#1c1c1a', UNKNOWN: '#85827a' },
  brutalist: { GREEN: '#16845b', RED: '#d52b2b', YELLOW: '#f1c40f', DOUBLE_YELLOW: '#1f5aa6', UNKNOWN: '#8b8b83' },
  glass: { GREEN: '#64e6a2', RED: '#ff5e86', YELLOW: '#ffd166', DOUBLE_YELLOW: '#7bdff2', UNKNOWN: '#7388a5' },
  bauhaus: { GREEN: '#18855d', RED: '#d92d20', YELLOW: '#f0c808', DOUBLE_YELLOW: '#1f4e9b', UNKNOWN: '#a5a095' },
  bento: { GREEN: '#16855f', RED: '#d95757', YELLOW: '#eaad22', DOUBLE_YELLOW: '#3f70d0', UNKNOWN: '#8492a3' }
});
const workspaceMounts = [
  ['#vehicle-drawer', '#control-request-mount'],
  ['#line-drawer', '#control-line-mount'],
  ['#sensor-editor', '#control-editor-mount'],
  ['#line-edit-prompt', '#control-editor-mount'],
  ['.legend', '#night-legend-mount']
].map(([source, target]) => {
  const element = document.querySelector(source);
  const anchor = document.createComment('workspace anchor');
  element.before(anchor);
  return { element, anchor, target: document.querySelector(target) };
});
function applyWorkspaceLayout() {
  for (const { element, anchor, target } of workspaceMounts) {
    if (theme === 'night') target.append(element);
    else anchor.after(element);
  }
  const drawer = document.querySelector('#vehicle-drawer');
  if (theme === 'night') {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.querySelector('#vehicle-toggle').setAttribute('aria-expanded', 'true');
  } else {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.querySelector('#vehicle-toggle').setAttribute('aria-expanded', 'false');
  }
  lastRequestMarkup = '';
  renderPanels();
  resize();
}
function themeColor(name) { return THEME_CANVAS[theme][name]; }
function applyTheme(nextTheme) {
  theme = THEME_META.some(option => option.id === nextTheme) ? nextTheme : 'day';
  document.body.dataset.theme = theme;
  applyWorkspaceLayout();
  document.documentElement.style.colorScheme = ['day', 'schematic', 'metro', 'swiss', 'bauhaus', 'bento'].includes(theme) ? 'light' : 'dark';
  document.querySelectorAll('.rail, .inspector').forEach(panel => {
    panel.scrollTop = 0;
    panel.scrollLeft = 0;
  });
  Object.assign(COLOR, THEME_CANVAS[theme]);
  Object.assign(ASPECT_COLOR, THEME_ASPECT[theme]);
  const toggle = document.querySelector('#theme-toggle');
  if (toggle) {
    toggle.textContent = THEME_META.find(option => option.id === theme)?.label || theme.toUpperCase();
    toggle.setAttribute('aria-pressed', 'false');
  }
  draw();
}

function sectionStatus(section) {
  if (section?.occupied) return 'occupied';
  if (section?.locked) return 'locked';
  if (section?.reserved) return 'reserved';
  return 'track';
}
function sectionColor(section) { return COLOR[sectionStatus(section)]; }
function signalColor(aspect) { return ASPECT_COLOR[aspect] || ASPECT_COLOR.UNKNOWN; }
function signalOffset(signal) { return signalOffsets[signal.id] || { x: 0, z: 0 }; }
function signalPosition(signal) {
  const offset = signalOffset(signal);
  return { x: signal.x + offset.x, z: signal.z + offset.z };
}
function saveSignalOffsets() { storage.setItem('mtrbr-signal-offsets', JSON.stringify(signalOffsets)); }

function railMidpoint(points) {
  let distance = 0;
  const segments = [];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dz = points[i][1] - points[i - 1][1];
    const length = Math.hypot(dx, dz);
    segments.push(length);
    distance += length;
  }
  let remaining = distance / 2;
  for (let i = 1; i < points.length; i++) {
    if (remaining <= segments[i - 1]) {
      const ratio = segments[i - 1] ? remaining / segments[i - 1] : 0;
      const dx = points[i][0] - points[i - 1][0];
      const dz = points[i][1] - points[i - 1][1];
      return { x: points[i - 1][0] + dx * ratio, z: points[i - 1][1] + dz * ratio, dx, dz };
    }
    remaining -= segments[i - 1];
  }
  const last = points.length - 1;
  return { x: points[last][0], z: points[last][1], dx: 1, dz: 0 };
}
function offsetRail(points, side, distance) {
  return points.map((point, index) => {
    const previous = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    const dx = next[0] - previous[0], dz = next[1] - previous[1];
    const length = Math.hypot(dx, dz) || 1;
    return [point[0] - dz / length * side * distance, point[1] + dx / length * side * distance];
  });
}
function trimRail(points, trimDistance) {
  const result = points.map(point => [point[0], point[1]]);
  let remaining = trimDistance;
  while (result.length > 1 && remaining > 0) {
    const dx = result[1][0] - result[0][0], dz = result[1][1] - result[0][1];
    const length = Math.hypot(dx, dz);
    if (length <= remaining) { result.shift(); remaining -= length; } else { result[0] = [result[0][0] + dx * remaining / length, result[0][1] + dz * remaining / length]; remaining = 0; }
  }
  remaining = trimDistance;
  while (result.length > 1 && remaining > 0) {
    const last = result.length - 1, dx = result[last - 1][0] - result[last][0], dz = result[last - 1][1] - result[last][1];
    const length = Math.hypot(dx, dz);
    if (length <= remaining) { result.pop(); remaining -= length; } else { result[last] = [result[last][0] + dx * remaining / length, result[last][1] + dz * remaining / length]; remaining = 0; }
  }
  return result;
}
function drawRail(points, trimDistance = .4312) {
  ctx.setLineDash([]); // Every track and path stroke is solid.
  const visiblePoints = trimRail(points, trimDistance);
  if (visiblePoints.length < 2) return;
  ctx.beginPath();
  visiblePoints.forEach((point, index) => index ? ctx.lineTo(point[0], point[1]) : ctx.moveTo(point[0], point[1]));
  ctx.stroke();
}
function pointAlongRail(points, distance) {
  let remaining = distance;
  for (let index = 1; index < points.length; index++) {
    const start = points[index - 1], end = points[index];
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    if (length >= remaining) {
      const ratio = length ? remaining / length : 0;
      return [start[0] + (end[0] - start[0]) * ratio, start[1] + (end[1] - start[1]) * ratio];
    }
    remaining -= length;
  }
  return points[points.length - 1];
}
function drawPlatform(platform) {
  if (theme === 'railroute') {
    ctx.save();
    ctx.strokeStyle = COLOR.platform;
    ctx.lineWidth = Math.max(.6, .75 / view.scale);
    ctx.setLineDash([]);
    drawRail(offsetRail(platform.points, platform.side || 1, 2.6), 0);
    ctx.restore();
    return;
  }
  ctx.strokeStyle = COLOR.platform;
  ctx.lineWidth = Math.max(1.536, 1.088 / view.scale);
  drawRail(offsetRail(platform.points, platform.side || 1, 2.6), 0);
}
function railrouteIdentityColor(value) {
  const palette = ['#289a9a', '#0b5f8e', '#8d3da4', '#b02cb5', '#6c2bd9', '#d22b2b', '#c7b269', '#1a7000'];
  let hash = 0;
  for (const character of String(value || '')) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length];
}
function drawRailroutePlaque(text, x, z, options = {}) {
  ctx.save();
  ctx.translate(x, z);
  ctx.scale(1 / view.scale, 1 / view.scale);
  ctx.font = options.font || `700 13px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = ctx.measureText(text).width + (options.padding || 14);
  const height = options.height || 22;
  ctx.fillStyle = options.fill || '#111111';
  ctx.fillRect(-width / 2, -height / 2, width, height);
  ctx.fillStyle = options.color || '#ffffff';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}
// Screen-space label reservations keep railway coordinates and sampled curves unchanged.
function reserveMapLabel(x, z, w, h, offsets, required = false) {
  const originX = view.x + x * view.scale, originZ = view.y + z * view.scale;
  if (originX < -w || originX > canvas.clientWidth+w || originZ < -h || originZ > canvas.clientHeight+h) return null;
  for (const [dx, dz] of offsets) {
    const centerX = originX + dx, centerZ = originZ + dz;
    const box = { left: centerX - w / 2, right: centerX + w / 2, top: centerZ - h / 2, bottom: centerZ + h / 2 };
    if (box.left < 3 || box.right > canvas.clientWidth - 3 || box.top < 3 || box.bottom > canvas.clientHeight - 3) continue;
    if (!placedMapLabels.some(other => box.left < other.right + 2 && box.right > other.left - 2 && box.top < other.bottom + 2 && box.bottom > other.top - 2)) {
      placedMapLabels.push(box);
      return { x: centerX, z: centerZ, w, h };
    }
  }
  if (!required) return null;
  // Even at extreme density keep a headcode visible, with bounded fallback.
  const centerX = Math.max(w / 2 + 3, Math.min(canvas.clientWidth - w / 2 - 3, originX));
  const centerZ = Math.max(h / 2 + 3, Math.min(canvas.clientHeight - h / 2 - 3, originZ + h));
  placedMapLabels.push({ left: centerX-w/2, right:centerX+w/2,top:centerZ-h/2,bottom:centerZ+h/2 });
  return { x: centerX, z: centerZ, w, h };
}
function drawWorkspaceLabel(text, x, z, { font, h = 12, padding = 4, fill = COLOR.halo, offsets = [[0,0],[0,14],[0,-14]], required = false } = {}) {
  ctx.save();
  ctx.font = font;
  const w = ctx.measureText(text).width + padding;
  const position = reserveMapLabel(x, z, w, h, offsets, required);
  if (position) {
    ctx.translate((position.x-view.x)/view.scale,(position.z-view.y)/view.scale);
    ctx.scale(1/view.scale,1/view.scale);
    ctx.fillStyle = fill;
    ctx.fillRect(-w/2,-h/2,w,h);
    ctx.fillStyle = COLOR.label; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(text,0,0);
  }
  ctx.restore();
  return position;
}
function drawStationLabel(platforms) {
  if (!platforms.length || !platforms[0].name) return;
  const marker = railMidpoint(platforms[0].points);
  const horizontal = Math.abs(marker.dx) >= Math.abs(marker.dz);
  const candidates = platforms.map(platform => ({ platform, marker: railMidpoint(platform.points) }));
  const chosen = candidates.reduce((best, candidate) => horizontal
    ? candidate.marker.z > best.marker.z ? candidate : best
    : candidate.marker.x > best.marker.x ? candidate : best);
  const labelX = chosen.marker.x + (horizontal ? 0 : 4);
  const labelZ = chosen.marker.z + (horizontal ? 4 : 0);
  if (theme === 'night') {
    drawWorkspaceLabel(platforms[0].name, labelX, labelZ, {font: `600 12px ${SANS}`, h: 15, offsets: [[0,0],[0,16],[0,-16],[20,0],[-20,0]]});
    return;
  }
  if (theme === 'railroute') {
    drawRailroutePlaque(platforms[0].name, labelX, labelZ, { fill: railrouteIdentityColor(platforms[0].name), height: 20, padding: 16 });
    return;
  }
  ctx.save();
  ctx.translate(labelX, labelZ);
  ctx.scale(1 / view.scale, 1 / view.scale);
  ctx.font = `600 17px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLOR.label;
  ctx.fillText(platforms[0].name, 0, 0);
  ctx.restore();
}
function drawPlatformNumber(platform) {
  if (!platform.number) return;
  const points = offsetRail(platform.points, platform.side || 1, 2.6);
  if (theme === 'night') {
    const inset = 5 / view.scale;
    for (const end of [pointAlongRail(points,inset), pointAlongRail([...points].reverse(),inset)]) {
      drawWorkspaceLabel(platform.number, end[0], end[1], {font: `500 8px ${MONO}`, h: 10, padding: 3, offsets: [[0,0],[0,8],[0,-8]]});
    }
    return;
  }
  if (theme === 'railroute') {
    const inset = 7 / view.scale;
    const ends = [pointAlongRail(points, inset), pointAlongRail([...points].reverse(), inset)];
    ends.forEach(end => drawRailroutePlaque(platform.number, end[0], end[1], { fill: COLOR.platform, color: '#111111', font: `700 10px ${MONO}`, height: 16, padding: 10 }));
    return;
  }
  ctx.save();
  ctx.scale(1 / view.scale, 1 / view.scale);
  ctx.font = `500 10px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#cfd8dd';
  const inset = ctx.measureText(platform.number).width / view.scale;
  const ends = [pointAlongRail(points, inset), pointAlongRail([...points].reverse(), inset)];
  for (const end of ends) ctx.fillText(platform.number, end[0] * view.scale, end[1] * view.scale);
  ctx.restore();
}
function drawVehicle(code, marker, index, item) {
  if (theme === 'night' && item) {
    ctx.save(); ctx.font = `600 10px ${MONO}`;
    const w = ctx.measureText(code).width + 6, h = 12;
    const vertical = Math.abs(marker.dz) > Math.abs(marker.dx);
    const stack = index * 14;
    const offsets = vertical ? [[-stack-12,0],[stack+12,0],[-stack-12,-15],[stack+12,15],[0,-28],[0,28]] : [[0,-stack],[0,stack+14],[0,-stack-14],[-w,0],[w,0],[-w,-14],[w,14],[0,28],[0,-28]];
    const position = reserveMapLabel(marker.x,marker.z,w,h,offsets,true);
    item.labelPosition = position;
    if(!position) {ctx.restore();return;}
    const anchorX = view.x + marker.x*view.scale, anchorZ = view.y + marker.z*view.scale;
    const selected = String(item.vehicleId) === selectedVehicleId;
    const matches = requestMatches(currentRequests().find(request => request.vehicleId === String(item.vehicleId)));
    if ((Math.abs(position.x-anchorX)>2 || Math.abs(position.z-anchorZ)>2)) {
      ctx.strokeStyle = selected ? '#78c8d7' : '#687c8a'; ctx.lineWidth = .65/view.scale;
      ctx.beginPath(); ctx.moveTo(marker.x,marker.z); ctx.lineTo((position.x-view.x)/view.scale,(position.z-view.y)/view.scale); ctx.stroke();
    }
    ctx.translate((position.x-view.x)/view.scale,(position.z-view.y)/view.scale); ctx.scale(1/view.scale,1/view.scale);
    ctx.globalAlpha = matches || selected ? 1 : .6;
    ctx.fillStyle = COLOR.vehicleBg; ctx.fillRect(-w/2,-h/2,w,h);
    ctx.lineWidth = selected ? 1.25 : .7; ctx.strokeStyle = selected ? '#78c8d7' : '#687c8a'; ctx.strokeRect(-w/2,-h/2,w,h);
    ctx.fillStyle = selected ? '#78c8d7' : COLOR.vehicle; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(code,0,0);
    ctx.restore(); return;
  }
  ctx.save();
  ctx.translate(marker.x, marker.z);
  if (Math.abs(marker.dz) > Math.abs(marker.dx)) ctx.rotate(Math.PI / 2);
  ctx.scale(1 / view.scale, 1 / view.scale);
  ctx.font = `600 10px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = ctx.measureText(code).width + 6;
  const y = index * -14;
  ctx.fillStyle = theme === 'railroute' ? '#111111' : COLOR.vehicleBg;
  ctx.globalAlpha = .92;
  if (theme === 'railroute') {
    ctx.beginPath();
    ctx.moveTo(-width / 2 + 4, y - 6);
    ctx.lineTo(width / 2 - 4, y - 6);
    ctx.lineTo(width / 2, y - 4);
    ctx.lineTo(width / 2, y + 4);
    ctx.lineTo(width / 2 - 4, y + 6);
    ctx.lineTo(-width / 2 + 4, y + 6);
    ctx.lineTo(-width / 2, y + 4);
    ctx.lineTo(-width / 2, y - 4);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(-width / 2, y - 6, width, 12);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = theme === 'railroute' ? '#cfcfcf' : 'rgba(90, 169, 230, .55)';
  ctx.lineWidth = .8;
  ctx.strokeRect(-width / 2, y - 6, width, 12);
  ctx.fillStyle = theme === 'railroute' ? '#ffffff' : COLOR.vehicle;
  ctx.fillText(code, 0, y);
  ctx.restore();
}
function drawArrow(point, dx, dz, color) {
  const angle = Math.atan2(dz, dx);
  ctx.save();
  ctx.translate(point.x, point.z);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(2.4, 0); ctx.lineTo(-1.5, -.9); ctx.lineTo(-1.5, .9); ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function drawSelectedLine(line) {
  for (const segment of line.segments) {
    const color = segment.disconnected ? COLOR.lineBroken : segment.platform ? COLOR.linePlatform : COLOR.line;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(.72, .544 / view.scale);
    drawRail(segment.points, 0);
    const marker = railMidpoint(segment.points);
    drawArrow(marker, marker.dx, marker.dz, color);
    if (segment.disconnected) {
      const start = segment.points[0];
      ctx.fillStyle = COLOR.lineBroken;
      ctx.beginPath();
      ctx.arc(start[0], start[1], Math.max(1.2, 2.8 / view.scale), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
function drawRoutePreview(preview) {
  if (!preview?.ok || !Array.isArray(preview.segments)) return;
  ctx.save();
  ctx.strokeStyle = COLOR.candidateOk;
  ctx.lineWidth = Math.max(.72, .544 / view.scale);
  ctx.setLineDash([]);
  for (const segment of preview.segments) {
    if (!Array.isArray(segment.points) || segment.points.length < 2) continue;
    drawRail(segment.points, 0);
  }
  ctx.restore();
}
function drawLineNodes(line) {
  const nodes = nodeDraft || line.nodes || [];
  const blinkYellow = reduceMotion || Math.floor(Date.now() / 420) % 2 === 0;
  const drawNode = (node, index, selected) => {
    const visual = lineNodePosition(line, index, node);
    ctx.save();
    ctx.fillStyle = selected ? (blinkYellow ? COLOR.nodeSelected : '#8a671b') : COLOR.node;
    ctx.strokeStyle = selected ? COLOR.nodeSelected : '#1d3846';
    ctx.lineWidth = Math.max(.5, 1.4 / view.scale);
    ctx.beginPath();
    ctx.arc(visual.x, visual.z, Math.max(.78, 2 / view.scale), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  nodes.forEach((node, index) => { if (index !== selectedNodeIndex) drawNode(node, index, false); });
  if (selectedNodeIndex !== null && nodes[selectedNodeIndex]) drawNode(nodes[selectedNodeIndex], selectedNodeIndex, true);
  if (nodeCandidate) {
    const visual = { x: nodeCandidate.displayX ?? nodeCandidate.x, z: nodeCandidate.displayZ ?? nodeCandidate.z };
    ctx.save();
    ctx.strokeStyle = nodePreview?.ok === false ? COLOR.candidateBad : COLOR.candidateOk;
    ctx.lineWidth = Math.max(.7, 1.8 / view.scale);
    ctx.setLineDash([1, 1]);
    ctx.beginPath();
    ctx.arc(visual.x, visual.z, Math.max(2, 5 / view.scale), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/* ── render ──────────────────────────────────────────────── */
function draw() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  const data = selectedDimension();
  if (!data) return;
  const liveState = selectedState();
  const sections = new Map((liveState?.sections || []).map(section => [section.id, section]));
  const signalAspects = liveState?.signalAspects || {};
  ctx.save();
  ctx.translate(view.x, view.y);
  ctx.scale(view.scale, view.scale);
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  vehicleMarkers = [];
  placedMapLabels = [];
  if (theme === 'night') {
    for (const signal of data.signals || []) {
      const position = signalPosition(signal);
      const x = view.x + position.x*view.scale, z = view.y + position.z*view.scale;
      const radius = Math.max(4, view.scale*.8+3);
      const angle = signal.angle * Math.PI / 180;
      const tipX = x + Math.cos(angle)*2.8*view.scale, tipZ = z + Math.sin(angle)*2.8*view.scale;
      placedMapLabels.push({left:Math.min(x,tipX)-radius,right:Math.max(x,tipX)+radius,top:Math.min(z,tipZ)-radius,bottom:Math.max(z,tipZ)+radius});
    }
  }
  const line = selectedLine();
  const highlighted = line ? null : highlightedRequest();
  const highlightedSections = new Set(highlighted?.sections || []);

  for (const platform of (data.platforms || [])) drawPlatform(platform);

  const sectionLayer = rail => {
    const section = sections.get(rail.id);
    const status = sectionStatus(section);
    return status === 'occupied' ? 3 : status === 'locked' ? 2 : status === 'reserved' ? 1 : 0;
  };
  const rails = line ? data.rails : [...data.rails].sort((left, right) => sectionLayer(left) - sectionLayer(right));
  for (const rail of rails) {
    const section = sections.get(rail.id);
    const status = line ? 'trackDim' : sectionStatus(section);
    ctx.strokeStyle = line ? COLOR.trackDim : status==='track' && highlightedSections.has(rail.id) ? COLOR.line : sectionColor(section);
    ctx.lineWidth = Math.max(.72, .544 / view.scale);
    ctx.setLineDash([]);
    drawRail(rail.points);
    if (typeof sensorDraft !== 'undefined' && sensorDraft && (sensorSelection.has(rail.id) || sensorDraft.approach.includes(rail.id) || sensorDraft.targets.includes(rail.id))) {
      ctx.save();
      ctx.strokeStyle = sensorBinding && sensorSelection.has(rail.id) ? '#ffffff' : sensorDraft.targets.includes(rail.id) ? '#3ecf8e' : COLOR.highlight;
      ctx.lineWidth = Math.max(1.5, 3 / view.scale);
      drawRail(rail.points);
      ctx.restore();
    }
    if (!line && section && section.vehicles && section.vehicles.length) {
      const midpoint = railMidpoint(rail.points);
      section.vehicles.forEach((code, index) => {
        const vehicleId = section.vehicleIds?.[index] ?? currentRequests().find(entry => entry.code === code)?.vehicleId ?? null;
        vehicleMarkers.push({ code, vehicleId, marker: midpoint, index });
      });
    }
  }

  // Existing physical occupied, reserved and locked colours take priority over a selected request.
  // The clear part of the selected request is coloured directly in the single solid rail pass above.


  const stations = new Map();
  for (const platform of (data.platforms || [])) {
    drawPlatformNumber(platform);
    if (platform.name) stations.set(platform.name, [...(stations.get(platform.name) || []), platform]);
  }
  stations.forEach(drawStationLabel);

  ctx.save();
  ctx.strokeStyle = COLOR.repeater;
  ctx.lineWidth = Math.max(.72, .544 / view.scale);
  for (const link of (data.repeaterLinks || [])) {
    ctx.beginPath();
    ctx.moveTo(link.signalX, link.signalZ);
    ctx.lineTo(link.repeaterX, link.repeaterZ);
    ctx.stroke();
  }
  ctx.restore();

  if (!line && theme === 'night') {
    const priority = [...vehicleMarkers].sort((a,b) => Number(String(b.vehicleId)===selectedVehicleId)-Number(String(a.vehicleId)===selectedVehicleId));
    priority.forEach(item => drawVehicle(item.code,item.marker,item.index,item));
  }
  for (const signal of data.signals) {
    const position = signalPosition(signal);
    ctx.save();
    ctx.translate(position.x, position.z);
    ctx.rotate(signal.angle * Math.PI / 180);
    ctx.strokeStyle = COLOR.signalStem;
    ctx.lineWidth = .44;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1.92, 0);
    ctx.stroke();
    ctx.fillStyle = signalColor(signalAspects[signal.id] || 'UNKNOWN');
    if (theme === 'railroute') {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(2.175, -1.29);
      ctx.lineTo(2.175, 1.29);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = COLOR.signalRing;
      ctx.lineWidth = .18;
      ctx.stroke();
      ctx.strokeStyle = COLOR.signalStem;
      ctx.lineWidth = .32;
      ctx.beginPath();
      ctx.moveTo(2.175, 0);
      ctx.lineTo(2.75, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, .704, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLOR.signalRing;
      ctx.lineWidth = .18;
      ctx.stroke();
      if (theme === 'night') {
        const arrow = Math.max(.32, 2.2 / view.scale);
        const tip = 1.92 + arrow * .7;
        ctx.fillStyle = signalColor(signalAspects[signal.id] || 'UNKNOWN');
        ctx.beginPath();
        ctx.moveTo(tip, 0);
        ctx.lineTo(tip-arrow*1.8, -arrow);
        ctx.lineTo(tip-arrow*1.8, arrow);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = COLOR.signalRing;
        ctx.lineWidth = .65 / view.scale;
        ctx.stroke();
      }
    }
    ctx.restore();
    const form = document.querySelector('#signal-name-form');
    if (signal.id === hoveredSignalId || signal.id === signalDrag?.id || (signal.id === form.dataset.signalId && !form.hidden)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(107, 125, 136, .8)';
      ctx.lineWidth = .38;
      ctx.setLineDash([.6, .6]);
      ctx.beginPath();
      ctx.moveTo(position.x, position.z);
      ctx.lineTo(signal.nodeX, signal.nodeZ);
      ctx.stroke();
      ctx.setLineDash([]);
      if (theme === 'night') {
        ctx.restore();
        drawWorkspaceLabel(signal.name || `${signal.signalX}, ${signal.signalY}, ${signal.signalZ}`, position.x, position.z,
          {font:`500 9px ${MONO}`, h:12, offsets:[[0,-13],[0,13],[22,-13],[-22,-13],[22,13],[-22,13]]});
        continue;
      }
      ctx.scale(1 / view.scale, 1 / view.scale);
      ctx.font = `500 11px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = COLOR.label;
      ctx.fillText(signal.name || `${signal.signalX}, ${signal.signalY}, ${signal.signalZ}`, position.x * view.scale, position.z * view.scale - 8);
      ctx.restore();
    }
  }

  if (!line && theme !== 'night') vehicleMarkers.forEach(item => drawVehicle(item.code, item.marker, item.index, item));
  if (line) {
    drawSelectedLine(line);
    drawRoutePreview(nodeChangeMode && nodePreview?.ok ? nodePreview : draftPreview);
    drawLineNodes(line);
  }

  if (typeof drawSensors === 'function') drawSensors();
  ctx.restore();
  positionVehicleDeleteForm();
  positionSignalNameForm();
  document.querySelector('#scale-label').textContent = `${Math.round(100 / view.scale)} m`;
}

function currentRequests() { return (selectedState()?.requests || []).map(request => ({ ...request, vehicleId: String(request.vehicleId) })); }
function highlightedRequest() { return currentRequests().find(request => request.vehicleId === (hoveredVehicleId ?? selectedVehicleId)); }
const REQUEST_STATES = ['NONE','APPROACHING','REQUESTED','CHECKING','WAITING','AUTHORIZED','ACTIVE','PASSED','DENIED','REVOKED','CANCELED','INVALID','RELEASED','OVERRIDE'];
function requestMatches(request) {
  if (!request) return false;
  if (theme !== 'night') return true;
  if (requestStateFilter !== 'ALL' && request.state !== requestStateFilter) return false;
  if (requestRouteFilter !== null && (request.route || '') !== requestRouteFilter) return false;
  return !requestSearch || [request.code,request.route,request.next,request.destination,request.state,request.reason].some(value => String(value||'').toLowerCase().includes(requestSearch));
}
function renderRequestFilters(requests) {
  const count = value => value === 'ALL' ? requests.length : requests.filter(request=>request.state===value).length;
  const field = document.querySelector('#request-state-filter');
  if (field.options.length === 1) REQUEST_STATES.forEach(value => field.add(new Option(tr(value),value)));
  field.value=requestStateFilter;
  document.querySelectorAll('[data-request-filter]').forEach(button=>{
    button.textContent = `${tr(button.dataset.requestFilter)} ${count(button.dataset.requestFilter)}`;
    button.setAttribute('aria-pressed', String(button.dataset.requestFilter===requestStateFilter));
  });
  const routes = new Map();
  requests.forEach(request=>{const key=request.route||'';routes.set(key,(routes.get(key)||0)+1)});
  if (requestRouteFilter !== null && !routes.has(requestRouteFilter)) requestRouteFilter=null;
  const rows=[...routes].sort((a,b)=>a[0].localeCompare(b[0]));
  const markup=rows.map(([name,n])=>`<button class="route-filter ${name===requestRouteFilter?'selected':''}" type="button" data-route-filter="${escapeHtml(name)}" title="${escapeHtml(name||tr('NONE'))}" aria-pressed="${name===requestRouteFilter}"><span>${escapeHtml(name||tr('NONE'))}</span><b>${n}</b></button>`).join('');
  if (lastRouteMarkup!==markup) {
    document.querySelector('#route-filter-list').innerHTML=markup;
    lastRouteMarkup=markup;
  }
  document.querySelector('#route-filter-count').textContent=routes.size;
  document.querySelector('#route-filter-clear').hidden=requestRouteFilter===null;
}
function updateRequestFilter() { renderPanels(); draw(); }
function requestStateClass(stateName) {
  const value = String(stateName || '').toUpperCase();
  if (['ACTIVE', 'AUTHORIZED', 'APPROACHING', 'REQUESTED', 'CHECKING', 'PASSED'].includes(value)) return 'state-green';
  if (value === 'WAITING') return 'state-yellow';
  if (['DENIED', 'INVALID', 'REVOKED', 'CANCELED', 'RELEASED'].includes(value)) return 'state-red';
  if (['OVERRIDE', 'NONE'].includes(value)) return 'state-blue';
  return 'state-white';
}

function canRunDispatch(action, request) {
  if (!canDispatch || dispatchBusy || !request) return false;
  if ((vehicleQuarantineStates.get(request.vehicleId) || request.quarantineState || 'NORMAL') !== 'NORMAL') return false;
  if (action === 'approve') return request.approveCandidate === true;
  if (action === 'revoke') return request.revokeCandidate === true;
  if (action === 'override') return request.overrideCandidate === true && !request.oneShotOverride;
  return false;
}
function diagnosticNumber(value) { return Number.isFinite(value) ? value.toFixed(1) : '--'; }
function diagnosticCount(value) { return Number.isInteger(value) ? value : '--'; }
function diagnosticRow(label,value) { return `<dt>${escapeHtml(tr(label))}</dt><dd>${escapeHtml(value ?? '--')}</dd>`; }
function vehicleOverviewMarkup(request) {
  if (!request || theme !== 'night') return '';
  return `<dl class="selected-identifiers">
    ${diagnosticRow('ROUTE',request.route||'--')}${diagnosticRow('DESTINATION',request.destination||'--')}
    ${diagnosticRow('REQUEST ID',request.requestId||'--')}
  </dl><div class="selected-readouts">
    <div><span>${escapeHtml(tr('SPEED'))}</span><strong>${escapeHtml(diagnosticNumber(request.speedKmh))} <small>km/h</small></strong></div>
    <div><span>${escapeHtml(tr('NEXT STOP'))}</span><strong title="${escapeHtml(request.next||'--')}">${escapeHtml(request.next||'--')}</strong></div>
  </div>`;
}
function vehicleEvidenceMarkup(request, sections) {
  const id = String(request.vehicleId), recordId = request.requestId;
  const physical = new Set(sections.filter(section=>section.occupiedBy?.map(String).includes(id)).map(section=>section.id));
  const authorized = new Set(request.authorizedSections || []);
  const reserved = new Set(sections.filter(section=>recordId && section.reservedBy?.includes(recordId)).map(section=>section.id));
  const locked = new Set(sections.filter(section=>recordId && section.lockedBy?.includes(recordId)).map(section=>section.id));
  const requested = new Set(request.sections || []);
  const union = [...new Set([...requested,...physical,...authorized,...reserved,...locked])];
  const byId = new Map(sections.map(section=>[section.id,section]));
  const vehicles = new Map(currentRequests().map(req=>[String(req.vehicleId), req.code]));
  const owners = new Map(currentRequests().filter(req=>req.requestId).map(req=>[req.requestId, req.code]));
  const flags=(section,kind,own)=>{
    if (!section) return '';
    const ids = (section[kind+'By'] || []).map(String);
    const title = ids.join(', ');
    const shown = ids.map(owner => owner === (kind==='occupied'?id:recordId)
      ? tr(kind==='occupied'?'THIS VEHICLE':'THIS REQUEST')
      : (kind==='occupied'?vehicles:owners).get(owner)||owner);
    return section[kind] || ids.length || own ? `<span class="evidence-flag flag-${kind}" title="${escapeHtml(title)}">${escapeHtml(tr(kind.toUpperCase()))}${shown.length?' · '+escapeHtml(shown.join(', ')):''}</span>` : '';
  };
  const rows = union.map(sectionId=>{
    const section=byId.get(sectionId);
    const labels=[
      flags(section,'occupied',physical.has(sectionId)),
      flags(section,'locked',locked.has(sectionId)),
      flags(section,'reserved',reserved.has(sectionId)),
      authorized.has(sectionId)?`<span class="evidence-flag flag-authorized">${escapeHtml(tr('AUTHORIZED'))}</span>`:'',
      requested.has(sectionId)?`<span class="evidence-flag flag-requested">${escapeHtml(tr('REQUESTED'))}</span>`:''
    ].filter(Boolean).join('');
    return `<div class="evidence-row"><span class="evidence-id">${escapeHtml(sectionId)}</span><div class="evidence-flags">${labels||'--'}</div></div>`;
  }).join('');
  const summary = (name,n)=>`<span>${escapeHtml(tr(name))}<b>${n}</b></span>`;
  return `<section class="diagnostic-section section-evidence"><h3>${escapeHtml(tr('SECTION EVIDENCE'))}</h3>
     <div class="evidence-counts">${summary('PHYSICAL OCCUPANCY',physical.size)}${summary('AUTHORIZED SECTIONS',authorized.size)}${summary('RESERVED (THIS REQUEST)',reserved.size)}${summary('LOCKED (THIS REQUEST)',locked.size)}</div>
     <details data-evidence-group="sections" ${union.length<=6 && window.innerHeight>850?'open':''}><summary>${escapeHtml(tr('REQUEST SECTIONS'))} · ${union.length}</summary><div class="evidence-list">${rows||'<p>--</p>'}</div></details>
  </section>`;
}
function vehicleDiagnosticsMarkup(request,sections,quarantine) {
  const head = request.head, end = request.endDistance;
  const gauge = Number.isFinite(head)&&Number.isFinite(end)&&end>0&&head>=0&&head<=end
    ? `<progress class="request-distance-meter" value="${head}" max="${end}" aria-label="${escapeHtml(tr('HEAD'))} ${head} m / ${escapeHtml(tr('ROUTE END'))} ${end} m"></progress>` : '';
  return `<section class="diagnostic-section"><h3>${escapeHtml(tr('REQUEST STATUS'))}</h3>
      <dl>${diagnosticRow('REASON',request.reason||'--')}${diagnosticRow('AUTHORIZATION',tr(request.authorized?'ACTIVE':'NONE'))}
      ${diagnosticRow('ONE-SHOT OVERRIDE',tr(request.oneShotOverride?'GRANTED':'NONE'))}</dl>
    </section>
    <section class="diagnostic-section"><h3>${escapeHtml(tr('REQUEST DISTANCES'))}</h3>
      ${gauge}<dl>${diagnosticRow('HEAD',diagnosticNumber(head)+' m')}${diagnosticRow('ROUTE END',diagnosticNumber(end)+' m')}
      ${diagnosticRow('CONTROL DISTANCE',diagnosticNumber(request.controlDistance)+' m')}${diagnosticRow('AUTHORIZATION END',request.authorized?diagnosticNumber(request.authorizationEndDistance)+' m':'--')}
      ${diagnosticRow('BLOCKS OCC / AUTH / LOCK', [request.occupiedBlocks,request.authorizedBlocks,request.lockedBlocks].map(diagnosticCount).join(' / '))}
      ${diagnosticRow('MAINTENANCE',tr(quarantine))}</dl>
    </section>${vehicleEvidenceMarkup(request,sections)}`;
}
function renderSelectedDispatchResult(request) {
  const result = request && vehicleDispatchResults.get(request.vehicleId);
  const record = result?.requestId===request?.requestId ? result : null;
  const target = document.querySelector('#vehicle-dispatch-result-body');
  const markup = record ? `<div class="dispatch-result-meta"><b>${escapeHtml(record.action.toUpperCase())}${record.statusCode?' · HTTP '+record.statusCode:''}</b><time>${escapeHtml(record.time)}</time></div>
    <strong>${escapeHtml(record.reason)}</strong>${record.detail?`<p>${escapeHtml(record.detail)}</p>`:''}` : `<span class="result-empty">${escapeHtml(tr('NO COMMAND RESULT'))}</span>`;
  if(target.innerHTML!==markup) target.innerHTML=markup;
  target.dataset.tone=record?.tone||'';
  const status=document.querySelector('#status');
  status.dataset.duplicate=String(!!record&&status.textContent===tr(record.message));
  status.dataset.empty=String(!status.textContent||status.textContent==='--');
}
function vehicleDetailMarkup(request) {
  const id = String(request.vehicleId);
  const sections = selectedState()?.sections || [];
  const recordId = request.requestId;
  const occupied = sections.filter(section => section.occupiedBy?.map(String).includes(id)).map(section => section.id);
  const owned = field => recordId
    ? sections.filter(section => section[field]?.includes(recordId)).map(section => section.id) : [];
  const value = number => typeof number === 'number' && Number.isFinite(number) ? number.toFixed(1) : '--';
  const count = number => Number.isInteger(number) ? number : '--';
  const row = (title, content) => `<dt>${title}</dt><dd>${escapeHtml(String(content ?? '--'))}</dd>`;
  const sectionList = (title, ids) => `<details><summary>${title} · ${ids.length}</summary><p>${ids.map(escapeHtml).join('<br>') || '--'}</p></details>`;
  const maintenanceState = vehicleQuarantineStates.get(request.vehicleId) || request.quarantineState;
  const quarantine = maintenanceState === 'DELETE_PENDING' ? 'REMOVAL PENDING'
    : maintenanceState === 'QUARANTINED' ? 'MARKED FOR REMOVAL' : 'NORMAL';
  if (theme === 'night') return vehicleDiagnosticsMarkup(request, sections, quarantine);
  return `<dl>
    ${row('STATE', request.state)}${row('REASON', request.reason || '--')}
    ${row('ROUTE / NEXT', `${request.route || '--'} / ${request.next || '--'}`)}
    ${row('DESTINATION', request.destination || '--')}
    ${row('SPEED', `${value(request.speedKmh)} km/h`)}
    ${row('AUTHORIZATION', request.authorized ? 'ACTIVE' : 'NONE')}
    ${row('ONE-SHOT OVERRIDE', request.oneShotOverride ? 'GRANTED' : 'NONE')}
    ${row('HEAD / ROUTE END', `${value(request.head)} / ${value(request.endDistance)} m`)}
    ${row('CONTROL / AUTH END', `${value(request.controlDistance)} / ${request.authorized ? value(request.authorizationEndDistance) : '--'} m`)}
    ${row('BLOCKS OCC / AUTH / LOCK', `${count(request.occupiedBlocks)} / ${count(request.authorizedBlocks)} / ${count(request.lockedBlocks)}`)}
    ${row('MAINTENANCE', quarantine)}
  </dl>
  ${sectionList('PHYSICAL OCCUPANCY', occupied)}
  ${sectionList('AUTHORIZED SECTIONS', request.authorizedSections || [])}
  ${sectionList('RESERVED (THIS REQUEST)', owned('reservedBy'))}
  ${sectionList('LOCKED (THIS REQUEST)', owned('lockedBy'))}`;
}
function renderPanels() {
  const players = state?.players || [];
  document.querySelector('#player-list').innerHTML = players.map(player => `<div class="player"><img src="${escapeHtml(encodeURI(player.avatar))}" alt="" loading="lazy"><span class="player-name">${escapeHtml(player.name)}</span><b class="player-state ${player.dispatching ? 'on' : 'off'}">${player.dispatching ? tr('ON') : tr('OFF')}</b></div>`).join('');
  const requests = [...currentRequests()].sort((left, right) => shortCodeCompare(left.code, right.code));
  requests.forEach(request => vehicleQuarantineStates.set(request.vehicleId, request.quarantineState || 'NORMAL'));
  renderRequestFilters(requests);
  const shown = requests.filter(requestMatches);
  const requestMarkup = shown.map(request => {
    const description = `R: ${request.route||'--'} | N: ${request.next||'--'} | D: ${request.destination||'--'}`;
    return `<div class="request ${request.vehicleId===selectedVehicleId?'selected':''}" role="button" tabindex="0" data-vehicle-id="${escapeHtml(request.vehicleId)}" title="${escapeHtml(description)}">
      <span class="request-code">${escapeHtml(request.code)}</span><span class="request-state ${requestStateClass(request.state)}">${escapeHtml(request.state)}</span>
      <span class="request-speed control-only">${diagnosticNumber(request.speedKmh)}</span><span class="request-next control-only" title="${escapeHtml(request.next||'--')}">${escapeHtml(request.next||'--')}</span>
      <span class="request-detail">${escapeHtml(theme==='night'?`R: ${request.route||'--'} · D: ${request.destination||'--'}`:description)}</span></div>`;
  }).join('');
  const requestList = document.querySelector('#request-list');
  if (requestMarkup!==lastRequestMarkup) {
    const focusId = document.activeElement?.dataset?.vehicleId;
    const scroll=requestList.scrollTop;
    requestList.innerHTML=requestMarkup;
    lastRequestMarkup=requestMarkup;
    requestList.scrollTop=scroll;
    if(focusId) [...requestList.children].find(row=>row.dataset.vehicleId===focusId)?.focus({preventScroll:true});
  document.querySelectorAll('.request').forEach(row => {
    row.addEventListener('click', () => selectVehicle(row.dataset.vehicleId));
    row.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectVehicle(row.dataset.vehicleId); }
    });
  });
  }
  document.querySelector('#visible-request-count').textContent = shown.length===requests.length ? requests.length : `${shown.length}/${requests.length}`;
  const selected = requests.find(request => request.vehicleId === selectedVehicleId);
  const actions = document.querySelector('#action-drawer');
  actions.hidden = !selected;
  document.querySelector('#vehicle-empty').hidden = !!selected;
  document.querySelectorAll('[data-action]').forEach(button => { button.disabled = !canRunDispatch(button.dataset.action, selected); });
  document.querySelector('#vehicle-maintenance').disabled = !canDispatch || !selected;
  document.querySelector('#action-code').textContent = selected?.code || '--';
  const headingState=document.querySelector('#action-state');
  headingState.textContent=selected?.state||'--'; headingState.className='control-only '+requestStateClass(selected?.state);
  const overviewMarkup=vehicleOverviewMarkup(selected);
  if (lastVehicleOverviewMarkup!==overviewMarkup) { document.querySelector('#vehicle-overview').innerHTML=overviewMarkup;lastVehicleOverviewMarkup=overviewMarkup; }
  const activeVehicleIds=new Set(requests.map(request=>request.vehicleId));
  for(const id of vehicleDispatchResults.keys()) if(!activeVehicleIds.has(id)) vehicleDispatchResults.delete(id);
  renderSelectedDispatchResult(selected);
  const detail = document.querySelector('#vehicle-detail');
  const markup = selected ? vehicleDetailMarkup(selected) : '';
  const expanded = lastVehicleDetailId===selected?.vehicleId ? [...detail.querySelectorAll('details')].map(element=>element.open) : [];
  if (lastVehicleDetailMarkup !== markup) {
    detail.innerHTML = markup;
    lastVehicleDetailMarkup = markup;
    detail.querySelectorAll('details').forEach((element, index) => { if(expanded[index]!==undefined) element.open=expanded[index]; });
  }
  lastVehicleDetailId = selected?.vehicleId;
  if (deleteVehicleId !== null) {
    if (requests.some(request => request.vehicleId === deleteVehicleId)) openVehicleDeleteControls(deleteVehicleId);
    else closeVehicleDelete();
  }
  document.querySelector('#request-count').textContent = requests.length;
  document.querySelector('#vehicle-count').textContent = requests.length;
  const mode = document.querySelector('#mode');
  mode.textContent = tr(canDispatch ? 'DISPATCH ENABLED' : 'READ ONLY');
  mode.dataset.state = canDispatch ? 'dispatch' : 'readonly';
  renderLineEditPrompt();
}

function renderLineEditPrompt() {
  const prompt = document.querySelector('#line-edit-prompt');
  const line = selectedLine();
  if (line && selectedNodeIndex !== null) closeDrawer('line');
  if (!line || (selectedNodeIndex === null && !nodeDraft)) prompt.hidden = true;
  else prompt.hidden = false;
  const nodeCount = line ? lineNodes(line).length : 0;
  const internal = selectedNodeIndex !== null && selectedNodeIndex > 0 && selectedNodeIndex < nodeCount - 1;
  document.querySelector('#node-info').textContent = line && selectedNodeIndex !== null
    ? `NODE ${selectedNodeIndex} / ${nodeCount - 1}${nodeChangeMode ? (nodeAddMode ? ' · INSERT' : ' · REPLACE') : ''}`
    : '';
  const editable = canDispatch && !lineSaveBusy && !lineSaveUncertain;
  document.querySelector('#node-change').disabled = !editable || !internal || nodeChangeMode;
  document.querySelector('#node-add').disabled = !editable || selectedNodeIndex === null || selectedNodeIndex >= nodeCount - 1 || nodeChangeMode;
  document.querySelector('#node-confirm').disabled = !editable || !nodeChangeMode || !nodeCandidate || !nodePreview?.ok;
  document.querySelector('#node-abandon').disabled = !nodeChangeMode || lineSaveBusy;
  document.querySelector('#node-delete').disabled = !editable || !internal || nodeChangeMode;
  document.querySelector('#node-cancel').disabled = !nodeDraft || lineSaveBusy;
  document.querySelector('#node-cancel').textContent = lineSaveUncertain ? 'DISCARD LOCAL DRAFT' : tr('CANCEL');
  document.querySelector('#node-save').disabled = !editable || !nodeDraft || !draftPreview?.ok || nodeChangeMode;
  const previewInfo = document.querySelector('#path-preview-info');
  const preview = nodeChangeMode ? nodePreview : draftPreview;
  previewInfo.hidden = !preview?.ok;
  previewInfo.textContent = preview?.ok ? `EXISTING: LINE · PREVIEW: CANDIDATE · ${preview.segments.length} SEG` : '';
}

function renderLines() {
  const lineDimension = selectedLineDimension();
  const entries = lineDimension?.depots || [];
  document.querySelector('#line-list').innerHTML = entries.length
    ? entries.map(line => `<div class="line-row ${line.id === selectedLineId ? 'selected' : ''}" role="button" tabindex="0" data-line-id="${escapeHtml(line.id)}"><span class="line-name">${escapeHtml(line.name || tr('UNNAMED DEPOT'))}</span><span class="line-count">${line.segments.length} ${tr('SEG')}</span><span class="line-id">${escapeHtml(line.id)}</span></div>`).join('')
    : `<p class="bind-empty">${escapeHtml(tr('NONE'))}</p>`;
  document.querySelectorAll('.line-row').forEach(row => {
    row.addEventListener('click', () => selectLine(row.dataset.lineId));
    row.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectLine(row.dataset.lineId); }
    });
  });
  document.querySelector('#line-count').textContent = entries.length;
}

/* ── vehicles ────────────────────────────────────────────── */
function selectLine(lineId) {
  if (lineSaveBusy || lineSaveUncertain) {
    setStatus('SAVE RESULT UNCONFIRMED // REFRESH LINE FIRST', 'warn');
    return;
  }
  selectedLineId = selectedLineId === lineId ? null : lineId;
  selectedVehicleId = null;
  hoveredVehicleId = null;
  closeDrawer('vehicle');
  const line = selectedLine();
  nodeDraft = null;
  draftPreview = null;
  selectedNodeIndex = null;
  nodeChangeMode = false;
  nodeAddMode = false;
  nodeCandidate = null;
  nodePreview = null;
  nodePreviewSerial++;
  document.body.classList.toggle('line-mode', !!line);
  setMapTitle(line ? 'DEPOT PATH' : 'TOPOLOGY');
  setStatus(line ? `LINE // ${line.name || line.id}` : 'LIVE SNAPSHOT', line ? '' : 'ok');
  renderLines();
  renderPanels();
  draw();
  fit();
}
function exitLineMode() {
  if (selectedLineId === null) return;
  selectedLineId = null;
  nodeDraft = null;
  draftPreview = null;
  selectedNodeIndex = null;
  nodeChangeMode = false;
  nodeAddMode = false;
  nodeCandidate = null;
  nodePreview = null;
  nodePreviewSerial++;
  document.body.classList.remove('line-mode');
  setMapTitle('TOPOLOGY');
  renderLines();
}

async function loadLines(force = false) {
  if (lineSaveBusy || ((nodeDraft || nodeChangeMode) && !lineSaveUncertain) || (lines && !force)) return false;
  const previousFingerprint = selectedLine()?.fingerprint;
  const response = await api('api/lines', { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('line snapshot unavailable');
  lines = await response.json();
  if (lineSaveUncertain) {
    if (selectedLine()?.fingerprint === previousFingerprint) {
      commandResult('SAVE RESULT UNCONFIRMED // REFRESH AGAIN OR DISCARD LOCAL DRAFT', 'warn');
      return false;
    }
    lineSaveUncertain = false;
    nodeDraft = null;
    draftPreview = null;
    selectedNodeIndex = null;
    commandResult('SERVER PATH CHANGED // REVIEW CURRENT PATH', 'warn');
  }
  if (selectedLineId && !selectedLine()) {
    selectedLineId = null;
    document.body.classList.remove('line-mode');
    setMapTitle('TOPOLOGY');
  }
  renderLines();
  renderPanels();
  draw();
  return true;
}

function selectVehicle(vehicleId, focus = true) {
  vehicleId = String(vehicleId ?? '');
  if (lineMode()) {
    if (nodeDraft || nodeChangeMode || lineSaveBusy || lineSaveUncertain) { setStatus('SAVE OR CANCEL PATH EDIT FIRST', 'warn'); return; }
    exitLineMode(); fit();
  }
  if (selectedVehicleId !== vehicleId) closeVehicleDelete();
  selectedVehicleId = vehicleId || null;
  if (selectedVehicleId && theme==='night') {
    const request=currentRequests().find(item=>item.vehicleId===selectedVehicleId);
    if(request && !requestMatches(request)) {requestStateFilter='ALL';requestRouteFilter=null;requestSearch='';document.querySelector('#request-search').value='';}
  }
  if (selectedVehicleId && focus) focusVehicle(vehicleId);
  renderPanels();
  draw();
}
function vehicleMarker(vehicleId) { return vehicleMarkers.find(marker => marker.vehicleId === vehicleId) || null; }
function vehicleLabelPosition(vehicle) {
  if (theme==='night' && vehicle.labelPosition) return vehicle.labelPosition;
  const vertical = Math.abs(vehicle.marker.dz) > Math.abs(vehicle.marker.dx);
  const offset = vehicle.index * -14;
  return {
    x: view.x + vehicle.marker.x * view.scale + (vertical ? -offset : 0),
    z: view.y + vehicle.marker.z * view.scale + (vertical ? 0 : offset)
  };
}
function positionVehicleDeleteForm() {
  // Maintenance popup stays inside the selected vehicle inspector.
}

function closeVehicleDelete() {
  const form = document.querySelector('#vehicle-delete-form');
  form.hidden = true;
  document.querySelector('#vehicle-maintenance').setAttribute('aria-expanded','false');
  deleteVehicleId = null;
  deleteArmed = false;
  document.querySelector('#vehicle-delete-confirm').disabled = true;
  document.querySelector('#vehicle-quarantine').disabled = true;
  document.querySelector('#vehicle-delete').disabled = true;
}
function openVehicleDelete(vehicleId) {
  vehicleId = String(vehicleId ?? '');
  if (!vehicleId) return;
  if (deleteVehicleId === vehicleId && !document.querySelector('#vehicle-delete-form').hidden) {
    closeVehicleDelete();
    draw();
    return;
  }
  closeOverlappingOverlays('vehicle');
  if (selectedVehicleId !== vehicleId) selectVehicle(vehicleId);
  closeDrawer('vehicle');
  const form = document.querySelector('#vehicle-delete-form');
  deleteVehicleId = vehicleId;
  deleteArmed = vehicleQuarantineStates.get(vehicleId) === 'DELETE_PENDING';
  form.dataset.vehicleId = String(vehicleId);
  form.hidden = false;
  document.querySelector('#vehicle-maintenance').setAttribute('aria-expanded','true');
  openVehicleDeleteControls(vehicleId);
  positionVehicleDeleteForm();
  draw();
}
function openVehicleDeleteControls(vehicleId) {
  const quarantineState = vehicleQuarantineStates.get(vehicleId) || 'NORMAL';
  const quarantine = document.querySelector('#vehicle-quarantine');
  const deleteButton = document.querySelector('#vehicle-delete');
  const confirm = document.querySelector('#vehicle-delete-confirm');
  quarantine.textContent = quarantineState === 'QUARANTINED' || quarantineState === 'DELETE_PENDING' ? 'UNMARK' : 'MARK FOR REMOVAL';
  deleteButton.textContent = quarantineState === 'DELETE_PENDING' ? tr('CANCEL') : tr('DELETE');
  quarantine.disabled = !canDispatch || vehicleActionBusy || quarantineState === 'DELETE_PENDING';
  deleteButton.disabled = !canDispatch || vehicleActionBusy || quarantineState === 'NORMAL';
  confirm.disabled = !canDispatch || vehicleActionBusy || quarantineState !== 'DELETE_PENDING';
}
function armVehicleDelete() {
  if (!canDispatch || deleteVehicleId === null) return;
  const current = vehicleQuarantineStates.get(deleteVehicleId) || 'NORMAL';
  const action = current === 'DELETE_PENDING' ? 'cancel_delete' : 'delete_pending';
  postVehicleAction(action,
    action === 'delete_pending' ? 'REMOVAL PENDING // CONFIRM TO REMOVE' : 'REMOVAL CANCELED // STILL MARKED',
    action === 'delete_pending' ? 'DELETE REJECTED // VEHICLE NOT QUARANTINED' : 'CANCEL REJECTED // INVALID DELETE STATE',
    action === 'delete_pending' ? 'DELETE_PENDING' : 'QUARANTINED');
}
async function postVehicleAction(action, successText, failureText, nextState) {
  if (!canDispatch || vehicleActionBusy || deleteVehicleId === null) return;
  vehicleActionBusy=true;
  const vehicleId = deleteVehicleId;
  const buttons = [document.querySelector('#vehicle-quarantine'), document.querySelector('#vehicle-delete'), document.querySelector('#vehicle-delete-confirm')];
  buttons.forEach(button => { button.disabled = true; });
  try {
    const response = await api('api/commands', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, vehicleId }) });
    if (!response.ok) {
      const result = await response.json().catch(() => null);
      commandResult(result?.reason ? `${failureText} // ${result.reason}` : failureText, 'error');
      openVehicleDeleteControls(vehicleId);
      return;
    }
    if (nextState) {
      vehicleQuarantineStates.set(vehicleId,nextState);
      const request = selectedState()?.requests?.find(item=>String(item.vehicleId)===vehicleId);
      if (request) request.quarantineState=nextState; // HTTP success confirmed this staging transition.
    }
    commandResult(successText, 'ok');
    renderPanels();
    await refresh();
    openVehicleDeleteControls(vehicleId);
  } catch (_) {
    setStatus(`${action.toUpperCase()} FAILED // SERVER UNAVAILABLE`, 'error');
    openVehicleDeleteControls(vehicleId);
  } finally {
    vehicleActionBusy=false;
    if (deleteVehicleId===vehicleId) openVehicleDeleteControls(vehicleId);
  }
}
async function toggleVehicleQuarantine() {
  if (!canDispatch || deleteVehicleId === null) return;
  const vehicleId = deleteVehicleId;
  const current = vehicleQuarantineStates.get(vehicleId) || 'NORMAL';
  const action = current === 'QUARANTINED' ? 'release' : 'quarantine';
  await postVehicleAction(action,
    action === 'quarantine' ? 'MARKED FOR REMOVAL // NOT A STOP COMMAND' : 'REMOVAL MARK CLEARED',
    action === 'quarantine' ? 'QUARANTINE REJECTED // VEHICLE NOT FOUND' : 'RELEASE REJECTED // INVALID STATE',
    action === 'quarantine' ? 'QUARANTINED' : 'NORMAL');
}
async function confirmVehicleDelete() {
  if (!canDispatch || vehicleActionBusy || deleteVehicleId === null || vehicleQuarantineStates.get(deleteVehicleId) !== 'DELETE_PENDING') {
    setStatus('CONFIRM REJECTED // DELETE NOT PENDING', 'error');
    return;
  }
  const vehicleId = deleteVehicleId;
  vehicleActionBusy=true;
  openVehicleDeleteControls(vehicleId);
  try {
    const response = await api('api/commands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'confirm_quarantine_removal', vehicleId })
    });
    if (response.status === 409) {
      const result = await response.json().catch(() => null);
      if (result?.reason === 'REMOVAL_IN_PROGRESS') {
        commandResult('REMOVAL IN PROGRESS // CHECK LIVE STATUS', 'warn');
        return;
      }
    }
    if (!response.ok) {
      commandResult('CONFIRM REJECTED // CHECK LIVE STATE', 'error');
      return;
    }
    if (selectedVehicleId === vehicleId) selectedVehicleId = null;
    closeVehicleDelete();
    commandResult('VEHICLE REMOVED', 'ok');
    await refresh();
  } catch (_) {
    setStatus('COMMAND FAILED // SERVER UNAVAILABLE', 'error');
    openVehicleDeleteControls(vehicleId);
  } finally {
    vehicleActionBusy=false;
    if(deleteVehicleId===vehicleId) openVehicleDeleteControls(vehicleId);
  }
}
function focusVehicle(vehicleId) {
  const vehicle = vehicleMarkers.find(marker => marker.vehicleId === vehicleId);
  if (!vehicle) return;
  const label = vehicleLabelPosition(vehicle);
  if (theme==='night' && label.x>20 && label.x<canvas.clientWidth-20 && label.z>20 && label.z<canvas.clientHeight-20) return;
  view.x = canvas.clientWidth / 2 - vehicle.marker.x * view.scale;
  view.y = canvas.clientHeight / 2 - vehicle.marker.z * view.scale;
  view.fitted = true;
}
function vehicleAt(event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left, z = event.clientY - rect.top;
  const hits = vehicleMarkers.filter(vehicle => {
    if(theme==='night' && !vehicle.labelPosition) return false;
    const label = vehicleLabelPosition(vehicle);
    return Math.abs(label.x - x) < Math.max(16,(label.w||0)/2+4) && Math.abs(label.z - z) < Math.max(10,(label.h||0)/2+4);
  });
  return hits.sort((a,b)=>Math.hypot(vehicleLabelPosition(a).x-x,vehicleLabelPosition(a).z-z)-Math.hypot(vehicleLabelPosition(b).x-x,vehicleLabelPosition(b).z-z))[0];
}

/* ── signals ─────────────────────────────────────────────── */
function signalAt(event) {
  if (lineMode()) return null;
  const data = selectedDimension();
  if (!data) return null;
  const point = canvasPoint(event);
  const tolerance = 10 / view.scale;
  return data.signals.find(signal => {
    const position = signalPosition(signal);
    return Math.hypot(position.x - point.x, position.z - point.z) <= tolerance;
  }) || null;
}
function positionSignalNameForm() {
  const form=document.querySelector('#signal-name-form');
  if(form.hidden || theme!=='night') return;
  const signal=selectedDimension()?.signals?.find(value=>value.id===form.dataset.signalId);
  if(!signal) return;
  const position=signalPosition(signal), w=form.getBoundingClientRect().width, h=form.getBoundingClientRect().height;
  const x=Math.max(w/2+8,Math.min(canvas.clientWidth-w/2-8,view.x+position.x*view.scale));
  const localZ=view.y+position.z*view.scale;
  const z=localZ<h+20?localZ+h+16:localZ-12;
  form.style.left=`${canvas.offsetLeft+x}px`;
  form.style.top=`${canvas.offsetTop+Math.max(h+4,Math.min(canvas.clientHeight-4,z))}px`;
}
function openSignalName(signal) {
  const position = signalPosition(signal);
  const form = document.querySelector('#signal-name-form');
  const input = document.querySelector('#signal-name');
  if (!form.hidden && form.dataset.signalId === signal.id) {
    form.hidden = true;
    hoveredSignalId = null;
    draw();
    return;
  }
  closeOverlappingOverlays('signal');
  form.dataset.signalId = signal.id;
  form.style.left = `${view.x + position.x * view.scale}px`;
  form.style.top = `${view.y + position.z * view.scale - 26}px`;
  input.value = signal.name || '';
  input.disabled = !canDispatch;
  form.querySelector('button').disabled = !canDispatch;
  form.hidden = false;
  input.focus();
  input.select();
  hoveredSignalId = signal.id;
  draw();
}
async function saveSignalName(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!canDispatch || !form.dataset.signalId) return;
  const name = document.querySelector('#signal-name').value.trim();
  if (name && !/^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/.test(name)) return;
  try {
    const response = await api('api/commands', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'name_signal', signalId: form.dataset.signalId, name }) });
    if (response.ok) {
      form.hidden = true;
      await refresh();
    } else {
      setStatus('COMMAND REJECTED', 'error');
    }
  } catch (_) {
    setStatus('COMMAND FAILED // SERVER UNAVAILABLE', 'error');
  }
}
async function dispatch(action) {
  const request = currentRequests().find(item => item.vehicleId === selectedVehicleId);
  if (!canRunDispatch(action, request)) return;
  const vehicleId = request.vehicleId;
  if (action === 'override' && !window.confirm(`Grant ${request.code} a one-shot permit past the next applicable red signal? This is not a general route clearance.`)) return;
  updateSnapshotHealth();
  if (!canRunDispatch(action, currentRequests().find(item => item.vehicleId === vehicleId && item.requestId === request.requestId))) return;
  dispatchBusy = true;
  const prefix = `${request.code} · ${action.toUpperCase()}`;
  const record=(reason,detail,tone,message,statusCode=null)=>{
    vehicleDispatchResults.set(vehicleId,{requestId:request.requestId,action,reason,detail,tone,message,statusCode,time:new Date().toLocaleTimeString()});
  };
  record('WAITING FOR SERVER RESULT','', 'warn', `${prefix} // WAITING FOR SERVER RESULT`);
  setStatus(`${prefix} // WAITING FOR SERVER RESULT`, 'warn');
  renderPanels();
  try {
    const response = await api('api/commands', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, vehicleId, requestId: request.requestId }), signal: AbortSignal.timeout(7000)
    });
    const result = await response.json().catch(() => null);
    const reason = result?.reason || `HTTP ${response.status}`;
    const detail = result?.detail ? ` // ${result.detail}` : '';
    if (response.ok && result?.ok === true) {
      const message=`${prefix} // ${reason}${detail}`;
      record(reason,result?.detail||'','ok',message,response.status);commandResult(message, 'ok');
    } else if (reason === 'DISPATCH_IN_PROGRESS' || reason === 'DISPATCH_TIMEOUT') {
      const message=`${prefix} // ${reason}${detail}`;
      record(reason,result?.detail||'','warn',message,response.status);commandResult(message, 'warn');
    } else {
      const message=`${prefix} // REJECTED // ${reason}${detail}`;
      record(reason,result?.detail||'','error',message,response.status);commandResult(message, 'error');
    }
    await refresh();
  } catch (_) {
    const message=`${prefix} // RESULT UNKNOWN // CHECK LIVE STATE`;
    record('RESULT UNKNOWN // CHECK LIVE STATE','', 'warn', message);commandResult(message, 'warn');
  } finally {
    dispatchBusy = false;
    renderPanels();
  }
}

/* ── line node editing ───────────────────────────────────── */
function lineNodes(line = selectedLine()) { return nodeDraft || line?.nodes || []; }
function lineNodePosition(line, index, node) { return { x: node.displayX ?? node.x, z: node.displayZ ?? node.z }; }
function sameNode(left, right) { return !!left && !!right && left.x === right.x && left.y === right.y && left.z === right.z; }
function repeatedNodePair(nodes) {
  for (let index = 1; index < nodes.length; index++) if (sameNode(nodes[index - 1], nodes[index])) return [index - 1, index];
  return null;
}
function candidateDraft() {
  const line = selectedLine();
  if (!line || !nodeCandidate || selectedNodeIndex === null) return null;
  const draft = lineNodes(line).map(node => ({ ...node }));
  if (nodeAddMode) draft.splice(selectedNodeIndex + 1, 0, { ...nodeCandidate });
  else draft[selectedNodeIndex] = { ...nodeCandidate };
  return draft;
}
function previewFailureText(result) {
  if (Number.isInteger(result?.fromIndex) && Number.isInteger(result?.toIndex) && result.from && result.to) {
    const from = `${result.from.x},${result.from.y},${result.from.z}`;
    const to = `${result.to.x},${result.to.y},${result.to.z}`;
    return `${result.reason || result.error} // ${result.fromIndex}-${result.toIndex} // ${from} > ${to}`;
  }
  return result?.reason || result?.error || 'UNKNOWN';
}
async function previewNodeCandidate() {
  const line = selectedLine();
  const dimension = selectedDimension();
  const draft = candidateDraft();
  if (!line || !dimension || !draft) return;
  const repeated = repeatedNodePair(draft);
  if (repeated) {
    nodePreview = { ok: false, error: 'REPEATED_NODE', fromIndex: repeated[0], toIndex: repeated[1], from: draft[repeated[0]], to: draft[repeated[1]] };
    setStatus(`NODE CANDIDATE REJECTED // ${previewFailureText(nodePreview)}`, 'error');
    renderPanels();
    draw();
    return;
  }
  const serial = ++nodePreviewSerial;
  nodePreview = null;
  setStatus('CHECKING NODE CANDIDATE', 'warn');
  renderPanels();
  draw();
  try {
    const response = await api('api/lines/preview-nodes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dimension: dimension.id, depotId: line.id, fingerprint: line.fingerprint, nodes: draft }),
      signal: AbortSignal.timeout(7000)
    });
    const result = await response.json();
    if (serial !== nodePreviewSerial) return;
    nodePreview = response.ok && result.ok && Array.isArray(result.segments) ? result
      : { ...result, ok: false, error: result.error || 'PREVIEW_GEOMETRY_UNAVAILABLE' };
    setStatus(nodePreview.ok ? 'NODE CANDIDATE VALID // CONFIRM TO APPLY' : `NODE CANDIDATE REJECTED // ${previewFailureText(nodePreview)}`, nodePreview.ok ? 'ok' : 'error');
  } catch (_) {
    if (serial !== nodePreviewSerial) return;
    nodePreview = { ok: false, error: 'PREVIEW_UNAVAILABLE' };
    setStatus('NODE CANDIDATE REJECTED // PREVIEW UNAVAILABLE', 'error');
  }
  renderPanels();
  draw();
}
function nodeAt(event, nodes, line = selectedLine()) {
  const point = canvasPoint(event);
  const tolerance = 10 / view.scale;
  let best = null;
  nodes.forEach((node, index) => {
    const visual = line ? lineNodePosition(line, index, node) : { x: node.displayX ?? node.x, z: node.displayZ ?? node.z };
    const distance = Math.hypot(visual.x - point.x, visual.z - point.z);
    if (distance <= tolerance && (!best || distance < best.distance)) best = { node, index, distance };
  });
  return best;
}
function graphNodeAt(event) {
  const data = selectedDimension();
  if (!data) return null;
  const nodes = new Map();
  data.rails.forEach(rail => {
    const start = rail.points[0], end = rail.points[rail.points.length - 1];
    [[start, rail.startNode], [end, rail.endNode]].forEach(([point, node]) => {
      if (!node) return;
      const key = `${node.x}:${node.y}:${node.z}`;
      if (!nodes.has(key)) nodes.set(key, { ...node, displayX: point[0], displayZ: point[1] });
    });
  });
  return nodeAt(event, [...nodes.values()], null)?.node || null;
}
function changeNode() {
  if (!canDispatch || lineSaveBusy || lineSaveUncertain || selectedNodeIndex === null) return;
  nodeChangeMode = true;
  nodeAddMode = false;
  nodeCandidate = null;
  nodePreview = null;
  nodePreviewSerial++;
  setStatus('SELECT REPLACEMENT NODE', 'warn');
  renderPanels();
  draw();
}
function confirmNodeChange() {
  if (!canDispatch || lineSaveBusy || lineSaveUncertain || !nodeChangeMode || !nodeCandidate || !nodePreview?.ok || selectedNodeIndex === null) return;
  const draft = candidateDraft();
  const repeated = repeatedNodePair(draft);
  if (repeated) {
    setStatus(`NODE CHANGE REJECTED // REPEATED NODE ${repeated[0]}-${repeated[1]}`, 'error');
    renderPanels();
    draw();
    return;
  }
  if (nodeAddMode) selectedNodeIndex++;
  nodeDraft = draft;
  draftPreview = nodePreview;
  nodeChangeMode = false;
  nodeAddMode = false;
  nodeCandidate = null;
  nodePreview = null;
  nodePreviewSerial++;
  setStatus('NODE CHANGE CONFIRMED // UNSAVED', 'warn');
  renderPanels();
  draw();
}
function abandonNodeChange() {
  nodeChangeMode = false;
  nodeAddMode = false;
  nodeCandidate = null;
  nodePreview = null;
  nodePreviewSerial++;
  setStatus('NODE CHANGE ABANDONED', '');
  renderPanels();
  draw();
}
async function deleteNode() {
  const line = selectedLine();
  const dimension = selectedDimension();
  if (!canDispatch || lineSaveBusy || lineSaveUncertain || !line || !dimension || selectedNodeIndex === null || selectedNodeIndex <= 0 || selectedNodeIndex >= lineNodes(line).length - 1) return;
  const draft = lineNodes(line).map(node => ({ ...node }));
  draft.splice(selectedNodeIndex, 1);
  nodeDraft = draft;
  draftPreview = null;
  selectedNodeIndex = Math.min(selectedNodeIndex, draft.length - 2);
  const serial = ++nodePreviewSerial;
  setStatus('CHECKING DELETED NODE PATH // UNSAVED', 'warn');
  renderPanels();
  draw();
  try {
    const response = await api('api/lines/preview-nodes', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dimension: dimension.id, depotId: line.id, fingerprint: line.fingerprint, nodes: draft }),
      signal: AbortSignal.timeout(7000)
    });
    const result = await response.json();
    if (serial !== nodePreviewSerial) return;
    draftPreview = response.ok && result.ok && Array.isArray(result.segments) ? result : { ...result, ok: false };
    setStatus(draftPreview.ok ? 'NODE DELETED // UNSAVED' : `PATH REJECTED // ${previewFailureText(result)}`, draftPreview.ok ? 'warn' : 'error');
  } catch (_) {
    if (serial !== nodePreviewSerial) return;
    setStatus('PATH PREVIEW UNAVAILABLE // UNSAVED', 'error');
  }
  renderPanels();
  draw();
}
function cancelNodeDraft() {
  if (lineSaveBusy) return;
  const uncertain = lineSaveUncertain;
  lineSaveUncertain = false;
  nodeDraft = null;
  draftPreview = null;
  nodeChangeMode = false;
  nodeAddMode = false;
  nodeCandidate = null;
  nodePreview = null;
  nodePreviewSerial++;
  if (uncertain) {
    lines = null;
    selectedLineId = null;
    selectedNodeIndex = null;
    document.body.classList.remove('line-mode');
    setMapTitle('TOPOLOGY');
    renderLines();
    commandResult('LOCAL DRAFT DISCARDED // SERVER SAVE MAY STILL COMPLETE; REOPEN LINE TO VERIFY', 'warn');
  } else setStatus('NODE CHANGES CANCELED', '');
  renderPanels();
  draw();
}
async function saveNodeDraft() {
  const line = selectedLine();
  const dimension = selectedDimension();
  if (!canDispatch || lineSaveBusy || lineSaveUncertain || !line || !dimension || !nodeDraft || !draftPreview?.ok || nodeChangeMode) return;
  const repeated = repeatedNodePair(nodeDraft);
  if (repeated) {
    setStatus(`LINE SAVE REJECTED // REPEATED NODE ${repeated[0]}-${repeated[1]}`, 'error');
    return;
  }
  lineSaveBusy = true;
  renderPanels();
  try {
    const response = await api('api/lines/save-nodes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dimension: dimension.id, depotId: line.id, fingerprint: line.fingerprint, nodes: nodeDraft }),
      signal: AbortSignal.timeout(7000)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      const reason = result.reason || result.error || 'UNKNOWN';
      lineSaveUncertain = reason === 'EDITOR_IN_PROGRESS' || result.error === 'EDITOR_IN_PROGRESS';
      commandResult(lineSaveUncertain ? 'LINE SAVE IN PROGRESS // REFRESH LINE TO VERIFY' : `LINE SAVE REJECTED // ${reason}`, lineSaveUncertain ? 'warn' : 'error');
      return;
    }
    if (!Array.isArray(result.segments) || !Array.isArray(result.nodes) || !result.fingerprint) throw Error('incomplete save result');
    line.segments = result.segments;
    line.nodes = result.nodes;
    line.fingerprint = result.fingerprint;
    nodeDraft = null;
    draftPreview = null;
    nodeChangeMode = false;
    nodeAddMode = false;
    nodeCandidate = null;
    selectedNodeIndex = null;
    commandResult('LINE PATH SAVED', 'ok');
    renderLines();
    fit();
  } catch (_) {
    lineSaveUncertain = true;
    commandResult('LINE SAVE RESULT UNKNOWN // REFRESH LINE TO VERIFY', 'warn');
  } finally {
    lineSaveBusy = false;
    renderPanels();
  }
}

/* ── refresh ─────────────────────────────────────────────── */
async function refresh() {
  if (refreshInFlight) return;
  refreshInFlight = true;
  try {
    const signal = AbortSignal.timeout(5000);
    const [topologyResponse, stateResponse, sessionResponse] = await Promise.all([
      api('api/topology', { signal }),
      api('api/state', { signal }),
      api('api/session', { signal })
    ]);
    if (!topologyResponse.ok || !stateResponse.ok) throw new Error('SNAPSHOT UNAVAILABLE');
    const nextTopology = await topologyResponse.json();
    const nextState = await stateResponse.json();
    const session = sessionResponse.ok ? await sessionResponse.json() : { canDispatch: false, invalidationReason: '' };
    const timestamp = Number(nextState.generatedAt);
    const data = nextTopology.dimensions?.[0];
    const dimension = nextState.dimensions?.find(item => item.id === data?.id);
    if (!data || !dimension || !Number.isFinite(timestamp) || timestamp <= 0
        || dimension.topologyRevision === undefined || String(dimension.topologyRevision) !== String(data.revision)) {
      throw new Error('SNAPSHOT REVISION MISMATCH');
    }
    topology = nextTopology;
    state = nextState;
    if (timestamp !== snapshotTimestamp) {
      snapshotTimestamp = timestamp;
      snapshotReceivedAt = performance.now();
    }
    sessionCanDispatch = session.canDispatch === true;
    connectionError = '';
    updateInvalidation(session.invalidationReason);
    updateSnapshotHealth(false);
    document.querySelector('#updated').textContent = new Date(timestamp).toLocaleTimeString();
    document.querySelector('#dimension').textContent = data.id.toUpperCase();
    document.querySelector('#map-dimension').textContent = data.id;
    document.querySelector('#revision').textContent = `REV ${data.revision}`;
    document.querySelector('#rail-count').textContent = data.rails.length;
    document.querySelector('#signal-count').textContent = data.signals.length;
    renderPanels();
    if (lines) renderLines();
    if (!view.fitted) fit(); else draw();
    if (typeof refreshSensors === 'function') await refreshSensors(signal);
  } catch (error) {
    const reason = error.message === 'SNAPSHOT REVISION MISMATCH' ? error.message : 'OFFLINE';
    if (connectionError !== reason) rememberEvent(reason, 'error');
    connectionError = reason;
    sessionCanDispatch = false;
    updateSnapshotHealth();
  } finally {
    refreshInFlight = false;
  }
}

/* ── drawers ─────────────────────────────────────────────── */
function openDrawer(kind) {
  const drawer = document.querySelector(`#${kind}-drawer`);
  const other = document.querySelector(kind === 'vehicle' ? '#line-drawer' : '#vehicle-drawer');
  const toggle = document.querySelector(`#${kind}-toggle`);
  const otherToggle = document.querySelector(kind === 'vehicle' ? '#line-toggle' : '#vehicle-toggle');
  if (theme !== 'night' || kind === 'vehicle') {
    other.classList.remove('open');
    other.setAttribute('aria-hidden', 'true');
    otherToggle.setAttribute('aria-expanded', 'false');
  }
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  toggle.setAttribute('aria-expanded', 'true');
}
function closeDrawer(kind) {
  if (theme==='night' && kind==='vehicle') return;
  const drawer = document.querySelector(`#${kind}-drawer`);
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  document.querySelector(`#${kind}-toggle`).setAttribute('aria-expanded', 'false');
}
function closeOverlappingOverlays(keep = '') {
  if (keep !== 'drawer') {
    closeDrawer('vehicle');
    closeDrawer('line');
  }
  const overlays = {
    sensor: '#sensor-editor',
    signal: '#signal-name-form',
    vehicle: '#vehicle-delete-form',
    line: '#line-edit-prompt'
  };
  Object.entries(overlays).forEach(([name, selector]) => {
    if (name !== keep) document.querySelector(selector).hidden = true;
  });
  if (keep !== 'signal') hoveredSignalId = null;
  if (keep !== 'vehicle') closeVehicleDelete();
}
function toggleDrawer(kind) {
  if (theme==='night' && kind==='vehicle') {
    if (lineMode() && (nodeDraft || nodeChangeMode || lineSaveBusy || lineSaveUncertain)) { setStatus('SAVE OR CANCEL PATH EDIT FIRST','warn');return; }
    if (lineMode()) { exitLineMode(); fit(); renderPanels(); }
    closeDrawer('line'); document.querySelector('#request-search').focus(); return;
  }
  const drawer = document.querySelector(`#${kind}-drawer`);
  if (drawer.classList.contains('open')) closeDrawer(kind);
  else { closeOverlappingOverlays('drawer'); openDrawer(kind); }
}

/* ── input ───────────────────────────────────────────────── */
canvas.addEventListener('pointerdown', event => {
  suppressCanvasClick=false;
  panStart={x:event.clientX,z:event.clientY};
  if (event.button === 2) return;
  if (typeof sensorBinding !== 'undefined' && sensorBinding && event.button === 0 && sensorSectionAt(event)) return;
  if (lineMode()) {
    if (nodeChangeMode) {
      nodeCandidate = graphNodeAt(event);
      nodePreview = null;
      nodePreviewSerial++;
      if (nodeCandidate) previewNodeCandidate();
      else setStatus('NO GRAPH NODE SELECTED', 'warn');
      renderPanels();
      draw();
      return;
    }
    const selected = nodeAt(event, lineNodes());
    if (selected) {
      lineNodePress = { index: selected.index, startX: event.clientX, startY: event.clientY, moved: false };
      view.dragging = true;
      view.lastX = event.clientX;
      view.lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('dragging');
      return;
    }
  }
  const signal = (theme==='night' && vehicleAt(event)) ? null : signalAt(event);
  if (signal) {
    signalDrag = { id: signal.id, signal, startX: event.clientX, startY: event.clientY, moved: false };
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('dragging');
    return;
  }
  view.dragging = true;
  view.lastX = event.clientX;
  view.lastY = event.clientY;
  canvas.setPointerCapture(event.pointerId);
  canvas.classList.add('dragging');
});
canvas.addEventListener('pointermove', event => {
  if (signalDrag) {
    const { x, z } = canvasPoint(event);
    signalOffsets[signalDrag.id] = { x: x - signalDrag.signal.x, z: z - signalDrag.signal.z };
    signalDrag.moved ||= Math.hypot(event.clientX - signalDrag.startX, event.clientY - signalDrag.startY) > 3;
    draw();
    return;
  }
  if (lineNodePress) lineNodePress.moved ||= Math.hypot(event.clientX - lineNodePress.startX, event.clientY - lineNodePress.startY) > 3;
  if (!view.dragging) return;
  if (panStart && Math.hypot(event.clientX-panStart.x,event.clientY-panStart.z)>3) suppressCanvasClick=true;
  view.x += event.clientX - view.lastX;
  view.y += event.clientY - view.lastY;
  view.lastX = event.clientX;
  view.lastY = event.clientY;
  view.fitted = true;
  draw();
});
canvas.addEventListener('mousemove', event => {
  if (lineMode()) {
    const hit = nodeChangeMode ? graphNodeAt(event) : nodeAt(event, lineNodes());
    canvas.style.cursor = hit ? 'pointer' : 'grab';
    return;
  }
  const signal = signalAt(event);
  const signalId = signal?.id ?? null;
  if (signalId !== hoveredSignalId) {
    hoveredSignalId = signalId;
    canvas.style.cursor = signal ? 'move' : view.dragging ? 'grabbing' : 'grab';
    draw();
  }
  const vehicle = vehicleAt(event);
  const vehicleId = vehicle?.vehicleId ?? null;
  if (vehicleId !== hoveredVehicleId) {
    hoveredVehicleId = vehicleId;
    draw();
  }
});
canvas.addEventListener('mouseleave', () => {
  if (lineMode()) return;
  if (hoveredVehicleId !== null || hoveredSignalId !== null) {
    hoveredVehicleId = null;
    if (document.querySelector('#signal-name-form').hidden) hoveredSignalId = null;
    draw();
  }
});
canvas.addEventListener('click', event => {
  if (suppressCanvasClick) {suppressCanvasClick=false;return;}
  if (typeof sensorBinding !== 'undefined' && sensorBinding) { selectSensorSection(event); return; }
  if (typeof sensorAt === 'function') {
    const sensor = sensorAt(event);
    if (sensor) { openSensor(sensor); return; }
  }
  if (lineMode()) return;
  const vehicle = vehicleAt(event);
  if (theme !== 'night' && signalAt(event)) return;
  if (vehicle && vehicle.vehicleId !== null && vehicle.vehicleId !== undefined) selectVehicle(vehicle.vehicleId,false);
});
canvas.addEventListener('pointerup', event => {
  if (!signalDrag && !lineNodePress && !view.dragging) return;
  if (signalDrag) {
    const dragged = signalDrag;
    signalDrag = null;
    saveSignalOffsets();
    canvas.releasePointerCapture(event.pointerId);
    canvas.classList.remove('dragging');
    if (!dragged.moved) openSignalName(dragged.signal);
    else suppressCanvasClick=true;
    draw();
    return;
  }
  if (lineNodePress) {
    const pressed = lineNodePress;
    lineNodePress = null;
    view.dragging = false;
    canvas.releasePointerCapture(event.pointerId);
    canvas.classList.remove('dragging');
    if (!pressed.moved) {
      selectedNodeIndex = selectedNodeIndex === pressed.index ? null : pressed.index;
      setStatus(selectedNodeIndex === null ? 'NODE SELECTION CLEARED' : `NODE ${selectedNodeIndex} SELECTED`, '');
      renderPanels();
      draw();
    }
    return;
  }
  view.dragging = false;
  canvas.releasePointerCapture(event.pointerId);
  canvas.classList.remove('dragging');
});
canvas.addEventListener('wheel', event => {
  event.preventDefault();
  const point = canvasPoint(event);
  const rect = canvas.getBoundingClientRect();
  view.scale = Math.max(.02, Math.min(8, view.scale * (event.deltaY < 0 ? 1.12 : .89)));
  view.x = event.clientX - rect.left - point.x * view.scale;
  view.y = event.clientY - rect.top - point.z * view.scale;
  view.fitted = true;
  draw();
}, { passive: false });

/* ── buttons ─────────────────────────────────────────────── */
document.querySelector('#request-search').addEventListener('input',event=>{requestSearch=event.currentTarget.value.trim().toLowerCase();updateRequestFilter();});
document.querySelector('#request-state-filter').addEventListener('change',event=>{requestStateFilter=event.currentTarget.value;updateRequestFilter();});
document.querySelectorAll('[data-request-filter]').forEach(button=>button.addEventListener('click',()=>{requestStateFilter=button.dataset.requestFilter;updateRequestFilter();}));
document.querySelector('#route-filter-list').addEventListener('click',event=>{const button=event.target.closest('[data-route-filter]'); if(button){requestRouteFilter=requestRouteFilter===button.dataset.routeFilter?null:button.dataset.routeFilter;updateRequestFilter();}});
document.querySelector('#route-filter-clear').addEventListener('click',()=>{requestRouteFilter=null;updateRequestFilter();});
document.querySelector('#vehicle-delete-close').addEventListener('click',closeVehicleDelete);
document.querySelector('#fit').addEventListener('click', fit);
document.querySelector('#reset').addEventListener('click', () => { view.fitted = false; fit(); });
document.querySelector('#vehicle-toggle').addEventListener('click', () => toggleDrawer('vehicle'));
document.querySelector('#line-toggle').addEventListener('click', async () => {
  const opening = !document.querySelector('#line-drawer').classList.contains('open');
  toggleDrawer('line');
  if (opening) {
    try { await loadLines(); } catch (_) { setStatus('LINE SNAPSHOT UNAVAILABLE', 'error'); }
  }
});
document.querySelector('#line-refresh').addEventListener('click', async () => {
  try { if (await loadLines(true) && !lineSaveUncertain) setStatus('LINE SNAPSHOT', 'ok'); } catch (_) { setStatus('LINE SNAPSHOT UNAVAILABLE', 'error'); }
});
document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => dispatch(button.dataset.action)));
document.querySelector('#vehicle-maintenance').addEventListener('click', () => {
  if (canDispatch && selectedVehicleId !== null) openVehicleDelete(selectedVehicleId);
});
document.querySelector('#node-change').addEventListener('click', changeNode);
document.querySelector('#node-add').addEventListener('click', () => {
  if (!canDispatch || lineSaveBusy || lineSaveUncertain || selectedNodeIndex === null || selectedNodeIndex >= lineNodes().length - 1) return;
  nodeChangeMode = true;
  nodeAddMode = true;
  nodeCandidate = null;
  nodePreview = null;
  setStatus('SELECT NODE TO INSERT', 'warn');
  renderPanels();
  draw();
});
document.querySelector('#node-confirm').addEventListener('click', confirmNodeChange);
document.querySelector('#node-abandon').addEventListener('click', abandonNodeChange);
document.querySelector('#node-delete').addEventListener('click', deleteNode);
document.querySelector('#node-cancel').addEventListener('click', cancelNodeDraft);
document.querySelector('#node-save').addEventListener('click', saveNodeDraft);
document.querySelector('#signal-name-form').addEventListener('submit', saveSignalName);
document.querySelector('#signal-name').addEventListener('keydown', event => { if (event.key === 'Escape') document.querySelector('#signal-name-form').hidden = true; });
document.querySelector('#vehicle-delete').addEventListener('click', armVehicleDelete);
document.querySelector('#vehicle-quarantine').addEventListener('click', toggleVehicleQuarantine);
document.querySelector('#vehicle-delete-confirm').addEventListener('click', confirmVehicleDelete);

document.addEventListener('pointerdown', event => {
  const form = document.querySelector('#signal-name-form');
  if (!form.hidden && !form.contains(event.target)) {
    const clickedSignal = event.target === canvas ? signalAt(event) : null;
    if (clickedSignal?.id !== form.dataset.signalId) {
      form.hidden = true;
      hoveredSignalId = null;
      draw();
    }
  }
  const deleteForm = document.querySelector('#vehicle-delete-form');
  if (!deleteForm.hidden && !deleteForm.contains(event.target) && !document.querySelector('#action-drawer').contains(event.target)) {
    const clickedVehicle = event.target === canvas ? vehicleAt(event) : null;
    if (clickedVehicle?.vehicleId !== deleteVehicleId) {
      closeVehicleDelete();
      draw();
    }
  }
});

document.addEventListener('keydown', event => {
  const target = event.target;
  const typing = target instanceof HTMLElement && (/^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName) || target.isContentEditable);
  if (event.key === 'Escape') {
    document.querySelector('#signal-name-form').hidden = true;
    closeVehicleDelete();
    if (typing) target.blur();
    draw();
    return;
  }
  if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === 'f' || event.key === 'F') { event.preventDefault(); fit(); }
  else if (event.key === 'r' || event.key === 'R') { event.preventDefault(); view.fitted = false; fit(); }
  else if (event.key === '/') { event.preventDefault(); document.querySelector(theme==='night'?'#request-search':'#sensor-search').focus(); }
});

document.querySelector('#token-invalidation-close').addEventListener('click', () => {
  dismissedInvalidationReason = invalidationReason;
  document.querySelector('#token-invalidation').hidden = true;
});

let evidenceAutoCollapsed = false;
window.matchMedia('(max-height: 850px)').addEventListener('change', event => {
  if(theme!=='night') return;
  const evidence=document.querySelector('#vehicle-detail details[data-evidence-group="sections"]');
  if(!evidence) return;
  if(event.matches && evidence.open){evidence.open=false;evidenceAutoCollapsed=true;}
  else if(!event.matches && evidenceAutoCollapsed){evidence.open=true;evidenceAutoCollapsed=false;}
});
new ResizeObserver(resize).observe(document.querySelector('.stage'));
window.addEventListener('resize', resize);

function syncRailrouteHud() {
  const pairs = [
    ['#rr-sections', '#rail-count'],
    ['#rr-signals', '#signal-count'],
    ['#rr-vehicles', '#vehicle-count'],
    ['#rr-clock', '#updated']
  ];
  pairs.forEach(([mirror, source]) => {
    const target = document.querySelector(mirror);
    const value = document.querySelector(source);
    if (target && value) target.textContent = value.textContent;
  });
}

resize();
applyTheme(theme);
refresh();
applyLanguage();
syncRailrouteHud();
setInterval(refresh, 2000);
setInterval(draw, 420);
setInterval(syncRailrouteHud, 500);
setInterval(updateSnapshotHealth, 500);
