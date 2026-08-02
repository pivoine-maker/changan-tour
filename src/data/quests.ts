import type { Point2 } from './world';

export type QuestChapterId = 'market-passage' | 'ward-curfew' | 'zhuque-axis' | 'palace-ritual';
export type QuestNpcId =
  | 'npc-sogdian-merchant'
  | 'npc-ward-elder'
  | 'npc-roof-artisan'
  | 'npc-zhuque-patrol'
  | 'npc-palace-attendant';
export type QuestTreasureEntityId =
  | 'treasure-passage-document'
  | 'treasure-ward-key'
  | 'treasure-zhuque-token'
  | 'treasure-palace-standard';
export type QuestEntityId = QuestNpcId | QuestTreasureEntityId;
export type TreasureId = 'passage-document' | 'ward-key' | 'zhuque-token' | 'palace-standard';
export type KnowledgeId =
  | 'silk-road-trade'
  | 'ward-curfew-order'
  | 'tang-roof-craft'
  | 'zhuque-ritual-traffic'
  | 'taiji-palace-ritual';

export interface HistoricalKnowledgeCard {
  id: KnowledgeId;
  title: string;
  summary: string;
  confirmed: string;
  interpretation: string;
  uncertain: string;
  sources: string[];
}

interface QuestEntityBase extends Point2 {
  id: QuestEntityId;
  name: string;
  role: string;
  triggerRadius: number;
}

export interface QuestNpc extends QuestEntityBase {
  kind: 'npc';
  id: QuestNpcId;
  dialogue: string[];
  knowledge: HistoricalKnowledgeCard;
}

export interface QuestTreasure extends QuestEntityBase {
  kind: 'treasure';
  id: QuestTreasureEntityId;
  treasureId: TreasureId;
  description: string;
  history: string;
}

export type QuestEntity = QuestNpc | QuestTreasure;

export interface QuestObjective {
  id: string;
  entityId: QuestEntityId;
  title: string;
  instruction: string;
}

export interface QuestChapter {
  id: QuestChapterId;
  numberLabel: string;
  title: string;
  subtitle: string;
  introduction: string;
  completionText: string;
  objectives: QuestObjective[];
}

export const questNpcs: QuestNpc[] = [
  {
    id: 'npc-sogdian-merchant',
    kind: 'npc',
    name: '阿罗罕',
    role: '西市胡商',
    x: -46,
    z: 0,
    triggerRadius: 6.5,
    dialogue: [
      '旅人，你若要在长安通行，光有货物可不够，还得证明自己从何处来、要往何处去。',
      '我的货签送到市署后，他们会核验度量与来路。沿中街向东南走，市署的人会告诉你下一步。'
    ],
    knowledge: {
      id: 'silk-road-trade',
      title: '丝路商旅与西市',
      summary: '外来商旅、物产与制度共同塑造了西市的跨地域气质。',
      confirmed: '墓志、文献与出土器物表明唐代长安聚居着来自中亚等地的人群，跨地域商品与文化在都城持续流动。',
      interpretation: '游戏把胡商设置在西市西门外侧与货栈入口附近，用一个合成角色串联身份、货物和市场管理，不指代真实历史人物。',
      uncertain: '某位胡商在公元 750 年具体售卖什么、住在哪座院落，目前不能由现有材料精确还原。',
      sources: ['荣新江《中古中国与外来文明》', 'Valerie Hansen, The Silk Road: A New History']
    }
  },
  {
    id: 'npc-ward-elder',
    kind: 'npc',
    name: '裴里正',
    role: '群贤坊里正',
    x: 46,
    z: 24,
    triggerRadius: 7,
    dialogue: [
      '坊门一闭，街上便不是白日的模样了。里正要登记住户，也要照看夜间出入。',
      '钥牌交给瓦作工匠保管了。他正在东面的宅院修屋檐，顺路看看普通人怎样在坊中生活吧。'
    ],
    knowledge: {
      id: 'ward-curfew-order',
      title: '坊门与夜禁',
      summary: '坊墙与坊门把城市管理落实到日常路线和昼夜节律。',
      confirmed: '考古与文献共同表明唐长安以道路、坊墙和坊门组织居住区，夜间通行受到制度约束。',
      interpretation: '游戏将里正放在坊门附近，并以钥牌作为任务物，帮助玩家理解空间边界与管理者的关系。',
      uncertain: '不同坊区在天宝年间的实际门禁执行强度、里正值守位置与钥牌样式并不完全清楚。',
      sources: ['《唐律疏议》相关夜禁条文', '徐松《唐两京城坊考》']
    }
  },
  {
    id: 'npc-roof-artisan',
    kind: 'npc',
    name: '鲁六郎',
    role: '瓦作工匠',
    x: 78,
    z: 48,
    triggerRadius: 7,
    dialogue: [
      '你看这屋顶，瓦垄要顺坡排下，屋脊和檐口既挡雨，也让院落有了清楚的轮廓。',
      '里正的钥牌就在井台边。拿去以后，沿大路向东，朱雀大街的巡吏还会查验你的通行凭证。'
    ],
    knowledge: {
      id: 'tang-roof-craft',
      title: '唐代屋顶与木构',
      summary: '台基、木柱、屋架、瓦顶和檐口共同构成建筑的层次。',
      confirmed: '唐代建筑遗存、壁画、陶屋和后世实物表明木构建筑通常结合台基、柱网、屋架与瓦顶。',
      interpretation: '普通坊区采用实例化坡屋顶、屋脊与木柱，追求可读的城市纹理，而不是逐栋复原真实宅院。',
      uncertain: '绝大多数长安民居的具体梁架、瓦色、门窗纹样和修缮状态无法逐栋确认。',
      sources: ['傅熹年《中国古代建筑史》', '唐代墓葬壁画与建筑明器研究']
    }
  },
  {
    id: 'npc-zhuque-patrol',
    kind: 'npc',
    name: '韩旅帅',
    role: '朱雀街巡吏',
    x: 194,
    z: 12,
    triggerRadius: 8,
    dialogue: [
      '这里是朱雀大街。它不仅宽阔，也把城市礼制、交通和皇城正门连在同一条轴线上。',
      '你的巡符在北段路标旁。取到后继续向北，承天门内的宫城礼仪与市井大不相同。'
    ],
    knowledge: {
      id: 'zhuque-ritual-traffic',
      title: '朱雀大街的城市中轴',
      summary: '道路尺度、方向和门阙共同表达都城秩序。',
      confirmed: '考古勘探与城市史研究确认朱雀大街是唐长安重要南北轴线，并通向皇城正门区域。',
      interpretation: '游戏强化道路中央带、排水和巡吏角色，让玩家通过移动直接感受中轴尺度与通行秩序。',
      uncertain: '公元 750 年特定时段的人流密度、巡逻路线、路面维护细节无法精确还原。',
      sources: ['中国社会科学院考古研究所唐长安城研究', 'Victor Cunrui Xiong, Sui-Tang Chang’an']
    }
  },
  {
    id: 'npc-palace-attendant',
    kind: 'npc',
    name: '高内谒',
    role: '宫城内侍',
    x: 194,
    z: 172,
    triggerRadius: 8,
    dialogue: [
      '入承天门后，行走不再只是找路，还要遵循朝会与宫城空间的礼序。',
      '最后一件仪仗牌在内廷园林。一路经过太极殿，你会看到前朝与内廷逐层分开的布局。'
    ],
    knowledge: {
      id: 'taiji-palace-ritual',
      title: '太极宫的礼仪空间',
      summary: '宫门、朝殿与内廷按照权力和礼仪形成递进层次。',
      confirmed: '文献与考古研究表明太极宫位于长安北部，承天门、太极殿等构成重要的宫城礼仪轴线。',
      interpretation: '游戏用连续院落、抬高殿宇和内侍引导表现礼仪递进，但建筑比例经过沙盘化压缩。',
      uncertain: '天宝年间不同仪式的具体路线、临时陈设、人员位置与园林植物配置仍有大量未知。',
      sources: ['《唐六典》', '傅熹年《中国古代城市规划、建筑群布局及建筑设计方法研究》']
    }
  }
];

export const questTreasures: QuestTreasure[] = [
  {
    id: 'treasure-passage-document', kind: 'treasure', treasureId: 'passage-document', name: '盖印通关牒', role: '第一章线索',
    x: 4, z: -12, triggerRadius: 6, description: '一枚带市署印记的木牒，证明旅人的货物与身份已经核验。',
    history: '通关文书是游戏化合成线索，用来串联身份管理、市场制度和城市通行。'
  },
  {
    id: 'treasure-ward-key', kind: 'treasure', treasureId: 'ward-key', name: '坊门钥牌', role: '第二章线索',
    x: 94, z: 48, triggerRadius: 7, description: '坊门管理者交接使用的木牌，刻有里坊标记。',
    history: '钥牌的具体样式属于表现性设计，任务借它说明坊门、里正与夜间秩序。'
  },
  {
    id: 'treasure-zhuque-token', kind: 'treasure', treasureId: 'zhuque-token', name: '朱雀街巡符', role: '第三章线索',
    x: 194, z: 80, triggerRadius: 8, description: '巡吏交付的通行符，引导旅人进入皇城正门区域。',
    history: '巡符不是对具体出土物的复刻，而是帮助玩家理解中轴道路通行秩序的叙事道具。'
  },
  {
    id: 'treasure-palace-standard', kind: 'treasure', treasureId: 'palace-standard', name: '宫城仪仗牌', role: '终章线索',
    x: 194, z: 276, triggerRadius: 9, description: '标记宫城仪仗次序的牌符，完成长安寻宝路线。',
    history: '仪仗牌为游戏化线索，用于串联前朝、内廷与宫廷礼仪知识。'
  }
];

export const questChapters: QuestChapter[] = [
  {
    id: 'market-passage', numberLabel: '第一章', title: '入市寻牒', subtitle: '在西市取得通行凭证',
    introduction: '从胡商与市署书吏处了解交易制度，找到盖印通关牒。', completionText: '通关牒已经收好，坊门之外还有更大的长安。',
    objectives: [
      { id: 'meet-merchant', entityId: 'npc-sogdian-merchant', title: '拜访西市胡商', instruction: '前往西市西门外侧开阔路面，与胡商阿罗罕交谈。' },
      { id: 'collect-document', entityId: 'treasure-passage-document', title: '取得盖印通关牒', instruction: '在市署附近找到发光的通关牒。' }
    ]
  },
  {
    id: 'ward-curfew', numberLabel: '第二章', title: '坊门夜禁', subtitle: '理解里坊生活的边界',
    introduction: '向里正询问坊门制度，再去拜访修缮宅院的瓦作工匠。', completionText: '坊门钥牌揭示了长安日常生活的昼夜节律。',
    objectives: [
      { id: 'meet-elder', entityId: 'npc-ward-elder', title: '询问坊门里正', instruction: '前往群贤坊门，与裴里正交谈。' },
      { id: 'meet-artisan', entityId: 'npc-roof-artisan', title: '拜访瓦作工匠', instruction: '向东进入普通坊区，寻找正在修屋的鲁六郎。' },
      { id: 'collect-ward-key', entityId: 'treasure-ward-key', title: '找到坊门钥牌', instruction: '在工匠东侧的井台附近寻找钥牌。' }
    ]
  },
  {
    id: 'zhuque-axis', numberLabel: '第三章', title: '朱雀中轴', subtitle: '沿礼制大道走向皇城',
    introduction: '沿东西街廊抵达朱雀大街，向巡吏了解都城中轴。', completionText: '朱雀街巡符为你打开了进入皇城中轴的路线。',
    objectives: [
      { id: 'meet-patrol', entityId: 'npc-zhuque-patrol', title: '寻找朱雀街巡吏', instruction: '抵达朱雀大街中央，与韩旅帅交谈。' },
      { id: 'collect-zhuque-token', entityId: 'treasure-zhuque-token', title: '取得朱雀街巡符', instruction: '沿朱雀大街向北，在皇城正门前找到巡符。' }
    ]
  },
  {
    id: 'palace-ritual', numberLabel: '第四章', title: '宫城礼仪', subtitle: '穿过前朝抵达内廷',
    introduction: '从承天门进入太极宫，循着内侍的指引完成宫城路线。', completionText: '四件线索已经集齐，你完成了公元 750 年的长安寻宝之旅。',
    objectives: [
      { id: 'meet-attendant', entityId: 'npc-palace-attendant', title: '拜访宫城内侍', instruction: '进入承天门，与高内谒交谈。' },
      { id: 'collect-palace-standard', entityId: 'treasure-palace-standard', title: '找到宫城仪仗牌', instruction: '经过太极殿抵达内廷园林，寻找最后的仪仗牌。' }
    ]
  }
];

export const questEntities: QuestEntity[] = [...questNpcs, ...questTreasures];
export const questEntityById = new Map(questEntities.map((entity) => [entity.id, entity]));
export const questChapterById = new Map(questChapters.map((chapter) => [chapter.id, chapter]));
export const treasureById = new Map(questTreasures.map((treasure) => [treasure.treasureId, treasure]));
export const knowledgeById = new Map(questNpcs.map((npc) => [npc.knowledge.id, npc.knowledge]));
